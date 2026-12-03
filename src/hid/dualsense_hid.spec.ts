import { DualsenseHID } from "./dualsense_hid";
import { HIDProvider, DefaultDualsenseHIDState } from "./hid_provider";
import {
  Brightness,
  CommandScopeB,
  LedOptions,
  PlayerID,
  PulseOptions,
} from "./command";

/** Byte offsets in the USB output report */
const SCOPE_B = 2;
const LED_OPTIONS = 39;
const PULSE = 42;
const BRIGHTNESS = 43;
const PLAYER_LEDS = 44;
const RED = 45;
const GREEN = 46;
const BLUE = 47;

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

describe("DualsenseHID output reports", () => {
  let provider: RecordingProvider;
  let hid: DualsenseHID;

  /** Let the command loop send whatever is pending and return that report */
  function flush(): Uint8Array {
    const before = provider.reports.length;
    jest.advanceTimersByTime(100);
    expect(provider.reports.length).toBe(before + 1);
    return provider.reports[before];
  }

  beforeEach(() => {
    jest.useFakeTimers();
    provider = new RecordingProvider();
    hid = new DualsenseHID(provider);
  });

  afterEach(() => {
    hid.dispose();
    jest.useRealTimers();
  });

  it("sends nothing when no commands are pending", () => {
    jest.advanceTimersByTime(500);
    expect(provider.reports).toHaveLength(0);
  });

  describe("setLightbar", () => {
    it("writes the color under the light bar scope", () => {
      hid.setLightbar(10, 20, 30);
      const report = flush();

      expect(report).toHaveLength(48);
      expect(report[0]).toBe(0x02);
      expect(report[SCOPE_B] & CommandScopeB.TouchpadLeds).toBeTruthy();
      expect(report[RED]).toBe(10);
      expect(report[GREEN]).toBe(20);
      expect(report[BLUE]).toBe(30);
    });

    it("does not claim the player LED scope", () => {
      hid.setLightbar(10, 20, 30);
      const report = flush();

      expect(report[SCOPE_B] & CommandScopeB.PlayerLeds).toBe(0);
      expect(report[PLAYER_LEDS]).toBe(0);
    });

    it("does not claim the brightness option", () => {
      hid.setLightbar(10, 20, 30);
      const report = flush();

      expect(report[LED_OPTIONS]).toBe(LedOptions.Uninterruptible);
      expect(report[BRIGHTNESS]).toBe(0);
    });

    it("passes a pulse effect through", () => {
      hid.setLightbar(0, 0, 0, PulseOptions.FadeOut);
      const report = flush();

      expect(report[PULSE]).toBe(PulseOptions.FadeOut);
      expect(report[LED_OPTIONS] & LedOptions.Uninterruptible).toBeTruthy();
      expect(report[SCOPE_B] & CommandScopeB.PlayerLeds).toBe(0);
    });
  });

  describe("setPlayerLeds", () => {
    it("writes the bitmask and brightness under the player LED scope", () => {
      hid.setPlayerLeds(PlayerID.Player2, Brightness.Low);
      const report = flush();

      expect(report[SCOPE_B]).toBe(CommandScopeB.PlayerLeds);
      expect(report[PLAYER_LEDS]).toBe(PlayerID.Player2);
      expect(report[BRIGHTNESS]).toBe(Brightness.Low);
      expect(report[LED_OPTIONS]).toBe(LedOptions.PlayerLedBrightness);
    });

    it("does not claim the light bar scope", () => {
      hid.setPlayerLeds(PlayerID.Player1);
      const report = flush();

      expect(report[SCOPE_B] & CommandScopeB.TouchpadLeds).toBe(0);
    });
  });

  describe("light bar and player LEDs together", () => {
    const expectCombined = (report: Uint8Array) => {
      expect(report[SCOPE_B]).toBe(
        CommandScopeB.TouchpadLeds | CommandScopeB.PlayerLeds,
      );
      expect(report[LED_OPTIONS]).toBe(LedOptions.Both);
      expect(report[PLAYER_LEDS]).toBe(PlayerID.Player3);
      expect(report[BRIGHTNESS]).toBe(Brightness.Medium);
      expect(report[RED]).toBe(1);
      expect(report[GREEN]).toBe(2);
      expect(report[BLUE]).toBe(3);
    };

    it("combines both LED options when the light bar is queued first", () => {
      hid.setLightbar(1, 2, 3);
      hid.setPlayerLeds(PlayerID.Player3, Brightness.Medium);
      expectCombined(flush());
    });

    it("combines both LED options when the player LEDs are queued first", () => {
      hid.setPlayerLeds(PlayerID.Player3, Brightness.Medium);
      hid.setLightbar(1, 2, 3);
      expectCombined(flush());
    });

    it("leaves the player LEDs alone when only the light bar changes later", () => {
      hid.setPlayerLeds(PlayerID.Player4, Brightness.Low);
      flush();

      hid.setLightbar(255, 0, 0);
      const report = flush();

      // Nothing in this report may tell the controller to apply bytes 43/44,
      // which are zero here and would turn the player LEDs off at full
      // brightness.
      expect(report[SCOPE_B] & CommandScopeB.PlayerLeds).toBe(0);
      expect(report[LED_OPTIONS] & LedOptions.PlayerLedBrightness).toBe(0);
    });
  });

  describe("Bluetooth", () => {
    beforeEach(() => {
      provider.wireless = true;
    });

    it("shifts the payload by one byte and keeps the same flags", () => {
      hid.setLightbar(1, 2, 3);
      hid.setPlayerLeds(PlayerID.Player1, Brightness.Low);
      const report = flush();

      expect(report).toHaveLength(78);
      expect(report[0]).toBe(0x31);
      expect(report[1]).toBe(0x02);
      expect(report[SCOPE_B + 1]).toBe(
        CommandScopeB.TouchpadLeds | CommandScopeB.PlayerLeds,
      );
      expect(report[LED_OPTIONS + 1]).toBe(LedOptions.Both);
      expect(report[BRIGHTNESS + 1]).toBe(Brightness.Low);
      expect(report[PLAYER_LEDS + 1]).toBe(PlayerID.Player1);
      expect(report[BLUE + 1]).toBe(3);
    });

    it("does not claim the player LED scope for a light bar change", () => {
      hid.setLightbar(1, 2, 3);
      const report = flush();

      expect(report[SCOPE_B + 1] & CommandScopeB.PlayerLeds).toBe(0);
      expect(report[LED_OPTIONS + 1]).toBe(LedOptions.Uninterruptible);
    });
  });
});
