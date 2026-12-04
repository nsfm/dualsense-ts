import type { Hertz } from "../math";
import {
  HapticAttach,
  HapticEnd,
  HapticIdle,
  HapticRender,
  HapticVoice,
  HapticVoiceOwner,
} from "./voice";

/**
 * Mixes every playing voice into samples for the two grips.
 *
 * The synth has no clock of its own. Whatever carries the samples to the
 * controller asks for a block when it needs one, at the sample rate it
 * wants, and each voice reads its live values once for that block.
 */
export class HapticSynth implements HapticVoiceOwner {
  private readonly voices = new Set<HapticVoice>();
  private scratch = new Float32Array(0);
  private isFlowing = false;

  /**
   * True while blocks are being rendered and sent to a controller. While
   * it is false, continuous voices are kept so that they sound when the
   * stream starts. A voice that ends by itself, or one that is being
   * stopped, has nothing to wait for and is over at once.
   */
  public get flowing(): boolean {
    return this.isFlowing;
  }
  public set flowing(value: boolean) {
    this.isFlowing = value;
    if (!value) {
      for (const voice of [...this.voices]) voice[HapticIdle]();
    }
  }

  /** Start mixing a voice */
  public add(voice: HapticVoice): void {
    voice[HapticAttach](this);
    if (!this.isFlowing && !voice[HapticIdle]()) return;
    this.voices.add(voice);
  }

  /** Stop mixing a voice */
  public drop(voice: HapticVoice): void {
    this.voices.delete(voice);
  }

  /** Number of voices that are playing */
  public get size(): number {
    return this.voices.size;
  }

  /**
   * Render the next block for both grips. The two arrays must be the same
   * length. Samples are between -1 and 1.
   */
  public render(left: Float32Array, right: Float32Array, sampleRate: Hertz): void {
    const frames = left.length;
    left.fill(0);
    right.fill(0);
    if (this.scratch.length !== frames) this.scratch = new Float32Array(frames);

    for (const voice of this.voices) {
      let alive = false;
      try {
        alive = voice[HapticRender](left, right, sampleRate, this.scratch);
      } catch (error) {
        // A live value threw. End the voice and keep the others playing.
        voice[HapticEnd]();
        this.onError(error instanceof Error ? error : new Error(String(error)));
      }
      if (!alive) this.voices.delete(voice);
    }

    for (let i = 0; i < frames; i++) {
      left[i] = soften(left[i]);
      right[i] = soften(right[i]);
    }
  }

  /** Called when a voice is dropped because one of its live values threw */
  public onError: (error: Error) => void = () => {};
}

/** Below this the mix passes through unchanged */
const KNEE = 0.8;

/**
 * Keeps the mix within -1 to 1. Anything up to the knee is untouched, so a
 * single voice plays exactly as asked. Above it the peaks are rounded off
 * instead of being cut flat, which matters when several voices add up.
 */
function soften(x: number): number {
  const size = x < 0 ? -x : x;
  if (size <= KNEE) return x;
  const rounded = KNEE + (1 - KNEE) * Math.tanh((size - KNEE) / (1 - KNEE));
  return x < 0 ? -rounded : rounded;
}
