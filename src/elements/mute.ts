import { Momentary } from "./momentary";
import { MuteLedMode } from "../hid/command";

export class Mute extends Momentary {
  /**
   * Whether the controller reports the microphone as muted. The host sets
   * the mute and the LED together, normally when this button is pressed, and
   * on older firmware this can follow the LED alone.
   */
  public readonly status = new Momentary({ icon: "🔇", name: "MuteStatus" });

  /** Current software-controlled LED mode, or undefined when not overridden */
  public ledMode?: MuteLedMode;

  /**
   * Set the mute LED mode. This changes the light only. To mute the
   * microphone, use `audio.muteMicrophone()`.
   */
  public setLed(mode: MuteLedMode): void {
    this.ledMode = mode;
  }

  /** Stop overriding the LED. It stays as it is until the host next sets it. */
  public resetLed(): void {
    this.ledMode = undefined;
  }
}
