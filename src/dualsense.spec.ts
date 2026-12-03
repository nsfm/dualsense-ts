import { Dualsense } from "./dualsense";
import {
  Brightness,
  CommandScopeB,
  DefaultDualsenseHIDState,
  DualsenseHID,
  HIDProvider,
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
