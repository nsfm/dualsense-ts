import type { Intensity } from "../math";
import type { DualsenseHID } from "../hid/dualsense_hid";
import { BluetoothHapticTransport } from "./bluetooth_transport";
import { HapticSynth } from "./synth";
import type { HapticTransport } from "./transport";
import {
  BOTH_GRIPS,
  GripGains,
  HapticPulse,
  HapticPulseOptions,
  HapticRumble,
  HapticTexture,
  HapticTextureOptions,
  HapticTone,
  HapticToneOptions,
  HapticVoice,
  LEFT_GRIP,
  HapticIdle,
  RIGHT_GRIP,
} from "./voice";

/** Where haptics stand on the current connection */
export enum HapticsStatus {
  /** `enable()` has not been called, or `disable()` has */
  Disabled = "disabled",
  /** Samples are streaming to the controller */
  Active = "active",
  /** Enabled, and waiting for a controller to connect */
  Disconnected = "disconnected",
  /** Enabled, but this kind of connection cannot carry haptics yet */
  Unsupported = "unsupported",
  /** Enabled, but the stream stopped after an error */
  Failed = "failed",
}

/**
 * Starts haptic effects on one grip, or on both.
 *
 * Every effect is a voice. Starting one gives you a handle: change its
 * values while it plays, and call `stop()` when you are done. Voices mix,
 * so a one-off pulse lands on top of whatever is already playing.
 */
export class GripHaptics {
  /**
   * @param synth Where voices started here are mixed. Without one the
   *   voices are created and never heard, which is what a `Unisense` that
   *   belongs to no controller does.
   */
  constructor(
    private readonly synth?: HapticSynth,
    private readonly gains: GripGains = BOTH_GRIPS,
  ) {}

  /**
   * A steady tone that plays until stopped: a hum, an engine, a charge.
   *
   * @example
   * ```typescript
   * const engine = controller.haptics.tone({
   *   frequency: () => 30 + car.rpm / 100,
   *   intensity: () => 0.2 + car.throttle * 0.3,
   * });
   * ```
   */
  public tone(options: HapticToneOptions): HapticTone {
    return this.start(new HapticTone(options, this.gains));
  }

  /**
   * A continuous texture that plays until stopped: a road surface,
   * gravel, rain, friction.
   *
   * @example
   * ```typescript
   * const road = controller.haptics.texture({
   *   frequency: 90,
   *   roughness: 0.5,
   *   intensity: () => car.speed * surface.bumpiness,
   * });
   * ```
   */
  public texture(options: HapticTextureOptions): HapticTexture {
    return this.start(new HapticTexture(options, this.gains));
  }

  /**
   * A short burst: a thud, a click, a crack. Given a `rate` it repeats
   * until stopped, and the rate can change at any time.
   *
   * @example
   * ```typescript
   * // Once
   * controller.right.haptics.pulse({ frequency: 45, duration: 120 });
   *
   * // A flat tyre, once per turn of the wheel
   * const flat = controller.left.haptics.pulse({
   *   frequency: 55,
   *   duration: 70,
   *   rate: () => car.wheelTurnsPerSecond,
   * });
   *
   * // Rain: rough ticks that arrive at random
   * const rain = controller.haptics.pulse({
   *   frequency: 200,
   *   duration: 12,
   *   roughness: 0.6,
   *   rate: 20,
   *   variation: 1,
   * });
   * ```
   */
  public pulse(options: HapticPulseOptions): HapticPulse {
    return this.start(new HapticPulse(options, this.gains));
  }

  private start<V extends HapticVoice>(voice: V): V {
    if (this.synth) this.synth.add(voice);
    else voice[HapticIdle]();
    return voice;
  }
}

/** Where the haptics path reads the rumble that was asked for */
export interface RumbleLevels {
  left: () => Intensity;
  right: () => Intensity;
}

/**
 * Haptic feedback: the controller's two grip actuators, driven by a
 * waveform instead of by the firmware's rumble.
 *
 * Nothing is sent until `enable()` is called. From then on effects started
 * here, or on `controller.left.haptics` and `controller.right.haptics`,
 * play on the grips, and `controller.rumble()` plays through the same path
 * so that the two mix. If the stream cannot run, rumble goes back to the
 * firmware.
 */
export class Haptics extends GripHaptics {
  /** Effects on the left grip only */
  public readonly left: GripHaptics;
  /** Effects on the right grip only */
  public readonly right: GripHaptics;

  private readonly mixer: HapticSynth;
  private transport?: HapticTransport;
  private wanted = false;
  private current = HapticsStatus.Disabled;
  private readonly unsubscribe: () => void;

  constructor(
    private readonly hid: DualsenseHID,
    rumble: RumbleLevels,
  ) {
    const mixer = new HapticSynth();
    super(mixer, BOTH_GRIPS);
    this.mixer = mixer;
    this.left = new GripHaptics(mixer, LEFT_GRIP);
    this.right = new GripHaptics(mixer, RIGHT_GRIP);

    // Rumble is always in the mix. It is silent until rumble is asked for.
    mixer.add(new HapticRumble(rumble.left, LEFT_GRIP));
    mixer.add(new HapticRumble(rumble.right, RIGHT_GRIP));
    mixer.onError = (error) => {
      this.hid.provider.onError(error);
    };

    this.unsubscribe = hid.onConnectionChange(() => {
      // A new connection may be a different kind, so start from nothing,
      // and give a stream that failed another chance.
      this.halt();
      if (this.current === HapticsStatus.Failed) this.current = HapticsStatus.Disabled;
      this.settle();
    });
  }

  /** Where haptics stand on the current connection */
  public get status(): HapticsStatus {
    return this.current;
  }

  /** True once `enable()` has been called, until `disable()` */
  public get enabled(): boolean {
    return this.wanted;
  }

  /** True while samples are streaming to the controller */
  public get active(): boolean {
    return this.current === HapticsStatus.Active;
  }

  /**
   * Turn haptics on. Resolves to true if samples are now streaming to the
   * controller. If they are not, `status` says why, and the request stays
   * in force: haptics start when a controller that can take them connects.
   *
   * Bluetooth is supported now. USB is not yet.
   */
  public enable(): Promise<boolean> {
    this.wanted = true;
    if (this.current === HapticsStatus.Failed) this.current = HapticsStatus.Disabled;
    this.settle();
    return Promise.resolve(this.active);
  }

  /** Turn haptics off. Rumble goes back to the firmware. */
  public disable(): void {
    this.wanted = false;
    this.halt();
    this.settle();
  }

  /** Stop streaming and let go of the connection */
  public dispose(): void {
    this.unsubscribe();
    this.halt();
    this.current = HapticsStatus.Disabled;
  }

  private halt(): void {
    this.transport?.stop();
    this.transport = undefined;
    this.mixer.flowing = false;
  }

  /** Bring the stream in line with what was asked for and what is connected */
  private settle(): void {
    const { provider } = this.hid;
    if (!this.wanted) {
      this.current = HapticsStatus.Disabled;
    } else if (!provider.connected) {
      this.current = HapticsStatus.Disconnected;
    } else if (this.transport?.running) {
      this.current = HapticsStatus.Active;
    } else if (this.current === HapticsStatus.Failed) {
      // Stay failed until enable() is called again or the controller reconnects.
    } else if (provider.wireless === true) {
      const transport = new BluetoothHapticTransport(provider);
      this.transport = transport;
      transport.start(
        (left, right, sampleRate) => {
          this.mixer.render(left, right, sampleRate);
        },
        (reason) => {
          this.transport = undefined;
          this.mixer.flowing = false;
          this.current = HapticsStatus.Failed;
          provider.onError(reason);
        },
      );
      this.mixer.flowing = true;
      this.current = HapticsStatus.Active;
    } else {
      this.current = HapticsStatus.Unsupported;
    }
  }
}
