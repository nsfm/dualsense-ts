import { DualsenseHID } from "./dualsense_hid";
import { HIDProvider, DefaultDualsenseHIDState } from "./hid_provider";
import { computeBluetoothReportChecksum } from "./bt_checksum";
import {
  Brightness,
  CommandScopeA,
  CommandScopeB,
  LedOptions,
  PlayerID,
  PulseOptions,
} from "./command";

/** Byte offsets in the USB output report */
const SCOPE_A = 1;
const SCOPE_B = 2;
const MOTOR_RIGHT = 3;
const MOTOR_LEFT = 4;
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

  /** Let the command loop run and return every report it sent */
  async function flushAll(): Promise<Uint8Array[]> {
    const before = provider.reports.length;
    await jest.advanceTimersByTimeAsync(100);
    return provider.reports.slice(before);
  }

  /** A USB report that sets nothing but the given first flags byte */
  function bare(scopeA = 0): number[] {
    const report = new Array<number>(48).fill(0);
    report[0] = 0x02;
    report[SCOPE_A] = scopeA;
    return report;
  }

  const RUMBLE_FLAGS = CommandScopeA.HapticRumble | CommandScopeA.PrimaryRumble;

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

  describe("setRumble", () => {
    it("writes both motors under the rumble flags", async () => {
      hid.setRumble(200, 100);
      const reports = await flushAll();
      const report = reports[reports.length - 1];

      expect(report[SCOPE_A]).toBe(RUMBLE_FLAGS);
      expect(report[SCOPE_B]).toBe(CommandScopeB.MotorPower);
      expect(report[MOTOR_LEFT]).toBe(200);
      expect(report[MOTOR_RIGHT]).toBe(100);
    });

    it("switches to rumble mode in a report of its own first", async () => {
      // Older firmware ignores the motor values in the report that makes the
      // switch, so a rumble that starts in that report never plays.
      hid.setRumble(200, 100);
      const reports = await flushAll();

      expect(reports).toHaveLength(2);
      expect(Array.from(reports[0])).toEqual(bare(CommandScopeA.PrimaryRumble));
      expect(reports[1][MOTOR_LEFT]).toBe(200);
    });

    it("does not switch again while rumble reports keep coming", async () => {
      hid.setRumble(200, 100);
      await flushAll();

      hid.setRumble(150, 100);
      expect(await flushAll()).toHaveLength(1);
      hid.setRumble(0, 0);
      expect(await flushAll()).toHaveLength(1);
      hid.setRumble(10, 0);
      expect(await flushAll()).toHaveLength(1);
    });

    it("switches again after a report without the rumble flags", async () => {
      hid.setRumble(200, 100);
      await flushAll();

      // Any report without the mode flag takes the controller out of rumble mode.
      hid.setLightbar(1, 2, 3);
      expect(flush()[SCOPE_A]).toBe(0);

      hid.setRumble(200, 100);
      const reports = await flushAll();
      expect(reports).toHaveLength(2);
      expect(Array.from(reports[0])).toEqual(bare(CommandScopeA.PrimaryRumble));
    });

    it("switches again after a reconnect", async () => {
      hid.setRumble(200, 100);
      await flushAll();

      provider.onConnect();
      hid.setRumble(200, 100);
      expect(await flushAll()).toHaveLength(2);
    });

    it("keeps other commands out of the mode switch", async () => {
      hid.setRumble(200, 0);
      hid.setLightbar(9, 8, 7);
      const reports = await flushAll();

      expect(reports).toHaveLength(2);
      expect(Array.from(reports[0])).toEqual(bare(CommandScopeA.PrimaryRumble));
      expect(reports[1][SCOPE_A]).toBe(RUMBLE_FLAGS);
      expect(reports[1][SCOPE_B] & CommandScopeB.TouchpadLeds).toBeTruthy();
      expect(reports[1][RED]).toBe(9);
    });
  });

  describe("releaseRumble", () => {
    it("sends a report that asks for nothing", async () => {
      hid.setRumble(200, 100);
      await flushAll();

      hid.releaseRumble();
      expect(Array.from(flush())).toEqual(bare());
    });

    it("sends that report when no rumble came before it", () => {
      // This is what stops a rumble left running by an earlier session.
      hid.releaseRumble();
      expect(Array.from(flush())).toEqual(bare());
    });

    it("drops a rumble command that is still queued", () => {
      hid.setRumble(200, 100);
      hid.releaseRumble();
      expect(Array.from(flush())).toEqual(bare());
    });

    it("leaves other queued commands in place", () => {
      hid.setLightbar(1, 2, 3);
      hid.setRumble(200, 100);
      hid.releaseRumble();
      const report = flush();

      expect(report[SCOPE_A]).toBe(0);
      expect(report[SCOPE_B]).toBe(CommandScopeB.TouchpadLeds);
      expect(report[MOTOR_LEFT]).toBe(0);
      expect(report[RED]).toBe(1);
    });

    it("gives way to a rumble command queued after it", async () => {
      hid.releaseRumble();
      hid.setRumble(50, 60);
      const reports = await flushAll();

      expect(reports).toHaveLength(2);
      expect(reports[1][SCOPE_A]).toBe(RUMBLE_FLAGS);
      expect(reports[1][MOTOR_LEFT]).toBe(50);
      expect(reports[1][MOTOR_RIGHT]).toBe(60);
    });

    it("makes the next rumble switch modes again", async () => {
      hid.setRumble(200, 100);
      await flushAll();
      hid.releaseRumble();
      flush();

      hid.setRumble(200, 100);
      expect(await flushAll()).toHaveLength(2);
    });
  });

  describe("Bluetooth", () => {
    beforeEach(() => {
      provider.wireless = true;
    });

    it("frames the rumble mode switch as a full report", async () => {
      hid.setRumble(200, 100);
      const [select, rumble] = await flushAll();

      for (const report of [select, rumble]) {
        expect(report).toHaveLength(78);
        expect(report[0]).toBe(0x31);
        expect(report[1]).toBe(0x02);
        const crc = computeBluetoothReportChecksum(report);
        expect(Array.from(report.slice(74))).toEqual([
          crc & 0xff,
          (crc >>> 8) & 0xff,
          (crc >>> 16) & 0xff,
          (crc >>> 24) & 0xff,
        ]);
      }
      expect(select[SCOPE_A + 1]).toBe(CommandScopeA.PrimaryRumble);
      expect(Array.from(select.slice(SCOPE_A + 2, 74)).every((b) => b === 0)).toBe(true);
      expect(rumble[SCOPE_A + 1]).toBe(RUMBLE_FLAGS);
      expect(rumble[MOTOR_LEFT + 1]).toBe(200);
      expect(rumble[MOTOR_RIGHT + 1]).toBe(100);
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
