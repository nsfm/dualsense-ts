/**
 * Three short scenes, felt through the grips: a drive, a firefight and a
 * storm.
 *
 * Shows the haptics API on a real controller: continuous voices whose
 * values follow game state, one-off pulses on top, pulses that repeat at a
 * changing rate, and rumble mixed in with all of it.
 *
 * Needs a controller on Bluetooth.
 *
 *   yarn tsx scripts/haptics_demo.ts            all three
 *   yarn tsx scripts/haptics_demo.ts storm      one of drive, firefight, storm
 */
import { Dualsense } from "../src";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const say = (text: string) => {
  console.log(text);
};

/** Move some numbers towards targets over a time, the way a game loop would */
async function ease<T extends Record<string, number>>(
  state: T,
  to: Partial<T>,
  ms: number,
): Promise<void> {
  const from = { ...state };
  const steps = Math.max(1, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    for (const key of Object.keys(to) as Array<keyof T>) {
      const target = to[key] as number;
      state[key] = (from[key] + (target - from[key]) * (i / steps)) as T[keyof T];
    }
    await sleep(16);
  }
}

/* ── A drive ─────────────────────────────────────────────────── */

async function drive(controller: Dualsense): Promise<void> {
  const { haptics } = controller;
  // Everything the haptics read. A real game would already have this.
  const car = { speed: 0, throttle: 0, bumpiness: 0.5, onBridge: 0 };

  say("Engine idling");
  const engine = haptics.tone({
    frequency: () => 36 + car.speed * 38 + car.throttle * 6,
    intensity: () => 0.12 + car.throttle * 0.2,
  });
  const road = haptics.texture({
    frequency: () => 70 + car.speed * 110,
    roughness: 0.6,
    variation: 0.4,
    intensity: () => car.speed * car.bumpiness * (1 - car.onBridge * 0.8),
  });
  // A metal grate is not a rougher road. It is bars going under the tyres:
  // sharp ticks, and how fast they come depends on the speed. They are
  // strong here because they have an engine to be felt over.
  const grate = haptics.pulse({
    frequency: 190,
    duration: 14,
    rate: () => car.speed * 45,
    intensity: () => car.onBridge * 0.9,
  });
  await sleep(1500);

  say("Pulling away");
  await ease(car, { speed: 0.7, throttle: 0.8 }, 4000);
  await ease(car, { throttle: 0.3 }, 600);

  say("Curb, under the right hand");
  controller.right.haptics.pulse({ frequency: 45, duration: 140 });
  await sleep(1200);

  say("Onto a metal grate bridge");
  await ease(car, { onBridge: 1 }, 150);
  await sleep(1500);
  say("  faster across it");
  await ease(car, { speed: 0.95, throttle: 0.9 }, 1500);
  say("Back on tarmac");
  await ease(car, { onBridge: 0 }, 150);
  await ease(car, { speed: 0.7, throttle: 0.3 }, 1200);

  say("Puncture, front left: one thump per turn of the wheel");
  const flat = controller.left.haptics.pulse({
    frequency: 55,
    duration: 70,
    intensity: 0.9,
    rate: () => car.speed * 7,
    variation: 0.15,
  });
  await sleep(1200);
  say("  slowing down");
  await ease(car, { speed: 0.25, throttle: 0 }, 2200);
  say("  speeding up");
  await ease(car, { speed: 0.8, throttle: 0.9 }, 2200);

  say("Braking hard: rumble, mixed in with everything else");
  controller.rumble(0.7);
  await ease(car, { speed: 0.12, throttle: 0 }, 1500);
  controller.rumble(0);

  flat.stop({ fade: 200 });
  grate.stop();
  await ease(car, { speed: 0 }, 900);
  road.stop({ fade: 300 });
  engine.stop({ fade: 600 });
  await engine.done;
}

/* ── A firefight ─────────────────────────────────────────────── */

async function firefight(controller: Dualsense): Promise<void> {
  const { haptics } = controller;
  const right = controller.right.haptics;

  /** A crack and a thump together */
  const shot = () => {
    haptics.pulse({ frequency: 180, duration: 70, roughness: 1 });
    haptics.pulse({ frequency: 55, duration: 150 });
  };
  /** Click, then clack, under the hand that holds the magazine */
  const reload = () => {
    right.pulse({ frequency: 260, duration: 18 });
    right.pulse({ frequency: 150, duration: 35, delay: 160 });
  };

  say("Three single shots");
  for (let i = 0; i < 3; i++) {
    shot();
    await sleep(550);
  }

  say("Reload");
  reload();
  await sleep(900);

  say("Automatic fire, eleven rounds a second");
  const auto = haptics.pulse({
    frequency: 160,
    duration: 45,
    roughness: 0.9,
    rate: 11,
    variation: 0.1,
  });
  const kick = haptics.pulse({ frequency: 60, duration: 60, rate: 11, intensity: 0.6 });
  await sleep(1600);
  auto.stop();
  kick.stop();
  await sleep(500);

  say("Reload");
  reload();
  await sleep(900);

  say("Something bigger, to the left");
  controller.left.haptics.pulse({ frequency: 70, duration: 900, roughness: 0.9 });
  haptics.pulse({ frequency: 40, duration: 700, intensity: 0.8 });
  await sleep(1400);
}

/* ── A storm ─────────────────────────────────────────────────── */

async function storm(controller: Dualsense): Promise<void> {
  const { haptics } = controller;
  const weather = { rain: 0, heart: 62 };

  say("First drops");
  // Rain is ticks at random. Each grip gets its own, so that it is all around.
  const rain = [controller.left.haptics, controller.right.haptics].map((grip) =>
    grip.pulse({
      frequency: 200,
      duration: 12,
      roughness: 0.6,
      intensity: 0.8,
      rate: () => weather.rain * 30,
      variation: 1,
    }),
  );
  await ease(weather, { rain: 0.15 }, 1500);
  await sleep(1500);

  say("It sets in");
  await ease(weather, { rain: 1 }, 3000);

  say("Thunder, rolling in");
  haptics.pulse({ frequency: 45, duration: 2800, roughness: 0.8, attack: 350 });
  await sleep(2600);

  say("A pulse quickens: lub-dub, two voices in step");
  const lub = haptics.pulse({ frequency: 50, duration: 90, rate: () => weather.heart / 60 });
  const dub = haptics.pulse({
    frequency: 65,
    duration: 70,
    intensity: 0.7,
    delay: 150,
    rate: () => weather.heart / 60,
  });
  await ease(weather, { heart: 120 }, 4000);

  say("Close strike");
  haptics.pulse({ frequency: 200, duration: 60, roughness: 1 });
  haptics.pulse({ frequency: 50, duration: 1800, roughness: 0.9, attack: 40, delay: 60 });
  await sleep(2000);

  say("Passing");
  lub.stop();
  dub.stop();
  await ease(weather, { rain: 0 }, 2500);
  rain.forEach((voice) => {
    voice.stop();
  });
  await sleep(300);
}

/* ── Run ─────────────────────────────────────────────────────── */

const scenes = { drive, firefight, storm };

async function main(): Promise<void> {
  const wanted = process.argv.slice(2).filter((name): name is keyof typeof scenes => name in scenes);
  const controller = new Dualsense();

  say("Waiting for a controller...");
  while (!controller.connection.active) await sleep(100);
  await sleep(500);

  if (!(await controller.haptics.enable())) {
    say(`Haptics are not available on this connection (${controller.haptics.status}).`);
    say("Connect the controller over Bluetooth and try again.");
    controller.dispose();
    process.exit(1);
  }

  for (const name of wanted.length > 0 ? wanted : (Object.keys(scenes) as Array<keyof typeof scenes>)) {
    say(`\n── ${name} ──`);
    await scenes[name](controller);
    await sleep(700);
  }

  controller.dispose();
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
