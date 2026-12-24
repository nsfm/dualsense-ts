import React from "react";
import { Link } from "react-router";
import {
  FeaturePage,
  SectionHeading,
  DemoLabel,
  Prose,
  HardwareNote,
  CodeBlock,
} from "../../components/FeaturePage";
import { HapticsDiagnostic } from "../../components/diagnostics/HapticsDiagnostic";

const HapticsPage: React.FC = () => (
  <FeaturePage
    title="Haptics"
    subtitle="Textures, tones and pulses played on the two grip actuators."
  >
    <Prose>
      <p>
        The DualSense has no rumble motors. Each grip holds an actuator that
        plays a waveform, the way a speaker does, and{" "}
        <Link to="/outputs/rumble">rumble</Link> is the controller's firmware
        playing a fixed tone through them. Haptics let you play your own:
        a road surface that roughens with speed, an engine that climbs, a
        single thud under one hand.
      </p>
      <p>
        Everything goes through{" "}
        <Link to="/api/haptics">
          <code>controller.haptics</code>
        </Link>
        . Nothing is sent until you call <code>enable()</code>.
      </p>
    </Prose>

    <DemoLabel>Enable haptics, then play a voice or take the drive</DemoLabel>
    <HapticsDiagnostic />

    <HardwareNote>
      Haptics work over Bluetooth today, in the browser and in Node.js, with
      nothing extra to install. USB is not supported yet. Over USB{" "}
      <code>enable()</code> resolves to <code>false</code> and rumble carries
      on as before.
    </HardwareNote>

    <SectionHeading>Enabling</SectionHeading>
    <Prose>
      <p>
        <code>enable()</code> resolves to <code>true</code> once samples are
        streaming to the controller. If it cannot start,{" "}
        <code>haptics.status</code> says why, and the request stays in force:
        haptics begin when a controller that can take them connects.
      </p>
    </Prose>
    <CodeBlock
      code={`if (await controller.haptics.enable()) {
  // streaming
} else {
  controller.haptics.status; // "unsupported", "disconnected", ...
}

controller.haptics.disable();`}
    />

    <SectionHeading>Voices</SectionHeading>
    <Prose>
      <p>
        Every effect is a voice. Starting one hands you the voice back, and
        you can change it while it plays and stop it when you are done.
        Voices mix, so a pulse lands on top of whatever is already playing.
      </p>
    </Prose>
    <CodeBlock
      code={`// A steady tone: an engine, a hum, a charge building up
const engine = controller.haptics.tone({ frequency: 40, intensity: 0.3 });

// A texture: a road, gravel, rain, friction
const road = controller.haptics.texture({
  frequency: 90,   // lower is coarser
  roughness: 0.5,  // 0 is nearly a pure tone, 1 is broad and gritty
  variation: 0.3,  // how much it wanders by itself
});

// A pulse: a thud, a click, a crack
controller.haptics.pulse({ frequency: 45, duration: 120 });

engine.intensity = 0.6;
road.stop({ fade: 300 });`}
    />
    <HardwareNote>
      The actuators respond from about 30 Hz to 400 Hz and are strongest near
      60 Hz. A newer controller reaches further in both directions than one
      from 2020.
    </HardwareNote>

    <SectionHeading>Live Values</SectionHeading>
    <Prose>
      <p>
        Anything that can change while a voice plays takes either a value or
        a function. A function is read about fifty times a second for as
        long as the voice lives, and the voice glides between readings. Point
        it at your game state and there is no update loop to write.
      </p>
    </Prose>
    <CodeBlock
      code={`const road = controller.haptics.texture({
  frequency: () => 70 + car.speed * 110,
  intensity: () => car.speed * surface.bumpiness,
});`}
    />
    <Prose>
      <p>
        Keep these functions cheap. If one throws, its voice ends and the
        error is reported with the controller's other errors.
      </p>
    </Prose>

    <SectionHeading>Repeating Pulses</SectionHeading>
    <Prose>
      <p>
        A pulse with a <code>rate</code> repeats until it is stopped. The
        repeat is a wheel, not a timer: the rate is how fast the wheel turns,
        and a burst fires each time it comes round. Change the rate part way
        through and the next burst lands where the wheel would have got to. A
        rate of 0 parks it.
      </p>
    </Prose>
    <CodeBlock
      code={`// A flat tyre: one thump per turn of the wheel
const flat = controller.left.haptics.pulse({
  frequency: 55,
  duration: 70,
  rate: () => car.wheelTurnsPerSecond,
});

flat.stop();`}
    />

    <SectionHeading>Shaping a Pulse</SectionHeading>
    <Prose>
      <p>
        A pulse is a clean tone by default. <code>roughness</code> makes it a
        burst of texture, which is the difference between a thud and a crack.{" "}
        <code>attack</code> is how long it takes to reach full strength, and
        a long one is a swell. <code>delay</code> holds it back, so a click
        and then a clack are two calls and no timer.
      </p>
      <p>
        <code>variation</code> is for pulses that repeat. At 0 they are a
        metronome. At 1 they are rain: bursts arrive at random, at the same
        rate on average, and differ in strength.
      </p>
    </Prose>
    <CodeBlock
      code={`// A crack: a burst of texture
controller.haptics.pulse({ frequency: 180, duration: 70, roughness: 1 });

// A swell
controller.haptics.pulse({ frequency: 45, duration: 2800, roughness: 0.8, attack: 350 });

// Click, then clack
controller.right.haptics.pulse({ frequency: 260, duration: 18 });
controller.right.haptics.pulse({ frequency: 150, duration: 35, delay: 160 });`}
    />
    <HardwareNote>
      Roughness spreads a burst over a range of frequencies, and the grips
      answer some of them less strongly than others. On a controller from
      2020, a fully rough burst at 100 Hz measured a little under half as
      strong as a clean one.
    </HardwareNote>

    <SectionHeading>Recipes</SectionHeading>
    <Prose>
      <p>
        Specific sensations are combinations of these calls. The recipe
        buttons in the playground play the ones below, and{" "}
        <code>scripts/haptics_demo.ts</code> in the repository puts them into
        three scenes.
      </p>
    </Prose>
    <CodeBlock
      code={`const { haptics, left, right } = controller;

// Gunshot: a crack and a thump together
haptics.pulse({ frequency: 180, duration: 70, roughness: 1 });
haptics.pulse({ frequency: 55, duration: 150 });

// Automatic fire: the crack, eleven times a second, until stopped
const firing = haptics.pulse({
  frequency: 160, duration: 45, roughness: 0.9, rate: 11, variation: 0.1,
});

// Rain: ticks at random. Each grip gets its own, so it is all around.
const rain = [left.haptics, right.haptics].map((grip) =>
  grip.pulse({
    frequency: 200, duration: 12, roughness: 0.6, intensity: 0.8,
    rate: () => storm.heaviness * 30,
    variation: 1,
  }),
);

// Heartbeat: two pulses in step, the second a little behind
const lub = haptics.pulse({ frequency: 50, duration: 90, rate: () => bpm / 60 });
const dub = haptics.pulse({
  frequency: 65, duration: 70, intensity: 0.7, delay: 150, rate: () => bpm / 60,
});

// A metal grate bridge: bars going under the tyres, faster with speed
const grate = haptics.pulse({
  frequency: 190, duration: 14, intensity: 0.55,
  rate: () => car.speed * 45,
});`}
    />

    <SectionHeading>One Grip or Both</SectionHeading>
    <Prose>
      <p>
        <code>controller.haptics</code> plays on both grips.{" "}
        <code>controller.left.haptics</code> and{" "}
        <code>controller.right.haptics</code> play on one, and take the same
        three calls.
      </p>
    </Prose>
    <CodeBlock
      code={`car.on("curb", (side: "left" | "right") => {
  controller[side].haptics.pulse({ frequency: 45, duration: 140 });
});`}
    />

    <SectionHeading>Rumble</SectionHeading>
    <Prose>
      <p>
        Firmware rumble and haptics cannot play at the same moment: asking
        the firmware to rumble mutes the waveform. So while haptics are
        streaming, <code>controller.rumble()</code> plays through the haptics
        path, and mixes with your voices.
      </p>
      <p>
        It also sits in the middle of the controller. Firmware rumble is
        several times stronger on the left than on the right. Through
        haptics both grips play the same tone at the same strength, and{" "}
        <code>left.rumble()</code> and <code>right.rumble()</code> are mirror
        images of each other.
      </p>
      <p>
        If the stream stops for any reason, rumble goes back to the firmware
        on the next output tick. A rumble that was playing carries on.
      </p>
    </Prose>
    <HardwareNote>
      Over Bluetooth an effect starts about a tenth of a second after it is
      asked for. The controller queues roughly 50 ms of audio before it
      plays, so that an uneven link does not cause gaps.
    </HardwareNote>

    <SectionHeading>Status</SectionHeading>
    <CodeBlock
      code={`import { HapticsStatus } from "dualsense-ts";

controller.haptics.status;
// HapticsStatus.Disabled      enable() has not been called
// HapticsStatus.Active        streaming to the controller
// HapticsStatus.Disconnected  enabled, waiting for a controller
// HapticsStatus.Unsupported   enabled, but this connection cannot carry haptics yet
// HapticsStatus.Failed        enabled, but the stream stopped after an error

controller.haptics.enabled; // what was asked for
controller.haptics.active;  // what is happening`}
    />
  </FeaturePage>
);

export default HapticsPage;
