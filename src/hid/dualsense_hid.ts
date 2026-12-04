import { CommandScopeA, CommandScopeB, LedOptions, PulseOptions, Brightness, MuteLedMode, AudioOutput } from "./command";
import {
  HIDProvider,
  DualsenseHIDState,
  DefaultDualsenseHIDState,
} from "./hid_provider";
import { computeBluetoothReportChecksum } from "./bt_checksum";
import { FirmwareInfo, DefaultFirmwareInfo, readFirmwareInfo } from "./firmware_info";
import { FactoryInfo, DefaultFactoryInfo, readFactoryInfo } from "./factory_info";
import { readMacAddress } from "./pairing_info";
import type { ResolvedCalibration } from "./calibration";

export type HIDCallback = (state: DualsenseHIDState) => void;
export type ErrorCallback = (error: Error) => void;
export type ReadyCallback = () => void;
export type ConnectionCallback = (connected: boolean) => void;

const SCOPE_A = 1;
const SCOPE_B = 2;
/**
 * LED option flags. A bitfield like the two scope bytes, so values written
 * here by different commands are combined instead of replacing each other.
 */
const LED_OPTIONS = 39;

interface CommandByte {
  index: number;
  value: number;
}

interface CommandEvent {
  scope: CommandByte;
  values: CommandByte[];
  /** Set on the commands queued by setRumble, so releaseRumble can drop them */
  rumble?: boolean;
}

/**
 * Switches the actuators to rumble emulation and does nothing else.
 * Sent in a report of its own before the first rumble report.
 */
const RUMBLE_SELECT: CommandEvent = {
  scope: { index: SCOPE_A, value: CommandScopeA.PrimaryRumble },
  values: [],
};

/** Coordinates a HIDProvider and tracks the latest HID state */
export class DualsenseHID {
  /** Subscribers waiting for HID state updates */
  private readonly subscribers = new Set<HIDCallback>();
  /** Subscribers waiting for error updates */
  private readonly errorSubscribers = new Set<ErrorCallback>();
  /** Subscribers waiting for firmware/factory info to become available */
  private readonly readySubscribers = new Set<ReadyCallback>();
  /** Subscribers tracking transport-level connect/disconnect events */
  private readonly connectionSubscribers = new Set<ConnectionCallback>();
  /** True once firmware/factory info has been loaded for the current connection */
  private identityResolved = false;
  /** Pending retry timer for identity loading after a transient failure */
  private identityRetryTimer?: ReturnType<typeof setTimeout>;
  /** Number of identity-load attempts made for the current connection */
  private identityRetryCount = 0;
  /** Queue of pending HID commands */
  private pendingCommands: CommandEvent[] = [];
  /**
   * True when the last report written asked for rumble emulation, which
   * leaves the controller in rumble mode. Any report without that flag
   * takes it back out.
   */
  private rumbleSelected = false;
  /** Most recent HID state of the device */
  public state: DualsenseHIDState = { ...DefaultDualsenseHIDState };
  /** Firmware and hardware information, populated after connection */
  public firmwareInfo: FirmwareInfo = DefaultFirmwareInfo;
  /** Factory information (serial, color, board revision), populated after connection */
  public factoryInfo: FactoryInfo = DefaultFactoryInfo;
  /** Bluetooth MAC address from Feature Report 0x09, populated after connection */
  public macAddress?: string;

  /**
   * Precomputed IMU calibration factors, populated during provider connection.
   * Applied automatically to gyro and accelerometer readings in each input report.
   */
  public get calibration(): ResolvedCalibration {
    return this.provider.calibration;
  }

  /** Active interval timer for the command flush loop */
  private commandTimer?: ReturnType<typeof setInterval>;

  constructor(
    readonly provider: HIDProvider,
    refreshRate: number = 30,
  ) {
    provider.onData = this.set.bind(this);
    provider.onError = this.handleError.bind(this);
    provider.onConnect = () => {
      // Keep cached firmware/factory info from the prior session so that
      // consumers see identity details immediately on a reconnection
      // event. The background loadIdentity() call will verify and refresh
      // the cache - if the hardware identity turns out different (e.g. a
      // different controller grabbed the same slot), the fields get
      // overwritten then.
      this.firmwareFetch = undefined;
      this.factoryFetch = undefined;
      this.identityResolved = false;
      this.cancelIdentityRetry();
      // Nothing is known about the mode a newly attached controller is in.
      this.rumbleSelected = false;
      this.connectionSubscribers.forEach((cb) => cb(true));
      void this.loadIdentity();
    };
    provider.onDisconnect = () => {
      this.cancelIdentityRetry();
      this.connectionSubscribers.forEach((cb) => cb(false));
    };

    this.commandTimer = setInterval(() => {
      if (this.pendingCommands.length > 0) {
        const commands = this.pendingCommands;
        this.pendingCommands = [];
        this.send(commands).catch((err) => {
          this.handleError(
            new Error(`HID write failed: ${JSON.stringify(err)}`),
          );
        });
      }
    }, 1000 / refreshRate);
  }

  /**
   * Write one output report for a batch of commands. A batch that takes the
   * controller into rumble mode is preceded by a report that only makes the
   * switch.
   */
  private async send(commands: CommandEvent[]): Promise<void> {
    const wireless = Boolean(this.provider.wireless);
    const selectsRumble = commands.some(
      ({ scope }) =>
        scope.index === SCOPE_A &&
        (scope.value & CommandScopeA.PrimaryRumble) !== 0,
    );
    const entering = selectsRumble && !this.rumbleSelected;
    this.rumbleSelected = selectsRumble;

    if (entering) {
      // Older firmware switches to rumble mode on one report and only acts on
      // motor values from the next. A rumble that starts in the report that
      // makes the switch is ignored there, so the switch goes first.
      await this.provider.write(
        DualsenseHID.buildFeatureReport([RUMBLE_SELECT], wireless),
      );
    }
    await this.provider.write(
      DualsenseHID.buildFeatureReport(commands, wireless),
    );
  }

  /** Stop the command flush loop and cancel pending identity retries */
  public dispose(): void {
    if (this.commandTimer) {
      clearInterval(this.commandTimer);
      this.commandTimer = undefined;
    }
    this.cancelIdentityRetry();
  }

  public get wireless(): boolean {
    return this.provider.wireless ?? false;
  }

  /** Register a handler for HID state updates */
  public register(callback: HIDCallback): void {
    this.subscribers.add(callback);
  }

  /** Cancel a previously registered handler */
  public unregister(callback: HIDCallback): void {
    this.subscribers.delete(callback);
  }

  /** Add a subscriber for errors */
  public on(type: string, callback: ErrorCallback): void {
    if (type === "error") this.errorSubscribers.add(callback);
  }

  /**
   * Subscribe to notification when firmware/factory info finishes loading
   * after a connect. Fires once per connection - either when identity has
   * been resolved, or when we've given up retrying. If identity is already
   * resolved at the time of subscription, the callback fires synchronously.
   */
  public onReady(callback: ReadyCallback): () => void {
    if (this.identityResolved) {
      callback();
      return () => {};
    }
    this.readySubscribers.add(callback);
    return () => this.readySubscribers.delete(callback);
  }

  /** True if firmware/factory info has been loaded (or given up on) for the current connection */
  public get ready(): boolean {
    return this.identityResolved;
  }

  /**
   * Subscribe to transport-level connect/disconnect events. Useful for
   * mirroring connection state into an Input without polling. Returns
   * an unsubscribe function.
   */
  public onConnectionChange(callback: ConnectionCallback): () => void {
    this.connectionSubscribers.add(callback);
    return () => this.connectionSubscribers.delete(callback);
  }

  /**
   * Stable hardware identity for this controller, derived from the most
   * trustworthy info available. Prefers the Bluetooth MAC address (from
   * Feature Report 0x09, works on every transport and platform), then
   * falls back to the factory serial, then firmware deviceInfo.
   * Returns undefined until identity info has been read.
   */
  public get identity(): string | undefined {
    if (this.macAddress) {
      return `mac:${this.macAddress}`;
    }
    if (this.factoryInfo.serialNumber !== DefaultFactoryInfo.serialNumber) {
      return `serial:${this.factoryInfo.serialNumber}`;
    }
    if (this.firmwareInfo.deviceInfo !== DefaultFirmwareInfo.deviceInfo) {
      return `device:${this.firmwareInfo.deviceInfo}`;
    }
    return undefined;
  }

  /** Update the HID state and pass it along to all state subscribers */
  private set(state: DualsenseHIDState): void {
    this.state = state;
    this.subscribers.forEach((callback) => callback(state));
  }

  /** Pass errors along to all error subscribers */
  private handleError(error: Error): void {
    this.errorSubscribers.forEach((callback) => callback(error));
  }

  /** Maximum identity-load retry attempts per connection */
  private static readonly IDENTITY_MAX_ATTEMPTS = 5;
  /** Backoff schedule (ms) for identity-load retries */
  private static readonly IDENTITY_BACKOFF_MS = [500, 1500, 3000, 5000];

  /**
   * Attempt to read firmware + factory info for the current connection,
   * with retry on failure. Marks identity as resolved on success or after
   * exhausting all attempts (so consumers don't wait forever).
   *
   * If cached firmware/factory info exists from a prior session, identity
   * is resolved immediately (so the connection event has full details),
   * then a background verification re-reads the device to confirm.
   */
  private async loadIdentity(): Promise<void> {
    if (!this.provider.connected) return;

    // Fast path: if we already have cached identity from a prior session,
    // mark resolved immediately so consumers see it on the connection event.
    // Then continue to the verification read below.
    const hadCachedIdentity = this.identity !== undefined;
    if (hadCachedIdentity) {
      this.markIdentityResolved();
    }

    this.identityRetryCount += 1;

    try {
      // Read MAC address first - simple feature report, no firmware gate.
      const mac = await readMacAddress(this.provider);
      if (mac) this.macAddress = mac;

      // Always read fresh from the device (bypass the idempotency cache).
      const fw = await readFirmwareInfo(this.provider);
      if (fw) {
        this.firmwareInfo = fw;
        this.firmwareFetch = Promise.resolve(fw);

        const fi = await readFactoryInfo(
          this.provider,
          fw.hardwareInfo,
          fw.mainFirmwareVersionRaw,
        );
        this.factoryInfo = fi ?? DefaultFactoryInfo;
        this.factoryFetch = Promise.resolve(this.factoryInfo);

        if (!hadCachedIdentity) {
          this.markIdentityResolved();
        }
        return;
      }
    } catch {
      // Treat throws the same as undefined - fall through to retry logic.
    }

    // Failure - clear in-flight promises so the next attempt can retry.
    this.firmwareFetch = undefined;
    this.factoryFetch = undefined;

    if (
      this.identityRetryCount >= DualsenseHID.IDENTITY_MAX_ATTEMPTS ||
      !this.provider.connected
    ) {
      this.markIdentityResolved();
      return;
    }

    const delay =
      DualsenseHID.IDENTITY_BACKOFF_MS[
        Math.min(
          this.identityRetryCount - 1,
          DualsenseHID.IDENTITY_BACKOFF_MS.length - 1,
        )
      ];
    this.identityRetryTimer = setTimeout(() => {
      this.identityRetryTimer = undefined;
      void this.loadIdentity();
    }, delay);
  }

  /** Mark identity loading as complete and notify subscribers */
  private markIdentityResolved(): void {
    if (this.identityResolved) return;
    this.identityResolved = true;
    this.identityRetryCount = 0;
    const callbacks = Array.from(this.readySubscribers);
    this.readySubscribers.clear();
    callbacks.forEach((cb) => cb());
  }

  /** Cancel any pending identity-load retry */
  private cancelIdentityRetry(): void {
    if (this.identityRetryTimer) {
      clearTimeout(this.identityRetryTimer);
      this.identityRetryTimer = undefined;
    }
    this.identityRetryCount = 0;
  }

  /** In-flight firmware info fetch, deduped across callers within a connection */
  private firmwareFetch?: Promise<FirmwareInfo>;
  /** In-flight factory info fetch, deduped across callers within a connection */
  private factoryFetch?: Promise<FactoryInfo>;

  /**
   * Read firmware info from the controller (Feature Report 0x20).
   * Idempotent: returns the cached value if already fetched, or the
   * in-flight promise if a fetch is already underway.
   */
  public fetchFirmwareInfo(): Promise<FirmwareInfo> {
    if (this.firmwareInfo !== DefaultFirmwareInfo) return Promise.resolve(this.firmwareInfo);
    if (this.firmwareFetch) return this.firmwareFetch;
    this.firmwareFetch = readFirmwareInfo(this.provider).then((info) => {
      this.firmwareInfo = info ?? DefaultFirmwareInfo;
      return this.firmwareInfo;
    });
    return this.firmwareFetch;
  }

  /**
   * Read factory info (serial number, body color, board revision) from the controller.
   * Requires firmware info to be fetched first for feature gating.
   * Idempotent across the lifetime of a single connection.
   */
  public fetchFactoryInfo(): Promise<FactoryInfo> {
    if (this.factoryInfo !== DefaultFactoryInfo) return Promise.resolve(this.factoryInfo);
    if (this.factoryFetch) return this.factoryFetch;
    if (this.firmwareInfo === DefaultFirmwareInfo) return Promise.resolve(DefaultFactoryInfo);
    const fwInfo = this.firmwareInfo;
    this.factoryFetch = readFactoryInfo(
      this.provider,
      fwInfo.hardwareInfo,
      fwInfo.mainFirmwareVersionRaw,
    ).then((info) => {
      this.factoryInfo = info ?? DefaultFactoryInfo;
      return this.factoryInfo;
    });
    return this.factoryFetch;
  }

  /** Condense all pending commands into one HID feature report */
  private static buildFeatureReport(
    events: CommandEvent[],
    wireless: boolean,
  ): Uint8Array {
    const usbReport = new Uint8Array(48).fill(0);
    usbReport[0] = 0x2;
    usbReport[1] = events
      .filter(({ scope: { index } }) => index === SCOPE_A)
      .reduce<number>((acc: number, { scope: { value } }) => {
        return acc | value;
      }, 0x00);
    usbReport[2] = events
      .filter(({ scope: { index } }) => index === SCOPE_B)
      .reduce<number>((acc: number, { scope: { value } }) => {
        return acc | value;
      }, 0x00);

    events.forEach(({ values }) => {
      values.forEach(({ index, value }) => {
        if (index === LED_OPTIONS) {
          usbReport[index] |= value;
        } else {
          usbReport[index] = value;
        }
      });
    });

    if (!wireless) return usbReport;

    // Bluetooth output report (0x31) layout differs from USB:
    // - Adds a constant byte at index 1 (0x02)
    // - Shifts the USB payload indices by +1
    // - Appends a checksum at bytes 74..77 (little-endian)
    const btReport = new Uint8Array(78).fill(0);
    btReport[0] = 0x31;
    btReport[1] = 0x02;

    // Copy USB scopes + payload, shifted by +1.
    btReport[2] = usbReport[1];
    btReport[3] = usbReport[2];
    for (let i = 3; i < usbReport.length; i++) {
      btReport[i + 1] = usbReport[i];
    }

    const crc = computeBluetoothReportChecksum(btReport);
    btReport[74] = crc & 0xff;
    btReport[75] = (crc >>> 8) & 0xff;
    btReport[76] = (crc >>> 16) & 0xff;
    btReport[77] = (crc >>> 24) & 0xff;

    return btReport;
  }

  /**
   * Set intensity for left and right rumbles (0–255).
   *
   * This puts the controller in rumble mode, where its actuators play the
   * firmware's rumble emulation and audio haptics are muted. It stays there
   * until it receives a report without the rumble flags, so call
   * {@link releaseRumble} when the rumble is over. Zero on both sides fades
   * the rumble out and leaves the controller in rumble mode.
   *
   * The firmware stops a rumble by itself five seconds after the last rumble
   * report, so a longer one has to be sent again before then.
   */
  public setRumble(left: number, right: number): void {
    this.pendingCommands.push({
      scope: {
        index: SCOPE_A,
        value: CommandScopeA.PrimaryRumble | CommandScopeA.HapticRumble,
      },
      values: [
        { index: 3, value: right },
        { index: 4, value: left },
      ],
      rumble: true,
    });
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.MotorPower },
      values: [],
      rumble: true,
    });
  }

  /**
   * Take the controller out of rumble mode, handing its actuators back to
   * audio haptics.
   *
   * A rumble that is still playing stops at once, without the short fade
   * that follows `setRumble(0, 0)`. That includes one left running by an
   * earlier session. Rumble commands that are queued and not yet sent are
   * dropped.
   */
  public releaseRumble(): void {
    this.pendingCommands = this.pendingCommands.filter(({ rumble }) => !rumble);
    // Any report without the rumble flags does this. Queue one that sets
    // nothing, so that a report goes out even if no other command is pending.
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: 0 },
      values: [],
    });
  }

  /** Set left trigger effect from an 11-byte effect block */
  public setLeftTriggerFeedback(block: Uint8Array): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.LeftTriggerFeedback },
      values: Array.from(block, (value, i) => ({ index: 22 + i, value })),
    });
  }

  /** Set right trigger effect from an 11-byte effect block */
  public setRightTriggerFeedback(block: Uint8Array): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.RightTriggerFeedback },
      values: Array.from(block, (value, i) => ({ index: 11 + i, value })),
    });
  }

  /** Set microphone mute LED mode */
  public setMicrophoneLED(mode: MuteLedMode): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.MicrophoneLED },
      values: [{ index: 9, value: mode }],
    });
  }

  /** Set player indicator LEDs from a 5-bit bitmask and brightness */
  public setPlayerLeds(bitmask: number, brightness: Brightness = Brightness.High): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.PlayerLeds },
      values: [
        { index: 44, value: bitmask & 0x1f },
        { index: 43, value: brightness },
        { index: LED_OPTIONS, value: LedOptions.PlayerLedBrightness },
      ],
    });
  }

  /** Set headphone volume (0x00–0x7F) */
  public setHeadphoneVolume(volume: number): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.HeadphoneVolume },
      values: [{ index: 5, value: Math.min(0x7f, Math.max(0, volume | 0)) }],
    });
  }

  /** Set internal speaker volume (0x00–0x64, where 0x64 is full volume) */
  public setSpeakerVolume(volume: number): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.SpeakerVolume },
      values: [{ index: 6, value: Math.min(0x64, Math.max(0, volume | 0)) }],
    });
  }

  /** Set internal microphone volume (0x00–0x40) */
  public setMicrophoneVolume(volume: number): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.MicrophoneVolume },
      values: [{ index: 7, value: Math.min(0x40, Math.max(0, volume | 0)) }],
    });
  }

  /** Set audio output routing and microphone flags */
  public setAudioFlags(flags: number): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_A, value: CommandScopeA.AudioFlags },
      values: [{ index: 8, value: flags & 0xff }],
    });
  }

  /** Set power save control bitfield (per-subsystem mute/disable) */
  public setPowerSave(flags: number): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.PowerSave },
      values: [{ index: 10, value: flags & 0xff }],
    });
  }

  /** Set speaker preamp gain (0–7) and optional beam forming */
  public setSpeakerPreamp(gain: number, beamForming: boolean = false): void {
    const value = (Math.min(7, Math.max(0, gain | 0)) & 0x07)
      | (beamForming ? 0x10 : 0x00);
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.AudioFlags2 },
      values: [{ index: 37, value }],
    });
  }

  /** Set the light bar color and pulse effect */
  public setLightbar(
    r: number,
    g: number,
    b: number,
    pulse: PulseOptions = PulseOptions.Off,
  ): void {
    this.pendingCommands.push({
      scope: { index: SCOPE_B, value: CommandScopeB.TouchpadLeds },
      values: [
        { index: 45, value: r },
        { index: 46, value: g },
        { index: 47, value: b },
        // Override firmware animation to take direct control of the light bar.
        // This must not claim the player LED scope or the brightness option:
        // a report that flags either one applies bytes 43 and 44 as well, and
        // they are zero here, which would switch the player LEDs off.
        { index: LED_OPTIONS, value: LedOptions.Uninterruptible },
        { index: 42, value: pulse },
      ],
    });
  }

  // --- DSP test tone (Feature Report 0x80) ---

  /** Feature report ID for DSP test commands */
  private static readonly TEST_REPORT_ID = 0x80;
  /** DSP device ID for audio subsystem */
  private static readonly DSP_DEVICE_AUDIO = 0x06;
  /** Action ID: configure output routing before waveout */
  private static readonly DSP_ACTION_CONFIGURE = 0x04;
  /** Action ID: start or stop waveform playback */
  private static readonly DSP_ACTION_WAVEOUT = 0x02;

  /**
   * Build a feature report 0x80 payload.
   * Format: [reportId, deviceId, actionId, ...params]
   */
  private static buildTestCommand(
    deviceId: number,
    actionId: number,
    params?: Uint8Array,
  ): Uint8Array {
    const paramLen = params?.length ?? 0;
    const buf = new Uint8Array(2 + paramLen + 1); // +1 for report ID prefix
    buf[0] = DualsenseHID.TEST_REPORT_ID;
    buf[1] = deviceId;
    buf[2] = actionId;
    if (params) buf.set(params, 3);
    return buf;
  }

  /**
   * Start a DSP test tone on speaker or headphone.
   * Sets volume routing via the standard output report before triggering.
   *
   * @param target Output destination - "speaker" (default) or "headphone"
   * @param tone Which tone to play - "1khz" (default), "100hz", or "both"
   */
  public async startTestTone(
    target: "speaker" | "headphone" = "speaker",
    tone: "1khz" | "100hz" | "both" = "1khz",
  ): Promise<void> {
    // Set volume routing so the tone reaches the correct output
    if (target === "headphone") {
      this.setHeadphoneVolume(0x41); // ~65
      this.setSpeakerVolume(0);
      this.setAudioFlags(AudioOutput.Headphone);
    } else {
      this.setSpeakerVolume(0x55); // ~85
      this.setHeadphoneVolume(0);
      this.setAudioFlags(AudioOutput.Speaker);
    }

    // Step 1: configure DSP output routing
    const routeParams = new Uint8Array(20);
    if (target === "headphone") {
      routeParams[4] = 4;
      routeParams[6] = 6;
    } else {
      routeParams[2] = 8;
    }
    await this.provider.sendFeatureReport(
      DualsenseHID.TEST_REPORT_ID,
      DualsenseHID.buildTestCommand(
        DualsenseHID.DSP_DEVICE_AUDIO,
        DualsenseHID.DSP_ACTION_CONFIGURE,
        routeParams,
      ),
    );

    // Step 2: start waveform
    const controlParams = new Uint8Array(3);
    controlParams[0] = 1; // start
    controlParams[1] = tone === "100hz" ? 0 : 1;
    controlParams[2] = tone === "1khz" ? 0 : 1;
    await this.provider.sendFeatureReport(
      DualsenseHID.TEST_REPORT_ID,
      DualsenseHID.buildTestCommand(
        DualsenseHID.DSP_DEVICE_AUDIO,
        DualsenseHID.DSP_ACTION_WAVEOUT,
        controlParams,
      ),
    );
  }

  /** Stop the DSP test tone */
  public async stopTestTone(): Promise<void> {
    const controlParams = new Uint8Array(3);
    controlParams[0] = 0; // stop
    controlParams[1] = 1;
    await this.provider.sendFeatureReport(
      DualsenseHID.TEST_REPORT_ID,
      DualsenseHID.buildTestCommand(
        DualsenseHID.DSP_DEVICE_AUDIO,
        DualsenseHID.DSP_ACTION_WAVEOUT,
        controlParams,
      ),
    );
  }

  /**
   * Send a raw DSP test command (Feature Report 0x80).
   * For experimentation - lets you send arbitrary device/action/params.
   */
  public async sendTestCommand(
    deviceId: number,
    actionId: number,
    params?: Uint8Array,
  ): Promise<void> {
    await this.provider.sendFeatureReport(
      DualsenseHID.TEST_REPORT_ID,
      DualsenseHID.buildTestCommand(deviceId, actionId, params),
    );
  }

  /** Feature report ID for DSP test responses */
  private static readonly TEST_RESPONSE_ID = 0x81;

  /**
   * Read the DSP test response (Feature Report 0x81).
   * Returns the raw response bytes, or undefined if not available.
   */
  public async readTestResponse(): Promise<Uint8Array | undefined> {
    try {
      return await this.provider.readFeatureReport(
        DualsenseHID.TEST_RESPONSE_ID, 64,
      );
    } catch {
      return undefined;
    }
  }
}
