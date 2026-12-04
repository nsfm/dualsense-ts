import { Dualsense } from "../dualsense";
import { CommandScopeA, DefaultDualsenseHIDState, DualsenseHID, HIDProvider } from "../hid";
import { GripHaptics, HapticsStatus } from "./haptics";
import { RUMBLE_FREQUENCY, RUMBLE_LEVEL } from "./voice";

const RUMBLE_FLAGS = CommandScopeA.HapticRumble | CommandScopeA.PrimaryRumble;

class FakeProvider extends HIDProvider {
  device = undefined;
  wireless: boolean | undefined = true;
  buffer = undefined;
  isConnected = true;
  /** Reject haptic reports while this is true */
  hapticsFail = false;
  /** State reports (0x31 over Bluetooth, 0x02 over USB) */
  readonly state: Uint8Array[] = [];
  /** Haptic reports (0x32) */
  readonly haptic: Uint8Array[] = [];

  get connected(): boolean {
    return this.isConnected;
  }
  connect() {}
  disconnect() {}
  process() {
    return { ...DefaultDualsenseHIDState };
  }
  write(data: Uint8Array) {
    if (data[0] === 0x32) {
      if (this.hapticsFail) return Promise.reject(new Error("haptic write failed"));
      this.haptic.push(data);
    } else {
      this.state.push(data);
    }
    return Promise.resolve();
  }
  readFeatureReport() {
    return Promise.resolve(new Uint8Array(0));
  }
  async sendFeatureReport() {}

  /** Rumble flags of a state report, whichever transport it was built for */
  rumbleFlags(report: Uint8Array): number {
    return report[report[0] === 0x31 ? 2 : 1] & RUMBLE_FLAGS;
  }
  /** Left motor byte of a state report */
  leftMotor(report: Uint8Array): number {
    return report[report[0] === 0x31 ? 5 : 4];
  }
  /** Samples of the haptic reports sent since `from`, as numbers from -1 to 1 */
  samples(from = 0): { left: number[]; right: number[] } {
    const left: number[] = [];
    const right: number[] = [];
    for (const report of this.haptic.slice(from)) {
      const bytes = new Int8Array(report.buffer, 10, 128);
      for (let i = 0; i < 64; i++) {
        left.push(bytes[2 * i] / 127);
        right.push(bytes[2 * i + 1] / 127);
      }
    }
    return { left, right };
  }
}

const peak = (x: number[]): number => x.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
const pitch = (x: number[]): number => {
  const crossings: number[] = [];
  for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) crossings.push(i);
  return crossings.length < 2 ? 0 : ((crossings.length - 1) * 3000) / (crossings[crossings.length - 1] - crossings[0]);
};

describe("Haptics", () => {
  let provider: FakeProvider;
  let controller: Dualsense;
  let errors: Error[];

  /** Let time pass and return the reports of each kind sent meanwhile */
  async function run(ms = 300): Promise<{ state: Uint8Array[]; haptic: Uint8Array[] }> {
    const stateBefore = provider.state.length;
    const hapticBefore = provider.haptic.length;
    await jest.advanceTimersByTimeAsync(ms);
    return { state: provider.state.slice(stateBefore), haptic: provider.haptic.slice(hapticBefore) };
  }

  function create(setup: (provider: FakeProvider) => void = () => {}): void {
    provider = new FakeProvider();
    setup(provider);
    const hid = new DualsenseHID(provider);
    errors = [];
    hid.on("error", (error) => errors.push(error));
    controller = new Dualsense({ hid });
  }

  beforeEach(() => {
    jest.useFakeTimers();
    create();
  });

  afterEach(() => {
    controller.dispose();
    jest.useRealTimers();
  });

  describe("before enable()", () => {
    it("sends no haptic reports", async () => {
      controller.haptics.tone({ frequency: 60 });
      const { haptic } = await run(500);
      expect(haptic).toHaveLength(0);
      expect(controller.haptics.status).toBe(HapticsStatus.Disabled);
      expect(controller.haptics.enabled).toBe(false);
      expect(controller.haptics.active).toBe(false);
    });

    it("plays rumble through the firmware", async () => {
      await run();
      controller.rumble(1);
      const { state } = await run();
      expect(state.some((report) => provider.rumbleFlags(report) === RUMBLE_FLAGS)).toBe(true);
    });
  });

  describe("enable() over Bluetooth", () => {
    it("starts streaming and says so", async () => {
      await expect(controller.haptics.enable()).resolves.toBe(true);
      expect(controller.haptics.status).toBe(HapticsStatus.Active);
      expect(controller.haptics.enabled).toBe(true);
      expect(controller.haptics.active).toBe(true);

      const { haptic } = await run(1000);
      expect(haptic.length).toBeGreaterThanOrEqual(46);
      expect(haptic.length).toBeLessThanOrEqual(48);
    });

    it("streams silence while nothing is playing", async () => {
      await controller.haptics.enable();
      await run(300);
      const { left, right } = provider.samples();
      expect(peak(left)).toBe(0);
      expect(peak(right)).toBe(0);
    });

    it("plays a voice on both grips, or on the one it was started on", async () => {
      await controller.haptics.enable();
      await run(100);

      let from = provider.haptic.length;
      const both = controller.haptics.tone({ frequency: 100, intensity: 0.5 });
      await run(400);
      let heard = provider.samples(from);
      expect(peak(heard.left)).toBeCloseTo(0.5, 1);
      expect(peak(heard.right)).toBeCloseTo(0.5, 1);
      expect(pitch(heard.left.slice(300))).toBeCloseTo(100, 0);
      both.stop();
      await run(100);

      from = provider.haptic.length;
      controller.left.haptics.pulse({ frequency: 60, duration: 100 });
      await run(300);
      heard = provider.samples(from);
      expect(peak(heard.left)).toBeGreaterThan(0.5);
      expect(peak(heard.right)).toBe(0);

      from = provider.haptic.length;
      controller.right.haptics.texture({ frequency: 90 });
      await run(300);
      heard = provider.samples(from);
      expect(peak(heard.left)).toBe(0);
      expect(peak(heard.right)).toBeGreaterThan(0.2);
    });

    it("plays what was started before it, except single pulses", async () => {
      const road = controller.haptics.texture({ frequency: 90, intensity: 0.5 });
      const curb = controller.haptics.pulse({ frequency: 45, duration: 100 });
      // a single pulse has nothing to wait for
      expect(curb.playing).toBe(false);
      expect(road.playing).toBe(true);

      await controller.haptics.enable();
      await run(400);
      const { left } = provider.samples();
      expect(peak(left)).toBeGreaterThan(0.1);
    });

    it("reads live values while it streams", async () => {
      await controller.haptics.enable();
      const car = { speed: 0 };
      controller.haptics.tone({ frequency: 60, intensity: () => car.speed });
      await run(300);
      expect(peak(provider.samples().left)).toBe(0);

      const from = provider.haptic.length;
      car.speed = 0.6;
      await run(300);
      expect(peak(provider.samples(from).left.slice(300))).toBeCloseTo(0.6, 1);
    });
  });

  describe("rumble while haptics are active", () => {
    beforeEach(async () => {
      await controller.haptics.enable();
      await run(200);
    });

    it("plays through the haptics path, the same on both grips", async () => {
      const from = provider.haptic.length;
      controller.rumble(1);
      await run(600);
      const { left, right } = provider.samples(from);

      const settled = left.length - 600;
      expect(peak(left.slice(settled))).toBeCloseTo(RUMBLE_LEVEL, 1);
      expect(pitch(left.slice(settled))).toBeCloseTo(RUMBLE_FREQUENCY, 0);
      expect(right).toEqual(left);
    });

    it("plays one side when one side is asked for", async () => {
      const from = provider.haptic.length;
      controller.right.rumble(1);
      await run(500);
      const { left, right } = provider.samples(from);
      expect(peak(left)).toBe(0);
      expect(peak(right)).toBeGreaterThan(RUMBLE_LEVEL * 0.9);
    });

    it("never puts the controller in rumble mode, which would mute the stream", async () => {
      controller.rumble(1);
      const during = await run(600);
      controller.rumble(0);
      const after = await run(1500);
      for (const report of [...during.state, ...after.state]) {
        expect(provider.rumbleFlags(report)).toBe(0);
      }
    });

    it("mixes with other voices", async () => {
      const from = provider.haptic.length;
      controller.rumble(0.5);
      controller.haptics.tone({ frequency: 200, intensity: 0.3 });
      await run(600);
      const { left } = provider.samples(from);
      // more than either would reach alone
      expect(peak(left.slice(600))).toBeGreaterThan(RUMBLE_LEVEL * 0.5 + 0.1);
    });
  });

  describe("taking over from firmware rumble", () => {
    it("takes the controller out of rumble mode when the stream starts", async () => {
      await run();
      controller.rumble(1);
      const firmware = await run();
      expect(provider.rumbleFlags(firmware.state[firmware.state.length - 1])).toBe(RUMBLE_FLAGS);

      await controller.haptics.enable();
      const { state, haptic } = await run(400);
      // A rumble report queued just before the switch may still go out.
      // Then comes a report without the rumble flags, and none with them after it.
      const released = state.findIndex((report) => provider.rumbleFlags(report) === 0);
      expect(released).toBeGreaterThanOrEqual(0);
      expect(released).toBeLessThanOrEqual(1);
      for (const report of state.slice(released)) expect(provider.rumbleFlags(report)).toBe(0);
      // and the rumble carries on in the stream
      expect(peak(provider.samples(provider.haptic.length - haptic.length).left)).toBeGreaterThan(0.5);
    });
  });

  describe("when the stream cannot run", () => {
    it("falls back to firmware rumble on the next tick after the stream fails", async () => {
      await controller.haptics.enable();
      await run(200);
      controller.rumble(1);
      await run(300);

      provider.hapticsFail = true;
      const { state } = await run(600);

      expect(controller.haptics.status).toBe(HapticsStatus.Failed);
      expect(controller.haptics.active).toBe(false);
      expect(controller.haptics.enabled).toBe(true);
      expect(errors.map((error) => error.message)).toContain("haptic write failed");

      // the firmware has the rumble now: the mode switch, then rumble reports with the motors on
      const flagged = state.filter((report) => provider.rumbleFlags(report) !== 0);
      expect(flagged.length).toBeGreaterThan(5);
      expect(provider.rumbleFlags(flagged[0])).toBe(CommandScopeA.PrimaryRumble);
      expect(provider.leftMotor(flagged[flagged.length - 1])).toBe(255);
    });

    it("picks the stream back up when enable() is called again", async () => {
      await controller.haptics.enable();
      await run(200);
      provider.hapticsFail = true;
      await run(600);
      expect(controller.haptics.status).toBe(HapticsStatus.Failed);

      provider.hapticsFail = false;
      await expect(controller.haptics.enable()).resolves.toBe(true);
      const { haptic } = await run(300);
      expect(haptic.length).toBeGreaterThan(10);
    });

    it("goes back to firmware rumble when disabled", async () => {
      await controller.haptics.enable();
      await run(200);
      controller.rumble(1);
      await run(300);

      controller.haptics.disable();
      const { state, haptic } = await run(400);
      expect(controller.haptics.status).toBe(HapticsStatus.Disabled);
      expect(haptic).toHaveLength(0);
      expect(state.some((report) => provider.rumbleFlags(report) === RUMBLE_FLAGS)).toBe(true);
    });

    it("says so over USB, and leaves rumble to the firmware", async () => {
      create((usb) => {
        usb.wireless = false;
      });
      await expect(controller.haptics.enable()).resolves.toBe(false);
      expect(controller.haptics.status).toBe(HapticsStatus.Unsupported);

      await run();
      controller.rumble(1);
      const { state, haptic } = await run();
      expect(haptic).toHaveLength(0);
      expect(state.some((report) => provider.rumbleFlags(report) === RUMBLE_FLAGS)).toBe(true);
    });
  });

  describe("across connections", () => {
    it("waits for a controller, and starts when one connects", async () => {
      create((absent) => {
        absent.isConnected = false;
      });
      await expect(controller.haptics.enable()).resolves.toBe(false);
      expect(controller.haptics.status).toBe(HapticsStatus.Disconnected);

      provider.isConnected = true;
      provider.onConnect();
      expect(controller.haptics.status).toBe(HapticsStatus.Active);
      const { haptic } = await run(300);
      expect(haptic.length).toBeGreaterThan(10);
    });

    it("stops when the controller disconnects and resumes when it returns", async () => {
      await controller.haptics.enable();
      const road = controller.haptics.texture({ frequency: 90 });
      await run(200);

      provider.isConnected = false;
      provider.onDisconnect();
      expect(controller.haptics.status).toBe(HapticsStatus.Disconnected);
      expect((await run(300)).haptic).toHaveLength(0);
      // a continuous voice is still wanted
      expect(road.playing).toBe(true);

      provider.isConnected = true;
      provider.onConnect();
      expect(controller.haptics.status).toBe(HapticsStatus.Active);
      const from = provider.haptic.length;
      await run(300);
      expect(peak(provider.samples(from).left)).toBeGreaterThan(0.1);
    });

    it("moves to the firmware when the controller comes back on USB", async () => {
      await controller.haptics.enable();
      await run(200);
      provider.isConnected = false;
      provider.onDisconnect();

      provider.wireless = false;
      provider.isConnected = true;
      provider.onConnect();
      expect(controller.haptics.status).toBe(HapticsStatus.Unsupported);
      expect((await run(300)).haptic).toHaveLength(0);
    });

    it("gives a stream that failed another chance on reconnect", async () => {
      await controller.haptics.enable();
      await run(200);
      provider.hapticsFail = true;
      await run(600);
      expect(controller.haptics.status).toBe(HapticsStatus.Failed);

      provider.hapticsFail = false;
      provider.onDisconnect();
      provider.onConnect();
      expect(controller.haptics.status).toBe(HapticsStatus.Active);
    });

    it("stops streaming when the controller is disposed", async () => {
      await controller.haptics.enable();
      await run(200);
      controller.dispose();
      expect((await run(300)).haptic).toHaveLength(0);
    });
  });

  describe("errors in live values", () => {
    it("ends the voice and reports the error where other errors go", async () => {
      await controller.haptics.enable();
      const broken = controller.haptics.tone({
        frequency: 60,
        intensity: () => {
          throw new Error("no such car");
        },
      });
      await run(200);
      expect(broken.playing).toBe(false);
      expect(errors.map((error) => error.message)).toContain("no such car");
      expect(controller.haptics.active).toBe(true);
    });
  });
});

describe("GripHaptics with no controller behind it", () => {
  it("hands back voices that are never heard and can still be stopped", () => {
    const grip = new GripHaptics();
    const tone = grip.tone({ frequency: 60 });
    const pulse = grip.pulse({ frequency: 60, duration: 50 });
    expect(tone.playing).toBe(true);
    expect(pulse.playing).toBe(false);
    tone.stop();
    expect(tone.playing).toBe(false);
  });
});
