import type { Hertz } from "../math";

/**
 * Fills one block of samples for each grip, between -1 and 1. The two
 * arrays are the same length.
 */
export type HapticSource = (
  left: Float32Array,
  right: Float32Array,
  sampleRate: Hertz,
) => void;

/**
 * A way of carrying haptic samples to a controller. A transport owns the
 * clock: it asks the source for a block whenever the controller needs one.
 */
export interface HapticTransport {
  /** Samples per second this transport sends */
  readonly sampleRate: Hertz;
  /** True while samples are being sent */
  readonly running: boolean;
  /**
   * Begin sending. `onFailure` is called at most once, if the transport
   * has to give up, and the transport has stopped by the time it is.
   */
  start(source: HapticSource, onFailure: (reason: Error) => void): void;
  /** Stop sending */
  stop(): void;
}
