import { DefaultDualsenseHIDState, HIDProvider } from "../hid/hid_provider";
import {
  BLUETOOTH_HAPTIC_FRAMES,
  BLUETOOTH_HAPTIC_REPORT_LENGTH,
  BLUETOOTH_HAPTIC_SAMPLE_RATE,
  BluetoothHapticTransport,
  buildBluetoothHapticReport,
} from "./bluetooth_transport";

class FakeProvider extends HIDProvider {
  device = undefined;
  wireless: boolean | undefined = true;
  buffer = undefined;
  isConnected = true;
  /** Reject writes while this is true */
  failing = false;
  readonly reports: Uint8Array[] = [];

  get connected(): boolean {
    return this.isConnected;
  }
  connect() {}
  disconnect() {}
  process() {
    return { ...DefaultDualsenseHIDState };
  }
  write(data: Uint8Array) {
    if (this.failing) return Promise.reject(new Error("write failed"));
    this.reports.push(data);
    return Promise.resolve();
  }
  readFeatureReport() {
    return Promise.resolve(new Uint8Array(0));
  }
  async sendFeatureReport() {}
}

/** CRC-32 of the byte 0xA2 followed by the data, worked out the slow way */
function referenceChecksum(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of [0xa2, ...data]) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** The time one report covers */
const PERIOD = (BLUETOOTH_HAPTIC_FRAMES / BLUETOOTH_HAPTIC_SAMPLE_RATE) * 1000;

describe("buildBluetoothHapticReport", () => {
  const samples = Int8Array.from({ length: 128 }, (_, i) => i - 64);
  const report = buildBluetoothHapticReport(samples, 0x13, 0x1fe);

  it("lays the report out as the controller expects", () => {
    expect(report).toHaveLength(BLUETOOTH_HAPTIC_REPORT_LENGTH);
    expect(Array.from(report.slice(0, 10))).toEqual([
      0x32, // report ID
      0x30, // sequence 3, in the high nibble
      0x91, // configuration packet
      4, // of four bytes
      0x66, // flags
      48, // pre-roll
      48, // pre-roll again
      0xfe, // block counter, low byte
      0xd2, // haptics packet, two blocks
      64, // of 64 bytes each
    ]);
  });

  it("carries the samples as signed bytes, left then right", () => {
    expect(Array.from(new Int8Array(report.buffer, 10, 128))).toEqual(Array.from(samples));
  });

  it("ends with the checksum of everything before it", () => {
    const crc = referenceChecksum(report.slice(0, 138));
    expect(Array.from(report.slice(138))).toEqual([
      crc & 0xff,
      (crc >>> 8) & 0xff,
      (crc >>> 16) & 0xff,
      (crc >>> 24) & 0xff,
    ]);
  });

  it("never asks for a pre-roll of zero, which newer firmware plays as silence", () => {
    expect(report[5]).toBeGreaterThan(0);
  });
});

describe("BluetoothHapticTransport", () => {
  let provider: FakeProvider;
  let transport: BluetoothHapticTransport;
  let failures: Error[];
  const onFailure = (reason: Error) => failures.push(reason);

  beforeEach(() => {
    jest.useFakeTimers();
    provider = new FakeProvider();
    transport = new BluetoothHapticTransport(provider);
    failures = [];
  });

  afterEach(() => {
    transport.stop();
    jest.useRealTimers();
  });

  it("sends one report for every 64 frames of time", async () => {
    transport.start(() => {}, onFailure);
    expect(transport.running).toBe(true);
    await jest.advanceTimersByTimeAsync(1000);

    // at 0 ms and every 21.3 ms after: 47 in the first second
    expect(provider.reports).toHaveLength(Math.floor(1000 / PERIOD) + 1);
    for (const report of provider.reports) {
      expect(report).toHaveLength(BLUETOOTH_HAPTIC_REPORT_LENGTH);
      expect(report[0]).toBe(0x32);
    }
    expect(failures).toHaveLength(0);
  });

  it("asks the source for 64 frames at 3000 samples a second", async () => {
    const asked: Array<[number, number, number]> = [];
    transport.start((left, right, sampleRate) => {
      asked.push([left.length, right.length, sampleRate]);
    }, onFailure);
    await jest.advanceTimersByTimeAsync(50);
    expect(asked.length).toBeGreaterThan(0);
    expect(asked[0]).toEqual([64, 64, 3000]);
  });

  it("turns samples into signed bytes, and holds anything out of range at the limit", async () => {
    transport.start((left, right) => {
      left.fill(0.5);
      right.fill(-0.25);
      left[0] = 3;
      right[0] = -3;
    }, onFailure);
    await jest.advanceTimersByTimeAsync(1);

    const samples = new Int8Array(provider.reports[0].buffer, 10, 128);
    expect(samples[0]).toBe(127);
    expect(samples[1]).toBe(-127);
    expect(samples[2]).toBe(64);
    expect(samples[3]).toBe(-32);
  });

  it("numbers its reports, and counts two blocks for each", async () => {
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(PERIOD * 17.5);

    expect(provider.reports).toHaveLength(18);
    provider.reports.forEach((report, i) => {
      expect(report[1]).toBe((i & 0x0f) << 4);
      expect(report[7]).toBe((i * 2) & 0xff);
    });
  });

  it("stops sending when stopped", async () => {
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(100);
    const sent = provider.reports.length;

    transport.stop();
    expect(transport.running).toBe(false);
    await jest.advanceTimersByTimeAsync(500);
    expect(provider.reports).toHaveLength(sent);
    expect(failures).toHaveLength(0);
  });

  it("refuses to send over USB, where the firmware would read the report as settings", async () => {
    provider.wireless = false;
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(200);

    expect(provider.reports).toHaveLength(0);
    expect(failures).toHaveLength(1);
    expect(transport.running).toBe(false);
  });

  it("gives up when the controller goes away", async () => {
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(100);
    provider.isConnected = false;
    await jest.advanceTimersByTimeAsync(100);

    expect(failures).toHaveLength(1);
    expect(transport.running).toBe(false);
  });

  it("rides out a few failed writes", async () => {
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(100);
    provider.failing = true;
    await jest.advanceTimersByTimeAsync(PERIOD * 3);
    provider.failing = false;
    await jest.advanceTimersByTimeAsync(500);

    expect(failures).toHaveLength(0);
    expect(transport.running).toBe(true);
  });

  it("gives up, once, after five failed writes in a row", async () => {
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(100);
    provider.failing = true;
    await jest.advanceTimersByTimeAsync(1000);

    expect(failures).toHaveLength(1);
    expect(failures[0].message).toBe("write failed");
    expect(transport.running).toBe(false);
  });

  it("skips the time it missed after a long pause instead of sending it late", async () => {
    // A clock that the test moves by hand, as a suspended tab would.
    let clock = 0;
    transport = new BluetoothHapticTransport(provider, () => clock);
    transport.start(() => {}, onFailure);
    await jest.advanceTimersByTimeAsync(1);
    expect(provider.reports).toHaveLength(1);

    // Two seconds pass before the timer runs again: 94 reports' worth.
    clock = 2000;
    await jest.advanceTimersByTimeAsync(PERIOD);
    expect(provider.reports.length).toBeLessThanOrEqual(3);

    // and it carries on at the normal pace from there
    const before = provider.reports.length;
    for (let i = 0; i < 10; i++) {
      clock += PERIOD;
      await jest.advanceTimersByTimeAsync(PERIOD);
    }
    expect(provider.reports.length - before).toBeGreaterThanOrEqual(9);
    expect(provider.reports.length - before).toBeLessThanOrEqual(11);
  });
});
