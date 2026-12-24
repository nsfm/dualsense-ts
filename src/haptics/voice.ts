import type { Hertz, Intensity, Milliseconds } from "../math";
import { Live, readLive } from "./live";

/**
 * Renders the next block of a voice. Internal to the synth: the symbols keep
 * these off the surface that callers see, the way `InputSet` does for inputs.
 */
export const HapticRender = Symbol("HapticRender");
/** Tells a voice which mixer it plays in */
export const HapticAttach = Symbol("HapticAttach");
/**
 * Asks a voice whether it can wait while nothing is being sent to the
 * controller. One that cannot is over.
 */
export const HapticIdle = Symbol("HapticIdle");
/** Ends a voice at once */
export const HapticEnd = Symbol("HapticEnd");

/** What a voice needs to know about the mixer it plays in */
export interface HapticVoiceOwner {
  /** True while blocks are being rendered and sent to a controller */
  readonly flowing: boolean;
  /** Stop mixing a voice */
  drop(voice: HapticVoice): void;
}

/** How strongly a voice plays on each grip, 0 to 1 */
export interface GripGains {
  left: number;
  right: number;
}

/** Both grips */
export const BOTH_GRIPS: GripGains = { left: 1, right: 1 };
/** The left grip only */
export const LEFT_GRIP: GripGains = { left: 1, right: 0 };
/** The right grip only */
export const RIGHT_GRIP: GripGains = { left: 0, right: 1 };

/** Options for stopping a voice */
export interface HapticStopOptions {
  /** Fade out over this long instead of stopping at once. Default 15 */
  fade?: Milliseconds;
}

const clamp = (value: number, low: number, high: number): number =>
  value < low ? low : value > high ? high : value;

/** A number from a caller, made safe: not NaN, and within range */
function sane(value: number, low: number, high: number): number {
  return Number.isFinite(value) ? clamp(value, low, high) : low;
}

/** Keeps a frequency below half the sample rate, where it can be represented */
function playable(frequency: Hertz, sampleRate: Hertz): Hertz {
  return sane(frequency, 0, sampleRate * 0.45);
}

/**
 * A small repeatable random number generator (mulberry32). Voices use it in
 * place of `Math.random` so that a texture renders the same way twice.
 */
export function randomSource(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextSeed = 0x9e3779b9;
/** A different seed for each voice, the same from one run to the next */
function freshSeed(): number {
  nextSeed = (nextSeed + 0x61c88647) >>> 0;
  return nextSeed;
}

/**
 * Something that makes sensation in the grips. Every haptic effect is a
 * voice: you get one back when you start an effect, you can change it while
 * it plays, and you stop it when you are done. Voices mix with each other.
 */
export abstract class HapticVoice {
  /** 0 to 1, ramped at the start and by `stop()` */
  private level: number;
  private levelStep = 0;
  private stopping = false;
  private stopFade: Milliseconds = 15;
  private ended = false;
  private owner?: HapticVoiceOwner;
  private readonly finish: Promise<void>;
  private resolveFinish: () => void = () => {};

  protected constructor(
    private readonly gains: GripGains,
    /** Fade in over this long when the voice starts */
    private readonly fadeIn: Milliseconds,
  ) {
    this.level = fadeIn > 0 ? 0 : 1;
    this.finish = new Promise((resolve) => {
      this.resolveFinish = resolve;
    });
  }

  /** True until the voice has stopped, or has finished by itself */
  public get playing(): boolean {
    return !this.ended;
  }

  /** Resolves when the voice has stopped, or has finished by itself */
  public get done(): Promise<void> {
    return this.finish;
  }

  /** Stop the voice. It fades out briefly so that it does not click. */
  public stop(options: HapticStopOptions = {}): void {
    if (this.ended) return;
    this.stopping = true;
    this.stopFade = Math.max(0, options.fade ?? 15);
    // A fade needs samples to be flowing. With nothing being sent, the
    // voice is simply over.
    if (!this.owner?.flowing) this.end();
  }

  /**
   * True for a voice that ends by itself, such as a single pulse. One of
   * these has nothing to wait for if it cannot be played when it is started.
   */
  protected get selfEnding(): boolean {
    return false;
  }

  private end(): void {
    if (this.ended) return;
    this.ended = true;
    this.owner?.drop(this);
    this.resolveFinish();
  }

  public [HapticAttach](owner: HapticVoiceOwner): void {
    this.owner = owner;
  }

  /** Returns false, and ends the voice, if it cannot wait for samples to flow */
  public [HapticIdle](): boolean {
    if (this.stopping || this.selfEnding) this.end();
    return !this.ended;
  }

  public [HapticEnd](): void {
    this.end();
  }

  /**
   * Fill `out` with this voice's next samples at full strength. Returns
   * false once the voice has nothing more to play.
   */
  protected abstract fill(out: Float32Array, sampleRate: Hertz): boolean;

  /**
   * Add the next block of this voice to both grips. Returns false when the
   * voice is over and should be dropped.
   */
  public [HapticRender](
    left: Float32Array,
    right: Float32Array,
    sampleRate: Hertz,
    scratch: Float32Array,
  ): boolean {
    if (this.ended) return false;
    const frames = left.length;
    const alive = this.fill(scratch, sampleRate);

    // Level ramp: up at the start, down once stop() has been called.
    if (this.stopping) {
      const fadeFrames = (this.stopFade / 1000) * sampleRate;
      this.levelStep = fadeFrames >= 1 ? -1 / fadeFrames : -1;
    } else if (this.level < 1) {
      const fadeFrames = (this.fadeIn / 1000) * sampleRate;
      this.levelStep = fadeFrames >= 1 ? 1 / fadeFrames : 1;
    } else {
      this.levelStep = 0;
    }

    let level = this.level;
    const step = this.levelStep;
    const { left: leftGain, right: rightGain } = this.gains;
    for (let i = 0; i < frames; i++) {
      level += step;
      if (level > 1) level = 1;
      else if (level < 0) level = 0;
      const sample = scratch[i] * level;
      left[i] += sample * leftGain;
      right[i] += sample * rightGain;
    }
    this.level = level;

    if (!alive || (this.stopping && level <= 0)) {
      this.end();
      return false;
    }
    return true;
  }
}

/** A band-pass filter around a frequency, as coefficients */
interface BandPass {
  b0: number;
  a1: number;
  a2: number;
  /** RMS that white noise between -1 and 1 has after passing through */
  expected: number;
}

/**
 * The filter that turns white noise into a texture. Roughness widens the
 * band: its Q runs from 12, which is close to a pure tone, down to 0.7.
 */
function bandPass(centre: Hertz, roughness: Intensity, sampleRate: Hertz): BandPass {
  const frequency = Math.max(1, centre);
  const q = 12 * Math.pow(0.7 / 12, roughness);
  const w0 = (2 * Math.PI * frequency) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: alpha / a0,
    a1: (-2 * Math.cos(w0)) / a0,
    a2: (1 - alpha) / a0,
    // White noise of variance 1/3 leaves this filter with variance
    // pi * f0 / (3 * Q * fs).
    expected: Math.sqrt((Math.PI * frequency) / (3 * q * sampleRate)),
  };
}

/** Settings for {@link HapticTone} */
export interface HapticToneOptions {
  /**
   * Pitch of the tone. The grips respond from about 30 Hz to 400 Hz and
   * are strongest near 60.
   */
  frequency: Live<Hertz>;
  /** Strength, 0 to 1. Default 1 */
  intensity?: Live<Intensity>;
}

/** A steady tone: a hum, an engine, a charge building up */
export class HapticTone extends HapticVoice {
  private liveFrequency: Live<Hertz>;
  private liveIntensity: Live<Intensity>;
  private phase = 0;
  private lastFrequency?: number;
  private lastIntensity?: number;

  /** @internal Use `haptics.tone()` */
  constructor(options: HapticToneOptions, gains: GripGains) {
    super(gains, 10);
    this.liveFrequency = options.frequency;
    this.liveIntensity = options.intensity ?? 1;
  }

  /** Pitch of the tone */
  public get frequency(): Hertz {
    return readLive(this.liveFrequency);
  }
  public set frequency(value: Live<Hertz>) {
    this.liveFrequency = value;
  }

  /** Strength, 0 to 1 */
  public get intensity(): Intensity {
    return readLive(this.liveIntensity);
  }
  public set intensity(value: Live<Intensity>) {
    this.liveIntensity = value;
  }

  protected fill(out: Float32Array, sampleRate: Hertz): boolean {
    const frames = out.length;
    const frequency = playable(readLive(this.liveFrequency), sampleRate);
    const intensity = sane(readLive(this.liveIntensity), 0, 1);
    // Glide from the last reading to this one across the block.
    let f = this.lastFrequency ?? frequency;
    let g = this.lastIntensity ?? intensity;
    const fStep = (frequency - f) / frames;
    const gStep = (intensity - g) / frames;
    const turn = (2 * Math.PI) / sampleRate;
    let phase = this.phase;
    for (let i = 0; i < frames; i++) {
      f += fStep;
      g += gStep;
      phase += f * turn;
      out[i] = Math.sin(phase) * g;
    }
    this.phase = phase % (2 * Math.PI);
    this.lastFrequency = frequency;
    this.lastIntensity = intensity;
    return true;
  }
}

/** Settings for {@link HapticTexture} */
export interface HapticTextureOptions {
  /** Centre of the texture. Lower is coarser, higher is finer */
  frequency: Live<Hertz>;
  /**
   * How far the texture spreads around that frequency. 0 is close to a
   * pure tone, 1 is broad and gritty. Default 0.5
   */
  roughness?: Live<Intensity>;
  /**
   * How much the texture wanders in strength and pitch by itself, 0 to 1.
   * Default 0
   */
  variation?: Intensity;
  /** Strength, 0 to 1. Default 1 */
  intensity?: Live<Intensity>;
}

/** RMS of a texture at full intensity. Its peaks run to about three times this. */
const TEXTURE_LEVEL = 0.3;
/** Seconds between new targets for a texture's wandering */
const WANDER_PERIOD = 0.3;

/** A continuous texture: a road surface, gravel, rain, friction */
export class HapticTexture extends HapticVoice {
  private liveFrequency: Live<Hertz>;
  private liveRoughness: Live<Intensity>;
  private liveIntensity: Live<Intensity>;
  /** How much the texture wanders by itself, 0 to 1 */
  public variation: Intensity;

  private readonly random: () => number;
  // band-pass filter state
  private x1 = 0;
  private x2 = 0;
  private y1 = 0;
  private y2 = 0;
  private lastGain?: number;
  // wandering: two slow random walks, one for strength and one for pitch
  private wander = [0, 0];
  private wanderTarget = [0, 0];
  private wanderClock = 0;

  /** @internal Use `haptics.texture()` */
  constructor(options: HapticTextureOptions, gains: GripGains, seed = freshSeed()) {
    super(gains, 10);
    this.liveFrequency = options.frequency;
    this.liveRoughness = options.roughness ?? 0.5;
    this.liveIntensity = options.intensity ?? 1;
    this.variation = options.variation ?? 0;
    this.random = randomSource(seed);
  }

  /** Centre of the texture */
  public get frequency(): Hertz {
    return readLive(this.liveFrequency);
  }
  public set frequency(value: Live<Hertz>) {
    this.liveFrequency = value;
  }

  /** How far the texture spreads around its frequency, 0 to 1 */
  public get roughness(): Intensity {
    return readLive(this.liveRoughness);
  }
  public set roughness(value: Live<Intensity>) {
    this.liveRoughness = value;
  }

  /** Strength, 0 to 1 */
  public get intensity(): Intensity {
    return readLive(this.liveIntensity);
  }
  public set intensity(value: Live<Intensity>) {
    this.liveIntensity = value;
  }

  protected fill(out: Float32Array, sampleRate: Hertz): boolean {
    const frames = out.length;
    const variation = sane(this.variation, 0, 1);

    // Move the two random walks along. New targets a few times a second.
    const seconds = frames / sampleRate;
    this.wanderClock -= seconds;
    if (this.wanderClock <= 0) {
      this.wanderClock = WANDER_PERIOD;
      this.wanderTarget = [this.random() * 2 - 1, this.random() * 2 - 1];
    }
    const approach = Math.min(1, seconds / WANDER_PERIOD);
    for (let k = 0; k < 2; k++) {
      this.wander[k] += (this.wanderTarget[k] - this.wander[k]) * approach;
    }

    const centre = playable(
      Math.max(1, readLive(this.liveFrequency) * (1 + variation * 0.25 * this.wander[1])),
      sampleRate,
    );
    const roughness = sane(readLive(this.liveRoughness), 0, 1);
    const intensity =
      sane(readLive(this.liveIntensity), 0, 1) *
      Math.max(0, 1 + variation * 0.6 * this.wander[0]);

    // Scale so that full intensity has the same RMS whatever the frequency
    // and roughness.
    const { b0, a1, a2, expected } = bandPass(centre, roughness, sampleRate);
    const gain = (TEXTURE_LEVEL / expected) * intensity;
    let g = this.lastGain ?? gain;
    const gStep = (gain - g) / frames;

    let { x1, x2, y1, y2 } = this;
    for (let i = 0; i < frames; i++) {
      const x0 = this.random() * 2 - 1;
      const y0 = b0 * x0 - b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = y0;
      g += gStep;
      out[i] = y0 * g;
    }
    this.x1 = x1;
    this.x2 = x2;
    this.y1 = y1;
    this.y2 = y2;
    this.lastGain = gain;
    return true;
  }
}

/** Settings for {@link HapticPulse} */
export interface HapticPulseOptions {
  /** Pitch of the burst. Lower is a thud, higher is a tick */
  frequency: Live<Hertz>;
  /** How long one burst lasts */
  duration: Milliseconds;
  /** Strength, 0 to 1. Default 1 */
  intensity?: Live<Intensity>;
  /**
   * What the burst is made of. At 0, the default, it is a clean tone. Above
   * that it spreads into a band of noise around the frequency, as a texture
   * does: a crack, a crunch, a splash.
   */
  roughness?: Live<Intensity>;
  /**
   * How long the burst takes to reach full strength. Left out, it is as
   * quick as it can be without clicking. A long attack makes a swell.
   */
  attack?: Milliseconds;
  /** Wait this long before the first burst */
  delay?: Milliseconds;
  /**
   * Bursts per second, repeating until the voice is stopped. Leave it out
   * for a single burst. The repeat follows the rate like a turning wheel:
   * change it at any time and the next burst lands where the wheel would
   * have come round. A rate of 0 parks it.
   */
  rate?: Live<Hertz>;
  /**
   * How uneven the repeats are, 0 to 1. At 0 they are a metronome. At 1
   * they are rain: bursts arrive at random, at the same rate on average,
   * and vary in strength. Default 0
   */
  variation?: Intensity;
}

interface Burst {
  /** Frames already played. Negative while the burst waits for its start. */
  age: number;
  frames: number;
  /** Frames it takes to reach full strength */
  attack: number;
  frequency: Hertz;
  intensity: number;
  /** Filter and state for a burst made of noise. A clean tone has none. */
  noise?: BandPass & { gain: number; x1: number; x2: number; y1: number; y2: number };
}

/** The most bursts one pulse voice will ring at once */
const MAX_BURSTS = 8;
/**
 * RMS of a burst made of noise, whatever its roughness, so that roughness
 * changes what a burst is made of and not how strong it is. This is hotter
 * than a texture: a burst is over quickly, and the mixer's soft limit takes
 * care of the few peaks that pass full scale.
 */
const BURST_NOISE_LEVEL = 0.5;

/** A short burst: a thud, a click, a crack. With a rate, it repeats. */
export class HapticPulse extends HapticVoice {
  private liveFrequency: Live<Hertz>;
  private liveIntensity: Live<Intensity>;
  private liveRoughness: Live<Intensity>;
  private liveRate?: Live<Hertz>;
  /** How long one burst lasts */
  public duration: Milliseconds;
  /** How long a burst takes to reach full strength, or undefined for as quick as it can be */
  public attack?: Milliseconds;
  /** How uneven the repeats are, 0 to 1 */
  public variation: Intensity;

  private readonly random: () => number;
  private readonly bursts: Burst[] = [];
  private readonly delay: Milliseconds;
  /** Frames of the delay still to wait. Unknown until the sample rate is. */
  private hold?: number;
  /** Position of the wheel. A burst fires each time it reaches 1. */
  private wheel = 1;
  private fired = false;

  /** @internal Use `haptics.pulse()` */
  constructor(options: HapticPulseOptions, gains: GripGains, seed = freshSeed()) {
    super(gains, 0);
    this.liveFrequency = options.frequency;
    this.liveIntensity = options.intensity ?? 1;
    this.liveRoughness = options.roughness ?? 0;
    this.liveRate = options.rate;
    this.duration = options.duration;
    this.attack = options.attack;
    this.delay = options.delay ?? 0;
    this.variation = options.variation ?? 0;
    this.random = randomSource(seed);
  }

  /** Pitch of the burst */
  public get frequency(): Hertz {
    return readLive(this.liveFrequency);
  }
  public set frequency(value: Live<Hertz>) {
    this.liveFrequency = value;
  }

  /** Strength, 0 to 1 */
  public get intensity(): Intensity {
    return readLive(this.liveIntensity);
  }
  public set intensity(value: Live<Intensity>) {
    this.liveIntensity = value;
  }

  /** What the burst is made of: 0 is a clean tone, 1 is broad noise */
  public get roughness(): Intensity {
    return readLive(this.liveRoughness);
  }
  public set roughness(value: Live<Intensity>) {
    this.liveRoughness = value;
  }

  protected get selfEnding(): boolean {
    return this.liveRate === undefined;
  }

  /** Bursts per second, or undefined for a pulse that plays once */
  public get rate(): Hertz | undefined {
    return this.liveRate === undefined ? undefined : readLive(this.liveRate);
  }
  public set rate(value: Live<Hertz> | undefined) {
    this.liveRate = value;
  }

  /** Start a burst `offset` frames into the block being rendered */
  private fire(offset: number, sampleRate: Hertz): void {
    const variation = sane(this.variation, 0, 1);
    const frames = Math.max(2, Math.round((sane(this.duration, 1, 10000) / 1000) * sampleRate));
    const quickest = Math.max(1, Math.min(frames * 0.1, 0.002 * sampleRate));
    const attack =
      this.attack === undefined
        ? quickest
        : clamp((sane(this.attack, 0, 10000) / 1000) * sampleRate, 1, frames * 0.9);
    const frequency = playable(readLive(this.liveFrequency), sampleRate);
    const roughness = sane(readLive(this.liveRoughness), 0, 1);

    const burst: Burst = {
      age: -offset,
      frames,
      attack,
      frequency,
      intensity:
        sane(readLive(this.liveIntensity), 0, 1) * (1 - variation * 0.75 * this.random()),
    };
    if (roughness > 0) {
      const filter = bandPass(frequency, roughness, sampleRate);
      const noise = { ...filter, gain: BURST_NOISE_LEVEL / filter.expected, x1: 0, x2: 0, y1: 0, y2: 0 };
      // A narrow filter takes a while to fill. Run it in before the burst
      // starts, so that a short one is as strong as a long one.
      const settle = Math.min(0.15 * sampleRate, (8 * sampleRate) / Math.max(1, frequency));
      for (let i = 0; i < settle; i++) this.noiseSample(noise);
      burst.noise = noise;
    }
    if (this.bursts.length >= MAX_BURSTS) this.bursts.shift();
    this.bursts.push(burst);

    // How far the wheel has to turn before the next burst. A metronome
    // turns it exactly once. Rain waits a random time with the same mean.
    const random = Math.min(6, -Math.log(1 - this.random()));
    this.wheel -= 1 - variation + variation * random;
  }

  private noiseSample(noise: NonNullable<Burst["noise"]>): number {
    const x0 = this.random() * 2 - 1;
    const y0 = noise.b0 * x0 - noise.b0 * noise.x2 - noise.a1 * noise.y1 - noise.a2 * noise.y2;
    noise.x2 = noise.x1;
    noise.x1 = x0;
    noise.y2 = noise.y1;
    noise.y1 = y0;
    return y0 * noise.gain;
  }

  protected fill(out: Float32Array, sampleRate: Hertz): boolean {
    const frames = out.length;
    out.fill(0);

    // Sit out the delay, which may end part way through this block.
    this.hold ??= Math.round((sane(this.delay, 0, 60000) / 1000) * sampleRate);
    const begin = Math.min(frames, this.hold);
    this.hold -= begin;

    if (begin < frames) {
      if (this.liveRate === undefined) {
        if (!this.fired) {
          this.fired = true;
          this.fire(begin, sampleRate);
        }
      } else {
        const rate = sane(readLive(this.liveRate), 0, sampleRate / 4);
        const step = rate / sampleRate;
        if (step > 0) {
          for (let i = begin; i < frames; i++) {
            if (this.wheel >= 1) this.fire(i, sampleRate);
            this.wheel += step;
          }
        }
      }
    }

    for (let b = this.bursts.length - 1; b >= 0; b--) {
      const burst = this.bursts[b];
      const { attack, noise } = burst;
      // A smooth rise, then a decay that reaches a hundredth by the end.
      const decay = Math.max(1, (burst.frames - attack) / 4.6);
      const turn = (2 * Math.PI * burst.frequency) / sampleRate;
      const start = Math.max(0, -burst.age);
      const end = Math.min(frames, burst.frames - burst.age);
      for (let i = start; i < end; i++) {
        const n = burst.age + i;
        const envelope =
          n < attack ? 0.5 - 0.5 * Math.cos((Math.PI * n) / attack) : Math.exp(-(n - attack) / decay);
        const body = noise ? this.noiseSample(noise) : Math.sin(turn * n);
        out[i] += body * envelope * burst.intensity;
      }
      burst.age += frames;
      if (burst.age >= burst.frames) this.bursts.splice(b, 1);
    }

    // A single pulse is over once its burst has rung out.
    return this.liveRate !== undefined || this.bursts.length > 0 || !this.fired;
  }
}

/** Frequency of the rumble that plays through the haptics path */
export const RUMBLE_FREQUENCY: Hertz = 60;
/** How hard full rumble drives a grip, leaving room for other voices on top */
export const RUMBLE_LEVEL = 0.8;
/** How quickly rumble builds, and how quickly it dies away */
const RUMBLE_ATTACK: Milliseconds = 30;
const RUMBLE_RELEASE: Milliseconds = 150;

/**
 * Rumble, played through the haptics path. The same tone at the same
 * strength on whichever grip it belongs to, so that rumble on both sides
 * sits in the middle of the controller. It builds and dies away over a
 * moment, the way a motor does.
 *
 * @internal Driven by `controller.rumble()`
 */
export class HapticRumble extends HapticVoice {
  private phase = 0;
  /** Where the rumble has got to on its way to the strength asked for */
  private strength = 0;

  constructor(
    private readonly amount: () => Intensity,
    gains: GripGains,
  ) {
    super(gains, 0);
  }

  protected fill(out: Float32Array, sampleRate: Hertz): boolean {
    const frames = out.length;
    const target = sane(this.amount(), 0, 1) * RUMBLE_LEVEL;
    if (target === 0 && this.strength < 1e-4) {
      this.strength = 0;
      this.phase = 0;
      out.fill(0);
      return true;
    }
    const rise = 1 - Math.exp(-1 / ((RUMBLE_ATTACK / 1000) * sampleRate));
    const fall = 1 - Math.exp(-1 / ((RUMBLE_RELEASE / 1000) * sampleRate));
    const turn = (2 * Math.PI * RUMBLE_FREQUENCY) / sampleRate;
    let { strength, phase } = this;
    for (let i = 0; i < frames; i++) {
      strength += (target - strength) * (target > strength ? rise : fall);
      phase += turn;
      out[i] = Math.sin(phase) * strength;
    }
    this.strength = strength;
    this.phase = phase % (2 * Math.PI);
    return true;
  }
}
