import { Dualsense } from "./dualsense";
import { TriggerEffect } from "./elements";
import {
  Brightness,
  CommandScopeA,
  CommandScopeB,
  DefaultDualsenseHIDState,
  DualsenseHID,
  DualsenseHIDState,
  HIDProvider,
  InputId,
  LedOptions,
  PlayerID,
  PowerSave,
} from "./hid";

/** Byte offsets in the USB output report */
const SCOPE_A = 1;
const SCOPE_B = 2;
const MOTOR_RIGHT = 3;
const MOTOR_LEFT = 4;
const POWER_SAVE = 10;
const LED_OPTIONS = 39;
const BRIGHTNESS = 43;
const PLAYER_LEDS = 44;
const RED = 45;

class RecordingProvider extends HIDProvider {
  device = undefined;
  wireless: boolean | undefined = false;
  buffer = undefined;
  readonly connected = true;
  readonly reports: Uint8Array[] = [];

  connect() {}
  disconnect() {}
  process() {
    return { ...DefaultDualsenseHIDState };
  }

  write(data: Uint8Array) {
    this.reports.push(data);
    return Promise.resolve();
  }

  readFeatureReport() {
    return Promise.resolve(new Uint8Array(0));
  }

  async sendFeatureReport() {}
}

describe("Dualsense LED output", () => {
  let provider: RecordingProvider;
  let controller: Dualsense;

  /** Run the output loop and return the reports it sent */
  function settle(): Uint8Array[] {
    const before = provider.reports.length;
    jest.advanceTimersByTime(200);
    return provider.reports.slice(before);
  }

  beforeEach(() => {
    jest.useFakeTimers();
    provider = new RecordingProvider();
    controller = new Dualsense({ hid: new DualsenseHID(provider) });
    provider.onConnect();
    settle();
  });

  afterEach(() => {
    controller.dispose();
    jest.useRealTimers();
  });

  it("keeps the player LEDs lit when the light bar color changes", () => {
    controller.playerLeds.set(PlayerID.Player2);
    controller.playerLeds.setBrightness(Brightness.Low);
    const ledReports = settle();
    expect(ledReports).toHaveLength(1);
    expect(ledReports[0][PLAYER_LEDS]).toBe(PlayerID.Player2);

    controller.lightbar.set({ r: 200, g: 0, b: 0 });
    const lightbarReports = settle();
    expect(lightbarReports).toHaveLength(1);
    expect(lightbarReports[0][RED]).toBe(200);

    // Any report that tells the controller to apply the player LED bytes has
    // to carry the state the user asked for.
    for (const report of lightbarReports) {
      if (report[SCOPE_B] & CommandScopeB.PlayerLeds) {
        expect(report[PLAYER_LEDS]).toBe(PlayerID.Player2);
      }
      if (report[LED_OPTIONS] & LedOptions.PlayerLedBrightness) {
        expect(report[BRIGHTNESS]).toBe(Brightness.Low);
      }
    }
  });

  it("keeps the player LEDs lit through a light bar pulse", () => {
    controller.playerLeds.set(PlayerID.Player4);
    settle();

    controller.lightbar.fadeOut();
    const reports = settle();
    expect(reports).toHaveLength(1);

    for (const report of reports) {
      if (report[SCOPE_B] & CommandScopeB.PlayerLeds) {
        expect(report[PLAYER_LEDS]).toBe(PlayerID.Player4);
      }
    }
  });
});

describe("Dualsense output on connect", () => {
  let provider: RecordingProvider;
  let controller: Dualsense;

  const RUMBLE_FLAGS = CommandScopeA.HapticRumble | CommandScopeA.PrimaryRumble;
  const AUDIO_FLAGS =
    CommandScopeA.HeadphoneVolume |
    CommandScopeA.SpeakerVolume |
    CommandScopeA.MicrophoneVolume |
    CommandScopeA.AudioFlags;

  /** Run the output loop for a while and return the reports it sent */
  async function run(ms = 200): Promise<Uint8Array[]> {
    const before = provider.reports.length;
    await jest.advanceTimersByTimeAsync(ms);
    return provider.reports.slice(before);
  }

  /**
   * The reports from the first one with the given left motor value. A report
   * queued just before a test changes something is sent just after, and this
   * skips it.
   */
  function fromLeftMotor(reports: Uint8Array[], value: number): Uint8Array[] {
    const first = reports.findIndex((report) => report[MOTOR_LEFT] === value);
    return first < 0 ? [] : reports.slice(first);
  }

  beforeEach(() => {
    jest.useFakeTimers();
    provider = new RecordingProvider();
    controller = new Dualsense({ hid: new DualsenseHID(provider) });
  });

  afterEach(() => {
    controller.dispose();
    jest.useRealTimers();
  });

  for (const [name, connect] of [
    ["first connect", () => {}],
    ["reconnect", () => provider.onConnect()],
  ] as const) {
    describe(name, () => {
      let reports: Uint8Array[];

      beforeEach(async () => {
        if (name === "reconnect") await run(1000);
        connect();
        reports = await run(1000);
      });

      it("sends a report, which stops a rumble left over from an earlier session", () => {
        expect(reports.length).toBeGreaterThan(0);
      });

      it("does not put the controller in rumble mode", () => {
        for (const report of reports) {
          expect(report[SCOPE_A] & RUMBLE_FLAGS).toBe(0);
        }
      });

      it("does not write the power save byte", () => {
        for (const report of reports) {
          expect(report[SCOPE_B] & CommandScopeB.PowerSave).toBe(0);
        }
      });

      it("does not write audio settings", () => {
        for (const report of reports) {
          expect(report[SCOPE_A] & AUDIO_FLAGS).toBe(0);
          expect(report[SCOPE_B] & CommandScopeB.AudioFlags2).toBe(0);
        }
      });
    });
  }

  it("picks a rumble back up on reconnect", async () => {
    controller.left.rumble(1);
    await run();

    provider.onConnect();
    const [select, ...rest] = await run();

    expect(select[SCOPE_A]).toBe(CommandScopeA.PrimaryRumble);
    expect(rest.length).toBeGreaterThan(0);
    for (const report of rest) {
      expect(report[SCOPE_A] & RUMBLE_FLAGS).toBe(RUMBLE_FLAGS);
      expect(report[MOTOR_LEFT]).toBe(255);
    }
  });

  describe("rumble", () => {
    beforeEach(async () => {
      await run();
    });

    it("is resent on every tick while it is active", async () => {
      controller.left.rumble(1);
      controller.right.rumble(0.5);
      const [select, ...rest] = await run(1000);

      // The firmware stops a rumble five seconds after the last rumble report.
      expect(select[SCOPE_A]).toBe(CommandScopeA.PrimaryRumble);
      expect(rest.length).toBeGreaterThanOrEqual(28);
      for (const report of rest) {
        expect(report[SCOPE_A]).toBe(RUMBLE_FLAGS);
        expect(report[MOTOR_LEFT]).toBe(255);
        expect(report[MOTOR_RIGHT]).toBe(127);
      }
    });

    it("stops with zeroed motors in rumble mode, so the firmware fades it out", async () => {
      controller.rumble(1);
      await run();

      controller.rumble(0);
      const reports = await run(100);
      const stopped = fromLeftMotor(reports, 0);

      expect(stopped.length).toBeGreaterThan(0);
      for (const report of reports) {
        expect(report[SCOPE_A]).toBe(RUMBLE_FLAGS);
      }
      for (const report of stopped) {
        expect(report[MOTOR_LEFT]).toBe(0);
        expect(report[MOTOR_RIGHT]).toBe(0);
      }
    });

    it("leaves rumble mode once the fade is over", async () => {
      controller.rumble(1);
      await run();

      controller.rumble(0);
      const reports = fromLeftMotor(await run(2000), 0);
      const held = reports.slice(0, -1);
      const release = reports[reports.length - 1];

      // The fade takes about a third of a second. Rumble mode is held for
      // longer than that, by reports that all carry the rumble flags.
      expect(held.length).toBeGreaterThanOrEqual(12);
      expect(held.length).toBeLessThanOrEqual(30);
      for (const report of held) {
        expect(report[SCOPE_A]).toBe(RUMBLE_FLAGS);
        expect(report[MOTOR_LEFT]).toBe(0);
      }
      expect(release[SCOPE_A] & RUMBLE_FLAGS).toBe(0);

      // Then the library goes quiet.
      expect(await run(2000)).toHaveLength(0);
    });

    it("keeps other writes in rumble mode during the fade", async () => {
      controller.rumble(1);
      await run();
      controller.rumble(0);
      await run(100);

      // A report without the rumble flags would cut the fade short.
      controller.lightbar.set({ r: 200, g: 0, b: 0 });
      const reports = await run(100);
      const lightbar = reports.find((report) => report[RED] === 200);

      expect(lightbar?.[SCOPE_A]).toBe(RUMBLE_FLAGS);
    });

    it("starts again inside the fade without switching modes", async () => {
      controller.rumble(1);
      await run();
      controller.rumble(0);
      await run(100);

      controller.rumble(0.5);
      const reports = await run(100);
      const restarted = fromLeftMotor(reports, 127);

      // Every report still carries both rumble flags, so the controller
      // never left rumble mode and no switch was sent.
      expect(restarted.length).toBeGreaterThan(0);
      for (const report of reports) {
        expect(report[SCOPE_A]).toBe(RUMBLE_FLAGS);
      }
      for (const report of restarted) {
        expect(report[MOTOR_LEFT]).toBe(127);
      }
    });

    it("does not enter rumble mode when a trigger effect changes", async () => {
      controller.left.trigger.feedback.set({
        effect: TriggerEffect.Feedback,
        position: 0.2,
        strength: 0.8,
      });
      const reports = await run();

      expect(reports).toHaveLength(1);
      expect(reports[0][SCOPE_A]).toBe(CommandScopeA.LeftTriggerFeedback);
      expect(reports[0][SCOPE_B]).toBe(0);
    });

    it("keeps rumbling when a trigger effect changes", async () => {
      controller.rumble(1);
      await run();

      controller.right.trigger.feedback.set({
        effect: TriggerEffect.Feedback,
        position: 0.2,
        strength: 0.8,
      });
      const reports = await run(100);
      const trigger = reports.find(
        (report) => report[SCOPE_A] & CommandScopeA.RightTriggerFeedback,
      );

      expect(trigger).toBeDefined();
      for (const report of reports) {
        expect(report[SCOPE_A] & RUMBLE_FLAGS).toBe(RUMBLE_FLAGS);
        expect(report[MOTOR_LEFT]).toBe(255);
      }
    });
  });

  describe("power save", () => {
    beforeEach(async () => {
      await run();
    });

    it("is written when a power save setting changes", async () => {
      controller.powerSave.hapticsMuted = true;
      const reports = await run();

      expect(reports).toHaveLength(1);
      expect(reports[0][SCOPE_B]).toBe(CommandScopeB.PowerSave);
      expect(reports[0][POWER_SAVE]).toBe(PowerSave.MuteHaptics);
    });

    it("carries a microphone mute and nothing else", async () => {
      controller.audio.muteMicrophone();
      const reports = await run();

      // Muting must not push the library's default volumes and routing.
      expect(reports).toHaveLength(1);
      expect(reports[0][SCOPE_A]).toBe(0);
      expect(reports[0][SCOPE_B]).toBe(CommandScopeB.PowerSave);
      expect(reports[0][POWER_SAVE]).toBe(PowerSave.MuteMicrophone);
    });

    it("sends an explicit unmute, though unmuted is the default", async () => {
      // The controller may have been muted by something else, so a request
      // to unmute it is not a no-op.
      controller.audio.muteMicrophone(false);
      const reports = await run();

      expect(reports).toHaveLength(1);
      expect(reports[0][SCOPE_B]).toBe(CommandScopeB.PowerSave);
      expect(reports[0][POWER_SAVE]).toBe(0);
    });

    it("sends an explicit reset", async () => {
      controller.powerSave.reset();
      const reports = await run();

      expect(reports).toHaveLength(1);
      expect(reports[0][SCOPE_B]).toBe(CommandScopeB.PowerSave);
      expect(reports[0][POWER_SAVE]).toBe(0);
    });

    it("is not sent again for a call that changes nothing", async () => {
      controller.audio.muteMicrophone();
      expect(await run()).toHaveLength(1);

      controller.audio.muteMicrophone();
      controller.powerSave.touch = true;
      expect(await run()).toHaveLength(0);
    });

    it("combines audio mutes with power save flags", async () => {
      controller.audio.muteSpeaker();
      controller.powerSave.motion = false;
      const reports = await run();

      expect(reports).toHaveLength(1);
      expect(reports[0][POWER_SAVE]).toBe(
        PowerSave.MuteSpeaker | PowerSave.DisableMotion,
      );
    });

    it("is restored on reconnect once it has been set", async () => {
      controller.audio.muteMicrophone();
      await run();

      provider.onConnect();
      const reports = await run();
      const written = reports.filter(
        (report) => report[SCOPE_B] & CommandScopeB.PowerSave,
      );

      expect(written).toHaveLength(1);
      expect(written[0][POWER_SAVE]).toBe(PowerSave.MuteMicrophone);
    });

    it("is cleared on reconnect once it has been set and cleared", async () => {
      controller.audio.muteMicrophone();
      await run();
      controller.audio.muteMicrophone(false);
      await run();

      // The caller has taken charge of this byte, so the library keeps the
      // controller in step with it from here on.
      provider.onConnect();
      const reports = await run();
      const written = reports.filter(
        (report) => report[SCOPE_B] & CommandScopeB.PowerSave,
      );

      expect(written).toHaveLength(1);
      expect(written[0][POWER_SAVE]).toBe(0);
    });
  });
});

describe("Dualsense motion timing", () => {
  let provider: RecordingProvider;
  let controller: Dualsense;

  /** The sensor clock counts thirds of a microsecond */
  const TICKS_PER_SECOND = 3_000_000;
  /** A controller on USB reports 250 times a second */
  const RATE = 250;
  const STEP = TICKS_PER_SECOND / RATE;

  /** Deliver input reports spaced like a controller on USB */
  function feed(
    count: number,
    sample: (seconds: number) => Partial<DualsenseHIDState>,
    startTicks = 1_000_000,
  ): void {
    for (let i = 0; i < count; i++) {
      provider.onData({
        ...DefaultDualsenseHIDState,
        // Gravity along the controller's vertical axis; 0.25 is 1 g.
        [InputId.AccelY]: 0.25,
        ...sample(i / RATE),
        [InputId.SensorTimestamp]: (startTicks + i * STEP) % 2 ** 32,
      });
    }
  }

  beforeEach(() => {
    provider = new RecordingProvider();
    controller = new Dualsense({ hid: new DualsenseHID(provider) });
  });

  afterEach(() => {
    controller.dispose();
  });

  it("reads the report rate from the sensor clock", () => {
    feed(500, () => ({}));
    expect(controller.shake.inputRate).toBeCloseTo(RATE, 0);
  });

  it("keeps time across a wrap of the sensor clock", () => {
    feed(500, () => ({}), 2 ** 32 - 250 * STEP);
    expect(controller.shake.inputRate).toBeCloseTo(RATE, 0);
  });

  it("turns as far as the gyroscope says", () => {
    // 30 degrees a second about the vertical axis, for one second. A
    // calibrated gyroscope value of 1 is 2000 degrees a second.
    feed(RATE + 1, () => ({ [InputId.GyroY]: 30 / 2000 }));

    const degrees = (radians: number) => (radians * 180) / Math.PI;
    expect(Math.abs(degrees(controller.orientation.yaw))).toBeCloseTo(30, 0);
    expect(Math.abs(degrees(controller.orientation.pitch))).toBeLessThan(1);
    expect(Math.abs(degrees(controller.orientation.roll))).toBeLessThan(1);
  });

  it("reports a shake at its real frequency", () => {
    // Four full back-and-forth movements a second, for two seconds, at
    // about 2.4 g either way.
    feed(2 * RATE, (t) => ({
      [InputId.AccelX]: 0.6 * Math.sin(2 * Math.PI * 4 * t),
    }));

    expect(controller.shake.fundamental).toBeCloseTo(4, 0);
    expect(controller.shake.frequency).toBeCloseTo(8, 0);
  });
});
