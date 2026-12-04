import { HapticSynth } from "./synth";
import {
  BOTH_GRIPS,
  GripGains,
  HapticPulse,
  HapticRumble,
  HapticTexture,
  HapticTone,
  HapticVoice,
  LEFT_GRIP,
  RIGHT_GRIP,
  RUMBLE_FREQUENCY,
  RUMBLE_LEVEL,
} from "./voice";

/** The rate the Bluetooth transport asks for, in blocks of one report */
const RATE = 3000;
const BLOCK = 64;

interface RenderOptions {
  sampleRate?: number;
  block?: number;
  /** Called before each block with the time rendered so far, in seconds */
  between?: (seconds: number) => void;
}

/** Render a voice by itself for a while and return what each grip got */
function play(
  voice: HapticVoice,
  seconds: number,
  { sampleRate = RATE, block = BLOCK, between = () => {} }: RenderOptions = {},
): { left: Float32Array; right: Float32Array } {
  const synth = new HapticSynth();
  synth.flowing = true;
  synth.add(voice);
  return render(synth, seconds, { sampleRate, block, between });
}

function render(
  synth: HapticSynth,
  seconds: number,
  { sampleRate = RATE, block = BLOCK, between = () => {} }: RenderOptions = {},
): { left: Float32Array; right: Float32Array } {
  const blocks = Math.round((seconds * sampleRate) / block);
  const left = new Float32Array(blocks * block);
  const right = new Float32Array(blocks * block);
  const l = new Float32Array(block);
  const r = new Float32Array(block);
  for (let b = 0; b < blocks; b++) {
    between((b * block) / sampleRate);
    synth.render(l, r, sampleRate);
    left.set(l, b * block);
    right.set(r, b * block);
  }
  return { left, right };
}

// Ranges are often worked out from seconds, so they are rounded to whole samples here.
const rms = (x: ArrayLike<number>, from = 0, to = x.length): number => {
  const a = Math.round(from);
  const b = Math.min(x.length, Math.round(to));
  let sum = 0;
  for (let i = a; i < b; i++) sum += x[i] * x[i];
  return Math.sqrt(sum / Math.max(1, b - a));
};
const peak = (x: ArrayLike<number>, from = 0, to = x.length): number => {
  const b = Math.min(x.length, Math.round(to));
  let max = 0;
  for (let i = Math.round(from); i < b; i++) max = Math.max(max, Math.abs(x[i]));
  return max;
};
/** Frequency of a steady tone, from the spacing of its upward zero crossings */
const pitch = (x: ArrayLike<number>, sampleRate: number, from = 0, to = x.length): number => {
  const crossings: number[] = [];
  for (let i = Math.floor(from) + 1; i < to; i++) if (x[i - 1] < 0 && x[i] >= 0) crossings.push(i);
  if (crossings.length < 2) return 0;
  return ((crossings.length - 1) * sampleRate) / (crossings[crossings.length - 1] - crossings[0]);
};
/** Power of one frequency in a signal */
const power = (x: ArrayLike<number>, frequency: number, sampleRate: number): number => {
  let re = 0;
  let im = 0;
  for (let i = 0; i < x.length; i++) {
    const angle = (2 * Math.PI * frequency * i) / sampleRate;
    re += x[i] * Math.cos(angle);
    im += x[i] * Math.sin(angle);
  }
  return (re * re + im * im) / (x.length * x.length);
};
/** Sample indexes where a burst begins: the signal wakes after a stretch of silence */
const onsets = (x: ArrayLike<number>, quiet = 30): number[] => {
  const found: number[] = [];
  let silent = quiet;
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) > 0.02) {
      if (silent >= quiet) found.push(i);
      silent = 0;
    } else {
      silent++;
    }
  }
  return found;
};

describe("HapticTone", () => {
  it("plays the frequency and strength it is given", () => {
    const { left, right } = play(new HapticTone({ frequency: 100, intensity: 0.5 }, BOTH_GRIPS), 1);
    const from = RATE / 2;
    expect(pitch(left, RATE, from)).toBeCloseTo(100, 0);
    expect(peak(left, from)).toBeCloseTo(0.5, 2);
    expect(Array.from(right)).toEqual(Array.from(left));
  });

  it("defaults to full strength", () => {
    const { left } = play(new HapticTone({ frequency: 60 }, BOTH_GRIPS), 0.5);
    expect(peak(left, RATE / 4)).toBeGreaterThan(0.9);
  });

  it("plays on one grip when asked to", () => {
    const onLeft = play(new HapticTone({ frequency: 60 }, LEFT_GRIP), 0.3);
    expect(peak(onLeft.left)).toBeGreaterThan(0.9);
    expect(peak(onLeft.right)).toBe(0);

    const onRight = play(new HapticTone({ frequency: 60 }, RIGHT_GRIP), 0.3);
    expect(peak(onRight.left)).toBe(0);
    expect(peak(onRight.right)).toBeGreaterThan(0.9);
  });

  it("follows a value that is set while it plays", () => {
    const tone = new HapticTone({ frequency: 60, intensity: 0.2 }, BOTH_GRIPS);
    const { left } = play(tone, 1, {
      between: (seconds) => {
        if (seconds >= 0.5) {
          tone.intensity = 0.8;
          tone.frequency = 120;
        }
      },
    });
    expect(peak(left, RATE * 0.25, RATE * 0.45)).toBeCloseTo(0.2, 2);
    expect(peak(left, RATE * 0.75)).toBeCloseTo(0.8, 2);
    expect(pitch(left, RATE, RATE * 0.75)).toBeCloseTo(120, 0);
    expect(tone.intensity).toBe(0.8);
  });

  it("reads a function once per block and glides between readings", () => {
    let calls = 0;
    let level = 0;
    const tone = new HapticTone(
      {
        frequency: 60,
        intensity: () => {
          calls++;
          return level;
        },
      },
      BOTH_GRIPS,
    );
    const { left } = play(tone, 1, {
      between: (seconds) => {
        level = seconds;
      },
    });

    // one reading for each block rendered
    expect(calls).toBe(Math.round(RATE / BLOCK));
    // the strength climbs with the value, without a step between blocks
    expect(peak(left, RATE * 0.2, RATE * 0.3)).toBeLessThan(peak(left, RATE * 0.7, RATE * 0.8));
    let jump = 0;
    for (let i = 1; i < left.length; i++) jump = Math.max(jump, Math.abs(left[i] - left[i - 1]));
    expect(jump).toBeLessThan(0.15);
  });

  it("keeps a frequency it cannot represent out of the samples", () => {
    const { left } = play(new HapticTone({ frequency: 5000 }, BOTH_GRIPS), 0.2);
    expect(pitch(left, RATE, RATE * 0.1)).toBeLessThanOrEqual(RATE / 2);
    expect(left.every((v) => Number.isFinite(v))).toBe(true);
  });

  it("stays silent and finite for values that are not numbers", () => {
    const { left } = play(new HapticTone({ frequency: NaN, intensity: NaN }, BOTH_GRIPS), 0.2);
    expect(peak(left)).toBe(0);
  });
});

describe("HapticTexture", () => {
  const settings: Array<[number, number, number]> = [
    // frequency, roughness, sample rate
    [60, 0.2, RATE],
    [90, 0.5, RATE],
    [200, 0.9, RATE],
    [60, 0.5, 48000],
    [300, 0.2, 48000],
  ];

  it.each(settings)(
    "is as strong at %d Hz with roughness %d at %d samples a second",
    (frequency, roughness, sampleRate) => {
      const texture = new HapticTexture({ frequency, roughness }, BOTH_GRIPS, 1);
      const { left } = play(texture, 4, { sampleRate, block: sampleRate / 50 });
      const level = rms(left, sampleRate);
      expect(level).toBeGreaterThan(0.3 * 0.7);
      expect(level).toBeLessThan(0.3 * 1.3);
    },
  );

  it("scales with intensity", () => {
    const full = play(new HapticTexture({ frequency: 90 }, BOTH_GRIPS, 1), 2);
    const half = play(new HapticTexture({ frequency: 90, intensity: 0.5 }, BOTH_GRIPS, 1), 2);
    expect(rms(half.left, RATE) / rms(full.left, RATE)).toBeCloseTo(0.5, 1);
  });

  it("gathers around its frequency, more tightly when it is less rough", () => {
    const concentration = (roughness: number) => {
      const { left } = play(new HapticTexture({ frequency: 100, roughness }, BOTH_GRIPS, 1), 4);
      return power(left, 100, RATE) / power(left, 300, RATE);
    };
    expect(concentration(0.1)).toBeGreaterThan(20);
    expect(concentration(0.1)).toBeGreaterThan(concentration(0.9) * 3);
  });

  it("renders the same way twice from the same seed, and differently from another", () => {
    const a = play(new HapticTexture({ frequency: 90 }, BOTH_GRIPS, 7), 0.2);
    const b = play(new HapticTexture({ frequency: 90 }, BOTH_GRIPS, 7), 0.2);
    const c = play(new HapticTexture({ frequency: 90 }, BOTH_GRIPS, 8), 0.2);
    expect(Array.from(a.left)).toEqual(Array.from(b.left));
    expect(Array.from(a.left)).not.toEqual(Array.from(c.left));
  });

  it("follows values that are set while it plays", () => {
    const texture = new HapticTexture({ frequency: 60, roughness: 0.2 }, BOTH_GRIPS, 4);
    const { left } = play(texture, 4, {
      between: (seconds) => {
        if (seconds < 2) return;
        texture.frequency = 150;
        texture.roughness = () => 0.2;
        texture.intensity = () => 0.5;
      },
    });
    expect(texture.frequency).toBe(150);
    expect(texture.roughness).toBe(0.2);
    expect(texture.intensity).toBe(0.5);
    // Noise is ragged at any one frequency, so look at a few around the centre.
    const around = (x: Float32Array, centre: number) =>
      [-4, -2, 0, 2, 4].reduce((sum, offset) => sum + power(x, centre + offset, RATE), 0);
    const early = left.subarray(0, 2 * RATE);
    const late = left.subarray(2.2 * RATE);
    expect(around(early, 60)).toBeGreaterThan(around(early, 150) * 10);
    expect(around(late, 150)).toBeGreaterThan(around(late, 60) * 10);
    expect(rms(late) / rms(early)).toBeGreaterThan(0.4);
    expect(rms(late) / rms(early)).toBeLessThan(0.6);
  });

  it("wanders in strength only when given variation", () => {
    const spread = (variation: number) => {
      const { left } = play(new HapticTexture({ frequency: 90, roughness: 0.8, variation }, BOTH_GRIPS, 3), 12);
      const levels: number[] = [];
      for (let from = 0; from + RATE <= left.length; from += RATE) levels.push(rms(left, from, from + RATE));
      const mean = levels.reduce((a, b) => a + b, 0) / levels.length;
      return Math.sqrt(levels.reduce((a, b) => a + (b - mean) ** 2, 0) / levels.length) / mean;
    };
    expect(spread(1)).toBeGreaterThan(spread(0) * 2);
  });
});

describe("HapticPulse", () => {
  it("plays one burst and then is over", async () => {
    const pulse = new HapticPulse({ frequency: 60, duration: 100, intensity: 0.8 }, BOTH_GRIPS);
    expect(pulse.playing).toBe(true);
    const { left } = play(pulse, 0.5);

    expect(peak(left)).toBeGreaterThan(0.6);
    expect(peak(left)).toBeLessThanOrEqual(0.8);
    // nothing after the burst has rung for its duration
    expect(peak(left, RATE * 0.1)).toBe(0);
    // most of it is at the start: it decays
    expect(rms(left, 0, RATE * 0.03)).toBeGreaterThan(rms(left, RATE * 0.06, RATE * 0.1) * 4);
    expect(pulse.playing).toBe(false);
    await expect(pulse.done).resolves.toBeUndefined();
  });

  it("repeats at a steady rate, starting at once", () => {
    const pulse = new HapticPulse({ frequency: 100, duration: 40, rate: 4 }, BOTH_GRIPS);
    const { left } = play(pulse, 2);
    const starts = onsets(left).filter((i) => i < 2 * RATE);

    expect(starts).toHaveLength(8);
    // at once: only the burst's own short rise comes first
    expect(starts[0]).toBeLessThanOrEqual(3);
    for (let i = 1; i < starts.length; i++) {
      expect(starts[i] - starts[i - 1]).toBeCloseTo(RATE / 4, -1);
    }
    expect(pulse.playing).toBe(true);
  });

  it("follows a changing rate like a wheel", () => {
    // The rate climbs from 2 to 6 turns a second over three seconds, so the
    // wheel turns 12 times, and each burst lands where a turn completes.
    let seconds = 0;
    const pulse = new HapticPulse(
      { frequency: 100, duration: 30, rate: () => 2 + (4 * seconds) / 3 },
      BOTH_GRIPS,
    );
    const { left } = play(pulse, 3, {
      between: (now) => {
        seconds = now;
      },
    });
    const starts = onsets(left)
      .map((i) => i / RATE)
      .filter((t) => t < 2.99);

    expect(starts).toHaveLength(12);
    // turns completed by time t: 2t + (2/3)t^2. The n-th burst is at the time that equals n.
    starts.forEach((t, n) => {
      const expected = (-2 + Math.sqrt(4 + (8 / 3) * n)) / (4 / 3);
      expect(Math.abs(t - expected)).toBeLessThan(0.03);
    });
  });

  it("picks up a new rate part way through a turn", () => {
    const pulse = new HapticPulse({ frequency: 100, duration: 30, rate: 1 }, BOTH_GRIPS);
    const { left } = play(pulse, 1, {
      between: (seconds) => {
        // half a turn in, the wheel speeds up fivefold: the other half takes a tenth of a second
        if (seconds >= 0.5) pulse.rate = 5;
      },
    });
    const starts = onsets(left).map((i) => i / RATE);
    expect(starts[1]).toBeGreaterThan(0.58);
    expect(starts[1]).toBeLessThan(0.63);
  });

  it("parks at a rate of zero and carries on from where it was", () => {
    const pulse = new HapticPulse({ frequency: 100, duration: 30, rate: 2 }, BOTH_GRIPS);
    const { left } = play(pulse, 3, {
      between: (seconds) => {
        pulse.rate = seconds >= 0.75 && seconds < 2 ? 0 : 2;
      },
    });
    const starts = onsets(left).map((i) => i / RATE);
    // at 0 and 0.5 s; parked a quarter turn short of the next from 0.75 to 2 s; then 2.25 and 2.75 s
    expect(starts.map((t) => Math.round(t * 4) / 4)).toEqual([0, 0.5, 2.25, 2.75]);
    expect(pulse.playing).toBe(true);
  });

  it("is uneven in strength and timing only when given variation", () => {
    const measure = (variation: number) => {
      const { left } = play(new HapticPulse({ frequency: 100, duration: 30, rate: 5, variation }, BOTH_GRIPS, 5), 6);
      const starts = onsets(left);
      const gaps = starts.slice(1).map((s, i) => s - starts[i]);
      const peaks = starts.map((s) => peak(left, s, s + 60));
      return { gapSpread: Math.max(...gaps) - Math.min(...gaps), peakSpread: Math.max(...peaks) - Math.min(...peaks) };
    };
    const even = measure(0);
    const uneven = measure(1);
    expect(even.gapSpread).toBeLessThanOrEqual(1);
    expect(even.peakSpread).toBeLessThan(0.01);
    expect(uneven.gapSpread).toBeGreaterThan(20);
    expect(uneven.peakSpread).toBeGreaterThan(0.1);
  });
});

describe("HapticPulse made of noise", () => {
  const crack = (roughness: number, duration = 200, seed = 11) =>
    new HapticPulse({ frequency: 100, duration, roughness }, BOTH_GRIPS, seed);

  it("spreads around its frequency instead of sitting on it", () => {
    const spread = (roughness: number) => {
      const { left } = play(crack(roughness, 600), 0.7);
      return power(left, 100, RATE) / (power(left, 60, RATE) + power(left, 160, RATE));
    };
    // a clean tone is all at 100 Hz; a rough burst puts real energy either side
    expect(spread(0)).toBeGreaterThan(spread(1) * 20);
  });

  it("is over when its duration is up, like any burst", () => {
    const pulse = crack(1, 100);
    const { left } = play(pulse, 0.4);
    expect(peak(left, 0, RATE * 0.1)).toBeGreaterThan(0.2);
    expect(peak(left, RATE * 0.1 + 2)).toBe(0);
    expect(pulse.playing).toBe(false);
  });

  it("is at full strength from the start", () => {
    // A narrow filter takes about 20 ms to fill at these settings. Without a
    // run-in, the start of every burst would be much weaker than the rest,
    // and a short burst would be nearly lost. This one is long enough that
    // its envelope has only fallen by a fifth between the two windows.
    let early = 0;
    let late = 0;
    for (let seed = 1; seed <= 16; seed++) {
      const { left } = play(crack(0.2, 2000, seed), 0.2);
      early += rms(left, 0.005 * RATE, 0.025 * RATE);
      late += rms(left, 0.1 * RATE, 0.12 * RATE);
    }
    expect(early / late).toBeGreaterThan(0.85);
  });

  it("is as strong at one roughness as at another", () => {
    // Roughness is what a burst is made of. It should not also be a volume knob.
    const strength = (roughness: number) => {
      let total = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const { left } = play(crack(roughness, 2000, seed), 0.3);
        total += rms(left, 30, 0.1 * RATE) ** 2;
      }
      return Math.sqrt(total / 40);
    };
    // 0.5, less what a burst this long has decayed in its first tenth of a
    // second, and less the little that the mixer's soft limit takes off
    for (const roughness of [0.1, 0.5, 1]) {
      expect(strength(roughness)).toBeGreaterThan(0.38);
      expect(strength(roughness)).toBeLessThan(0.47);
    }
  });

  it("repeats and varies like any other pulse", () => {
    const { left } = play(
      new HapticPulse({ frequency: 120, duration: 40, roughness: 1, rate: 5 }, BOTH_GRIPS, 2),
      2,
    );
    expect(onsets(left, 150).filter((i) => i < 2 * RATE)).toHaveLength(10);
  });

  it("can be changed while it repeats", () => {
    const pulse = new HapticPulse({ frequency: 100, duration: 100, rate: 4 }, BOTH_GRIPS, 3);
    expect(pulse.roughness).toBe(0);
    const { left } = play(pulse, 2, {
      between: (seconds) => {
        if (seconds < 1) return;
        pulse.frequency = () => 200;
        pulse.intensity = 0.5;
        pulse.roughness = () => 0.8;
      },
    });
    expect(pulse.frequency).toBe(200);
    expect(pulse.intensity).toBe(0.5);
    expect(pulse.roughness).toBe(0.8);
    // The first second is clean bursts at full strength. The bursts after
    // it are rough and half as strong.
    const early = left.subarray(0, RATE);
    const late = left.subarray(RATE);
    expect(peak(early)).toBeGreaterThan(0.9);
    expect(rms(late)).toBeLessThan(rms(early) * 0.6);
    expect(rms(late)).toBeGreaterThan(rms(early) * 0.2);
  });
});

describe("HapticPulse attack and delay", () => {
  it("swells over its attack and then dies away", () => {
    const { left } = play(new HapticPulse({ frequency: 100, duration: 600, attack: 200 }, BOTH_GRIPS), 0.7);
    const at = (seconds: number) => peak(left, (seconds - 0.02) * RATE, (seconds + 0.02) * RATE);
    expect(at(0.05)).toBeLessThan(0.3);
    expect(at(0.2)).toBeGreaterThan(0.9);
    expect(at(0.1)).toBeGreaterThan(at(0.05));
    expect(at(0.4)).toBeLessThan(at(0.2));
    expect(peak(left, 0.6 * RATE + 2)).toBe(0);
  });

  it("is quick by default", () => {
    const { left } = play(new HapticPulse({ frequency: 100, duration: 200 }, BOTH_GRIPS), 0.3);
    expect(peak(left, 0, 0.01 * RATE)).toBeGreaterThan(0.8);
  });

  it("waits out its delay to the frame", () => {
    const { left } = play(new HapticPulse({ frequency: 100, duration: 60, delay: 250 }, BOTH_GRIPS), 0.5);
    const start = onsets(left)[0];
    expect(peak(left, 0, 0.25 * RATE)).toBe(0);
    expect(start).toBeGreaterThanOrEqual(0.25 * RATE);
    expect(start).toBeLessThanOrEqual(0.25 * RATE + 3);
  });

  it("keeps two repeating pulses in step, one delay apart", () => {
    // lub-dub: the same rate, the second voice 140 ms behind the first
    const synth = new HapticSynth();
    synth.flowing = true;
    synth.add(new HapticPulse({ frequency: 50, duration: 60, rate: 1.25 }, LEFT_GRIP));
    synth.add(new HapticPulse({ frequency: 70, duration: 50, rate: 1.25, delay: 140 }, RIGHT_GRIP));
    const { left, right } = render(synth, 4);
    // five beats in four seconds; a sixth would land right on the end
    const lub = onsets(left, 200).filter((i) => i < 3.9 * RATE);
    const dub = onsets(right, 200).filter((i) => i < 3.9 * RATE);

    expect(lub.length).toBe(5);
    expect(dub.length).toBe(5);
    lub.forEach((start, i) => {
      expect(dub[i] - start).toBeGreaterThanOrEqual(0.14 * RATE - 3);
      expect(dub[i] - start).toBeLessThanOrEqual(0.14 * RATE + 3);
    });
  });

  it("is still a single pulse while it waits", () => {
    // with nothing being sent, a delayed one-off has nothing to wait for either
    const synth = new HapticSynth();
    const pulse = new HapticPulse({ frequency: 100, duration: 60, delay: 500 }, BOTH_GRIPS);
    synth.add(pulse);
    expect(pulse.playing).toBe(false);
  });
});

describe("HapticPulse variation, from metronome to rain", () => {
  /** Gaps between bursts, in seconds, over a long run */
  const gaps = (variation: number, seed: number, rate = 8) => {
    const { left } = play(
      new HapticPulse({ frequency: 200, duration: 6, rate, variation }, BOTH_GRIPS, seed),
      60,
    );
    const starts = onsets(left, 4).map((i) => i / RATE);
    return starts.slice(1).map((t, i) => t - starts[i]);
  };
  const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
  const spread = (x: number[]) => {
    const m = mean(x);
    return Math.sqrt(mean(x.map((v) => (v - m) ** 2))) / m;
  };

  it("keeps the same rate on average however uneven it is", () => {
    // 8 a second for a minute. Bursts that land on top of each other read as one.
    expect(gaps(0, 1).length).toBeGreaterThanOrEqual(478);
    expect(gaps(0.5, 1).length).toBeGreaterThan(430);
    expect(gaps(1, 1).length).toBeGreaterThan(380);
    expect(gaps(1, 1).length).toBeLessThan(520);
  });

  it("is a metronome at 0 and as irregular as rain at 1", () => {
    expect(spread(gaps(0, 1))).toBeLessThan(0.01);
    expect(spread(gaps(0.2, 1))).toBeGreaterThan(0.1);
    expect(spread(gaps(0.2, 1))).toBeLessThan(0.35);
    // waiting times with no memory have a spread equal to their mean
    expect(spread(gaps(1, 1))).toBeGreaterThan(0.75);
    expect(spread(gaps(1, 1))).toBeLessThan(1.25);
  });

  it("gives two voices their own rain", () => {
    const a = gaps(1, 21);
    const b = gaps(1, 22);
    expect(a.slice(0, 20)).not.toEqual(b.slice(0, 20));
  });
});

describe("stopping a voice", () => {
  it("fades out over the time given and then is over", async () => {
    const tone = new HapticTone({ frequency: 100 }, BOTH_GRIPS);
    const { left } = play(tone, 1, {
      between: (seconds) => {
        if (seconds >= 0.5 && tone.playing) tone.stop({ fade: 200 });
      },
    });
    const stopAt = Math.ceil((0.5 * RATE) / BLOCK) * BLOCK;
    expect(peak(left, stopAt - 200, stopAt)).toBeGreaterThan(0.9);
    // about half way down in the middle of the fade
    const middle = peak(left, stopAt + 0.09 * RATE, stopAt + 0.11 * RATE);
    expect(middle).toBeGreaterThan(0.35);
    expect(middle).toBeLessThan(0.65);
    expect(peak(left, stopAt + 0.25 * RATE)).toBe(0);
    expect(tone.playing).toBe(false);
    await expect(tone.done).resolves.toBeUndefined();
  });

  it("does not click when stopped without a fade time", () => {
    const tone = new HapticTone({ frequency: 100 }, BOTH_GRIPS);
    const { left } = play(tone, 0.4, {
      between: (seconds) => {
        if (seconds >= 0.2 && tone.playing) tone.stop();
      },
    });
    let jump = 0;
    for (let i = 1; i < left.length; i++) jump = Math.max(jump, Math.abs(left[i] - left[i - 1]));
    // a full-strength 100 Hz tone moves 0.21 a sample at most; an abrupt stop would jump by up to 1
    expect(jump).toBeLessThan(0.25);
    expect(peak(left, RATE * 0.3)).toBe(0);
  });
});

describe("HapticRumble", () => {
  const rumble = (amount: () => number, gains: GripGains = BOTH_GRIPS) => new HapticRumble(amount, gains);

  it("is silent while no rumble is asked for", () => {
    const { left } = play(rumble(() => 0), 0.3);
    expect(peak(left)).toBe(0);
  });

  it("plays the same tone at the same strength on either grip", () => {
    const onLeft = play(rumble(() => 1, LEFT_GRIP), 1);
    const onRight = play(rumble(() => 1, RIGHT_GRIP), 1);
    expect(pitch(onLeft.left, RATE, RATE / 2)).toBeCloseTo(RUMBLE_FREQUENCY, 0);
    expect(peak(onLeft.left, RATE / 2)).toBeCloseTo(RUMBLE_LEVEL, 2);
    expect(Array.from(onRight.right)).toEqual(Array.from(onLeft.left));
    expect(peak(onLeft.right)).toBe(0);
    expect(peak(onRight.left)).toBe(0);
  });

  it("builds and dies away over a moment", () => {
    let amount = 1;
    const { left } = play(rumble(() => amount), 1, {
      between: (seconds) => {
        amount = seconds < 0.5 ? 1 : 0;
      },
    });
    // not there at once, most of the way within a tenth of a second
    expect(peak(left, 0, RATE * 0.01)).toBeLessThan(RUMBLE_LEVEL * 0.4);
    expect(peak(left, RATE * 0.1, RATE * 0.15)).toBeGreaterThan(RUMBLE_LEVEL * 0.9);
    // still ringing a tenth of a second after it stops, gone within a second
    const stopAt = Math.ceil((0.5 * RATE) / BLOCK) * BLOCK;
    expect(peak(left, stopAt + RATE * 0.08, stopAt + RATE * 0.12)).toBeGreaterThan(RUMBLE_LEVEL * 0.3);
    expect(peak(left, RATE * 0.95)).toBeLessThan(RUMBLE_LEVEL * 0.1);
  });

  it("scales with the amount asked for", () => {
    const { left } = play(rumble(() => 0.5), 1);
    expect(peak(left, RATE / 2)).toBeCloseTo(RUMBLE_LEVEL * 0.5, 2);
  });
});

describe("HapticSynth", () => {
  it("mixes voices", () => {
    const synth = new HapticSynth();
    synth.flowing = true;
    synth.add(new HapticTone({ frequency: 60, intensity: 0.3 }, LEFT_GRIP));
    synth.add(new HapticTone({ frequency: 200, intensity: 0.3 }, BOTH_GRIPS));
    expect(synth.size).toBe(2);
    const { left, right } = render(synth, 1);
    expect(power(left, 60, RATE)).toBeGreaterThan(0.01);
    expect(power(left, 200, RATE)).toBeGreaterThan(0.01);
    expect(power(right, 60, RATE)).toBeLessThan(1e-6);
    expect(power(right, 200, RATE)).toBeGreaterThan(0.01);
  });

  it("lets go of voices that are over", () => {
    const synth = new HapticSynth();
    synth.flowing = true;
    synth.add(new HapticPulse({ frequency: 60, duration: 50 }, BOTH_GRIPS));
    const tone = new HapticTone({ frequency: 60 }, BOTH_GRIPS);
    synth.add(tone);
    render(synth, 0.3);
    expect(synth.size).toBe(1);
    tone.stop();
    render(synth, 0.1);
    expect(synth.size).toBe(0);
  });

  it("keeps the mix within range when voices add up past it", () => {
    const synth = new HapticSynth();
    synth.flowing = true;
    for (let i = 0; i < 4; i++) synth.add(new HapticTone({ frequency: 60 }, BOTH_GRIPS));
    const { left } = render(synth, 0.5);
    expect(peak(left)).toBeLessThanOrEqual(1);
    expect(peak(left)).toBeGreaterThan(0.95);
  });

  it("leaves a single voice untouched below the knee", () => {
    // 75 Hz divides the sample rate by 40, so a sample falls on each crest
    const { left } = play(new HapticTone({ frequency: 75, intensity: 0.8 }, BOTH_GRIPS), 0.5);
    expect(peak(left, RATE / 4)).toBeCloseTo(0.8, 5);
  });

  it("drops a voice whose live value throws, reports it, and keeps the rest", () => {
    const synth = new HapticSynth();
    synth.flowing = true;
    const errors: Error[] = [];
    synth.onError = (error) => errors.push(error);
    const broken = new HapticTone(
      {
        frequency: 60,
        intensity: () => {
          throw new Error("no such car");
        },
      },
      BOTH_GRIPS,
    );
    synth.add(broken);
    synth.add(new HapticTone({ frequency: 200, intensity: 0.5 }, BOTH_GRIPS));

    const { left } = render(synth, 0.5);
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe("no such car");
    expect(synth.size).toBe(1);
    expect(broken.playing).toBe(false);
    expect(peak(left, RATE / 4)).toBeCloseTo(0.5, 2);
  });
});

describe("voices while nothing is being sent to the controller", () => {
  it("ends a single pulse at once, since there is nothing to play it on", async () => {
    const synth = new HapticSynth();
    const pulse = new HapticPulse({ frequency: 60, duration: 50 }, BOTH_GRIPS);
    synth.add(pulse);

    expect(pulse.playing).toBe(false);
    expect(synth.size).toBe(0);
    await expect(pulse.done).resolves.toBeUndefined();

    // and it does not go off later, when samples start to flow
    synth.flowing = true;
    const { left } = render(synth, 0.2);
    expect(peak(left)).toBe(0);
  });

  it("keeps continuous voices, which sound once samples flow", () => {
    const synth = new HapticSynth();
    const tone = new HapticTone({ frequency: 60, intensity: 0.5 }, BOTH_GRIPS);
    const flat = new HapticPulse({ frequency: 60, duration: 50, rate: 4 }, BOTH_GRIPS);
    synth.add(tone);
    synth.add(flat);
    expect(tone.playing).toBe(true);
    expect(flat.playing).toBe(true);
    expect(synth.size).toBe(2);

    synth.flowing = true;
    const { left } = render(synth, 0.3);
    expect(peak(left)).toBeGreaterThan(0.4);
  });

  it("stops a voice at once, with no fade to wait for", async () => {
    const synth = new HapticSynth();
    const tone = new HapticTone({ frequency: 60 }, BOTH_GRIPS);
    synth.add(tone);

    tone.stop({ fade: 500 });
    expect(tone.playing).toBe(false);
    expect(synth.size).toBe(0);
    await expect(tone.done).resolves.toBeUndefined();
  });

  it("ends voices that were fading out, and single pulses, when the flow stops", () => {
    const synth = new HapticSynth();
    synth.flowing = true;
    const fading = new HapticTone({ frequency: 60 }, BOTH_GRIPS);
    const staying = new HapticTone({ frequency: 90 }, BOTH_GRIPS);
    const pulse = new HapticPulse({ frequency: 60, duration: 500 }, BOTH_GRIPS);
    synth.add(fading);
    synth.add(staying);
    synth.add(pulse);
    render(synth, 0.1);
    fading.stop({ fade: 1000 });
    render(synth, 0.1);
    expect(fading.playing).toBe(true);

    synth.flowing = false;
    expect(fading.playing).toBe(false);
    expect(pulse.playing).toBe(false);
    expect(staying.playing).toBe(true);
    expect(synth.size).toBe(1);
  });
});
