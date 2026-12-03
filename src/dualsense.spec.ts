import { Dualsense } from "./dualsense";
import {
  Brightness,
  CommandScopeB,
  DefaultDualsenseHIDState,
  DualsenseHID,
  DualsenseHIDState,
  HIDProvider,
  InputId,
  LedOptions,
  PlayerID,
} from "./hid";

/** Byte offsets in the USB output report */
const SCOPE_B = 2;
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
