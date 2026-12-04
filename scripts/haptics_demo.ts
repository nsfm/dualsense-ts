/**
 * A short drive, felt through the grips.
 *
 * Shows the haptics API on a real controller: continuous voices whose
 * values follow game state, one-off pulses on top, a pulse that repeats at
 * a changing rate, and rumble mixed in with all of it.
 *
 * Needs a controller on Bluetooth. Run with `yarn tsx scripts/haptics_demo.ts`.
 */
import { Dualsense } from "../src";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Everything the haptics read. A real game would already have this. */
const car = {
  /** 0 to 1 */
  speed: 0,
  throttle: 0,
  /** How rough the surface is, 0 to 1 */
  bumpiness: 0.5,
  get rpm(): number {
    return 900 + this.speed * 4200 + this.throttle * 600;
  },
  get wheelTurnsPerSecond(): number {
    return this.speed * 7;
  },
};

/** Move a value towards a target over a time, the way a game loop would */
async function drive(change: Partial<typeof car>, ms: number): Promise<void> {
  const from = { speed: car.speed, throttle: car.throttle, bumpiness: car.bumpiness };
  const steps = Math.max(1, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    for (const key of ["speed", "throttle", "bumpiness"] as const) {
      const to = change[key];
      if (to !== undefined) car[key] = from[key] + (to - from[key]) * t;
    }
    await sleep(16);
  }
}

async function main(): Promise<void> {
  const controller = new Dualsense();
  const say = (text: string) => {
    console.log(text);
  };

  say("Waiting for a controller...");
  while (!controller.connection.active) await sleep(100);
  await sleep(500);

  if (!(await controller.haptics.enable())) {
    say(`Haptics are not available on this connection (${controller.haptics.status}).`);
    say("Connect the controller over Bluetooth and try again.");
    controller.dispose();
    process.exit(1);
  }
  const { haptics } = controller;

  say("Engine idling");
  const engine = haptics.tone({
    frequency: () => 28 + car.rpm / 110,
    intensity: () => 0.12 + car.throttle * 0.2,
  });
  const road = haptics.texture({
    frequency: () => 70 + car.speed * 110,
    roughness: 0.6,
    variation: 0.4,
    intensity: () => car.speed * car.bumpiness,
  });
  await sleep(2000);

  say("Pulling away");
  await drive({ speed: 0.7, throttle: 0.8 }, 5000);
  await drive({ throttle: 0.3 }, 800);

  say("Curb, under the right hand");
  controller.right.haptics.pulse({ frequency: 45, duration: 140 });
  await sleep(1500);

  say("Puncture, front left: one thump per turn of the wheel");
  const flat = controller.left.haptics.pulse({
    frequency: 55,
    duration: 70,
    intensity: 0.9,
    rate: () => car.wheelTurnsPerSecond,
    variation: 0.15,
  });
  await sleep(1500);
  say("  slowing down");
  await drive({ speed: 0.25, throttle: 0 }, 2500);
  say("  speeding up");
  await drive({ speed: 0.8, throttle: 0.9 }, 2500);

  say("Braking hard: rumble, mixed in with everything else");
  controller.rumble(0.7);
  await drive({ speed: 0.15, throttle: 0 }, 1500);
  controller.rumble(0);

  say("Wheel changed");
  flat.stop({ fade: 200 });
  await drive({ speed: 0 }, 1200);

  say("Engine off");
  road.stop({ fade: 300 });
  engine.stop({ fade: 600 });
  await engine.done;
  await sleep(200);

  controller.dispose();
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
