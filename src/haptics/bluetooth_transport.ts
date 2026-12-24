import type { Hertz } from "../math";
import type { HIDProvider } from "../hid/hid_provider";
import { computeBluetoothReportChecksum } from "../hid/bt_checksum";
import type { HapticSource, HapticTransport } from "./transport";

/** Samples per second the controller plays over Bluetooth */
export const BLUETOOTH_HAPTIC_SAMPLE_RATE: Hertz = 3000;

/**
 * Frames in one report. A report carries two blocks of 32, because a link
 * that is idling cannot fit one report into every 10.7 ms block.
 */
export const BLUETOOTH_HAPTIC_FRAMES = 64;

/** Bytes in report 0x32, with its ID */
export const BLUETOOTH_HAPTIC_REPORT_LENGTH = 142;

/** Milliseconds of audio one report holds */
const PERIOD = (BLUETOOTH_HAPTIC_FRAMES / BLUETOOTH_HAPTIC_SAMPLE_RATE) * 1000;

/**
 * How much audio the controller queues before it starts playing, roughly in
 * milliseconds. This is the latency of the stream. Newer firmware plays
 * nothing at all when it is 0.
 */
const PRE_ROLL = 48;

/** Give up after this many reports in a row could not be written */
const MAX_FAILURES = 5;
/** Further behind than this, the missed time is skipped instead of sent late */
const MAX_LAG = PERIOD * 5;
/** Reports sent from one timer tick while catching up */
const MAX_PER_TICK = 2;

/**
 * Build output report 0x32: 64 frames of signed 8-bit stereo, left then
 * right, in two blocks.
 *
 * | Byte | Value |
 * |---|---|
 * | 0 | `0x32`, the report ID |
 * | 1 | sequence number, in the high nibble |
 * | 2, 3 | `0x91`, `4`: a configuration packet of four bytes |
 * | 4 | `0x66`, flags |
 * | 5, 6 | pre-roll, twice |
 * | 7 | block counter |
 * | 8, 9 | `0xD2`, `64`: a haptics packet holding two blocks of 64 bytes |
 * | 10–137 | samples |
 * | 138–141 | CRC-32, little-endian |
 */
export function buildBluetoothHapticReport(
  samples: Int8Array,
  sequence: number,
  counter: number,
  preRoll: number = PRE_ROLL,
): Uint8Array {
  const report = new Uint8Array(BLUETOOTH_HAPTIC_REPORT_LENGTH);
  report[0] = 0x32;
  report[1] = (sequence & 0x0f) << 4;
  report[2] = 0x91;
  report[3] = 4;
  report[4] = 0x66;
  report[5] = preRoll;
  report[6] = preRoll;
  report[7] = counter & 0xff;
  report[8] = 0xd2;
  report[9] = 64;
  for (let i = 0; i < BLUETOOTH_HAPTIC_FRAMES * 2; i++) {
    report[10 + i] = samples[i] & 0xff;
  }
  const crc = computeBluetoothReportChecksum(report, 138);
  report[138] = crc & 0xff;
  report[139] = (crc >>> 8) & 0xff;
  report[140] = (crc >>> 16) & 0xff;
  report[141] = (crc >>> 24) & 0xff;
  return report;
}

/**
 * Streams haptic samples over Bluetooth in output report 0x32.
 *
 * The controller plays 3000 samples a second and expects a steady supply,
 * so this sends one report every 21.3 ms for as long as it runs, silent or
 * not. Reports go straight to the provider and do not wait in the command
 * queue.
 *
 * Only for Bluetooth. Over USB the firmware ignores the report ID and
 * would apply these bytes as settings, so this refuses to run there.
 */
export class BluetoothHapticTransport implements HapticTransport {
  public readonly sampleRate = BLUETOOTH_HAPTIC_SAMPLE_RATE;

  private timer?: ReturnType<typeof setTimeout>;
  private source?: HapticSource;
  private onFailure?: (reason: Error) => void;
  /** When the next report is due, on the clock given to the constructor */
  private due = 0;
  private sequence = 0;
  private counter = 0;
  private failures = 0;

  private readonly left = new Float32Array(BLUETOOTH_HAPTIC_FRAMES);
  private readonly right = new Float32Array(BLUETOOTH_HAPTIC_FRAMES);
  private readonly samples = new Int8Array(BLUETOOTH_HAPTIC_FRAMES * 2);

  constructor(
    private readonly provider: HIDProvider,
    /** A clock in milliseconds */
    private readonly now: () => number = () => performance.now(),
  ) {}

  public get running(): boolean {
    return this.timer !== undefined;
  }

  public start(source: HapticSource, onFailure: (reason: Error) => void): void {
    if (this.running) return;
    this.source = source;
    this.onFailure = onFailure;
    this.failures = 0;
    this.due = this.now();
    this.wait();
  }

  public stop(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.source = undefined;
  }

  private wait(): void {
    this.timer = setTimeout(
      () => {
        this.tick();
      },
      Math.max(0, this.due - this.now()),
    );
  }

  private tick(): void {
    if (!this.provider.connected || this.provider.wireless !== true) {
      this.fail(new Error("Haptics stopped: the controller is no longer on Bluetooth"));
      return;
    }
    const now = this.now();
    // After a long pause, such as a tab in the background, sending the
    // backlog would only fill the controller's queue with old audio.
    if (now - this.due > MAX_LAG) this.due = now;
    for (let sent = 0; this.due <= now && sent < MAX_PER_TICK; sent++) {
      this.send();
      this.due += PERIOD;
    }
    if (this.running) this.wait();
  }

  private send(): void {
    const { left, right, samples } = this;
    this.source?.(left, right, BLUETOOTH_HAPTIC_SAMPLE_RATE);
    for (let i = 0; i < BLUETOOTH_HAPTIC_FRAMES; i++) {
      samples[2 * i] = toByte(left[i]);
      samples[2 * i + 1] = toByte(right[i]);
    }
    const report = buildBluetoothHapticReport(samples, this.sequence, this.counter);
    this.sequence = (this.sequence + 1) & 0x0f;
    this.counter = (this.counter + 2) & 0xff;

    const failed = (reason: unknown) => {
      this.failures += 1;
      if (this.failures >= MAX_FAILURES && this.running) {
        this.fail(reason instanceof Error ? reason : new Error(String(reason)));
      }
    };
    try {
      this.provider.write(report).then(() => {
        this.failures = 0;
      }, failed);
    } catch (reason) {
      failed(reason);
    }
  }

  private fail(reason: Error): void {
    const onFailure = this.onFailure;
    this.onFailure = undefined;
    this.stop();
    onFailure?.(reason);
  }
}

/** A sample between -1 and 1 as a signed byte */
function toByte(sample: number): number {
  const scaled = Math.round(sample * 127);
  return scaled > 127 ? 127 : scaled < -127 ? -127 : scaled;
}
