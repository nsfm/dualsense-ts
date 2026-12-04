import React from "react";
import { Link } from "react-router";
import {
  ApiPage,
  PropertiesTable,
  MethodsTable,
  SectionHeading,
  Prose,
  CodeBlock,
} from "../../components/ApiPage";

const HapticsRefPage: React.FC = () => (
  <ApiPage
    name="Haptics"
    extends="GripHaptics"
    description="Waveforms played on the two grip actuators. Accessed as controller.haptics for both grips, and as controller.left.haptics and controller.right.haptics for one."
    source="src/haptics/haptics.ts"
  >
    <Prose>
      <p>
        The <Link to="/outputs/haptics">haptics page</Link> has a playground
        and worked examples. This page lists what is there.
      </p>
    </Prose>

    <SectionHeading>Properties</SectionHeading>
    <PropertiesTable
      properties={[
        { name: "status", type: "HapticsStatus", description: "Where haptics stand on the current connection", readonly: true },
        { name: "enabled", type: "boolean", description: "True once enable() has been called, until disable()", readonly: true },
        { name: "active", type: "boolean", description: "True while samples are streaming to the controller", readonly: true },
        { name: "left", type: "GripHaptics", description: "Voices on the left grip only. The same object as controller.left.haptics", readonly: true },
        { name: "right", type: "GripHaptics", description: "Voices on the right grip only. The same object as controller.right.haptics", readonly: true },
      ]}
    />

    <SectionHeading>Methods</SectionHeading>
    <MethodsTable
      methods={[
        { name: "enable", signature: "enable(): Promise<boolean>", description: "Turn haptics on. Resolves to true if samples are now streaming. If they are not, status says why, and haptics start when a controller that can take them connects." },
        { name: "disable", signature: "disable(): void", description: "Turn haptics off. Rumble goes back to the firmware." },
        { name: "tone", signature: "tone(options: HapticToneOptions): HapticTone", description: "A steady tone that plays until stopped." },
        { name: "texture", signature: "texture(options: HapticTextureOptions): HapticTexture", description: "A continuous texture that plays until stopped." },
        { name: "pulse", signature: "pulse(options: HapticPulseOptions): HapticPulse", description: "A short burst. Given a rate, it repeats until stopped." },
      ]}
    />

    <SectionHeading>GripHaptics</SectionHeading>
    <Prose>
      <p>
        One grip's share of the above: <code>tone()</code>,{" "}
        <code>texture()</code> and <code>pulse()</code>, with the same
        options. Enabling, disabling and status belong to the controller as a
        whole, so they are on <code>controller.haptics</code> only.
      </p>
    </Prose>

    <SectionHeading>HapticVoice</SectionHeading>
    <Prose>
      <p>
        What <code>tone()</code>, <code>texture()</code> and{" "}
        <code>pulse()</code> hand back. A voice started while nothing is
        streaming waits and plays once haptics are active, unless it is a
        single pulse, which is over at once.
      </p>
    </Prose>
    <PropertiesTable
      properties={[
        { name: "playing", type: "boolean", description: "True until the voice has stopped, or has finished by itself", readonly: true },
        { name: "done", type: "Promise<void>", description: "Resolves when the voice has stopped, or has finished by itself", readonly: true },
      ]}
    />
    <MethodsTable
      methods={[
        { name: "stop", signature: "stop(options?: { fade?: Milliseconds }): void", description: "Stop the voice. It fades out over 15 ms unless told otherwise, so that it does not click." },
      ]}
    />

    <SectionHeading>Live Values</SectionHeading>
    <Prose>
      <p>
        A setting marked <code>Live</code> takes a value or a function. A
        function is read about fifty times a second while the voice plays,
        and the voice glides between readings. Reading the property gives
        the current value.
      </p>
    </Prose>
    <CodeBlock code={`type Live<T> = T | (() => T);`} />

    <SectionHeading>HapticTone</SectionHeading>
    <CodeBlock
      code={`interface HapticToneOptions {
  frequency: Live<Hertz>;       // pitch. The grips respond from about 30 to 400 Hz
  intensity?: Live<Intensity>;  // strength, 0 to 1. Default 1
}`}
    />
    <PropertiesTable
      properties={[
        { name: "frequency", type: "Live<Hertz>", description: "Pitch of the tone" },
        { name: "intensity", type: "Live<Intensity>", description: "Strength, 0 to 1" },
      ]}
    />

    <SectionHeading>HapticTexture</SectionHeading>
    <CodeBlock
      code={`interface HapticTextureOptions {
  frequency: Live<Hertz>;       // centre of the texture. Lower is coarser
  roughness?: Live<Intensity>;  // 0 is nearly a pure tone, 1 is broad and gritty. Default 0.5
  variation?: Intensity;        // how much it wanders in strength and pitch. Default 0
  intensity?: Live<Intensity>;  // strength, 0 to 1. Default 1
}`}
    />
    <PropertiesTable
      properties={[
        { name: "frequency", type: "Live<Hertz>", description: "Centre of the texture" },
        { name: "roughness", type: "Live<Intensity>", description: "How far the texture spreads around its frequency, 0 to 1" },
        { name: "intensity", type: "Live<Intensity>", description: "Strength, 0 to 1" },
        { name: "variation", type: "Intensity", description: "How much the texture wanders by itself, 0 to 1" },
      ]}
    />

    <SectionHeading>HapticPulse</SectionHeading>
    <CodeBlock
      code={`interface HapticPulseOptions {
  frequency: Live<Hertz>;       // pitch of the burst. Lower is a thud, higher is a tick
  duration: Milliseconds;       // how long one burst lasts
  intensity?: Live<Intensity>;  // strength, 0 to 1. Default 1
  roughness?: Live<Intensity>;  // 0 is a clean tone, above that a band of noise. Default 0
  attack?: Milliseconds;        // time to reach full strength. Default: as quick as possible
  delay?: Milliseconds;         // wait before the first burst. Default 0
  rate?: Live<Hertz>;           // bursts per second. Leave out for a single burst
  variation?: Intensity;        // how uneven the repeats are: 0 a metronome, 1 rain. Default 0
}`}
    />
    <PropertiesTable
      properties={[
        { name: "frequency", type: "Live<Hertz>", description: "Pitch of the burst. Read when each burst starts" },
        { name: "intensity", type: "Live<Intensity>", description: "Strength, 0 to 1. Read when each burst starts" },
        { name: "roughness", type: "Live<Intensity>", description: "What the burst is made of. Read when each burst starts" },
        { name: "rate", type: "Live<Hertz> | undefined", description: "Bursts per second, or undefined for a pulse that plays once. A rate of 0 parks it" },
        { name: "duration", type: "Milliseconds", description: "How long one burst lasts" },
        { name: "attack", type: "Milliseconds | undefined", description: "How long a burst takes to reach full strength" },
        { name: "variation", type: "Intensity", description: "How uneven the repeats are, 0 to 1" },
      ]}
    />

    <SectionHeading>HapticsStatus</SectionHeading>
    <CodeBlock
      code={`enum HapticsStatus {
  Disabled = "disabled",          // enable() has not been called, or disable() has
  Active = "active",              // samples are streaming to the controller
  Disconnected = "disconnected",  // enabled, and waiting for a controller
  Unsupported = "unsupported",    // enabled, but this connection cannot carry haptics yet
  Failed = "failed",              // enabled, but the stream stopped after an error
}`}
    />

    <SectionHeading>Example</SectionHeading>
    <CodeBlock
      code={`if (await controller.haptics.enable()) {
  const road = controller.haptics.texture({
    frequency: () => 70 + car.speed * 110,
    intensity: () => car.speed * surface.bumpiness,
  });

  car.on("curb", (side: "left" | "right") => {
    controller[side].haptics.pulse({ frequency: 45, duration: 140 });
  });

  car.on("parked", async () => {
    road.stop({ fade: 300 });
    await road.done;
    controller.haptics.disable();
  });
}`}
    />
  </ApiPage>
);

export default HapticsRefPage;
