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
import { MuteLedDiagnostic } from "../../components/diagnostics/MuteLedDiagnostic";

const MuteLedPage: React.FC = () => (
  <FeaturePage
    title="Mute LED"
    subtitle="Orange LED below the touchpad with software-controllable modes."
  >
    <Prose>
      <p>
        The mute LED is the small orange indicator next to the mute button.
        It normally shows whether the microphone is muted. The host sets
        both the light and the mute, so you can drive the light yourself
        with{" "}
        <Link to="/api/mute"><code>mute.setLed()</code></Link>: on, pulsing,
        or off, whatever the microphone is doing.
      </p>
    </Prose>

    <DemoLabel>Override the LED mode or press the mute button on your controller</DemoLabel>
    <MuteLedDiagnostic />

    <HardwareNote>
      An override lasts until the next press of the mute button. On Linux
      the kernel&apos;s DualSense driver sets the LED again on every press,
      so re-send your override if you want to keep it. The{" "}
      <code>ledMode</code> value does not follow those presses.
    </HardwareNote>

    <SectionHeading>Overriding the LED</SectionHeading>
    <Prose>
      <p>
        Use the{" "}
        <Link to="/api/enums"><code>MuteLedMode</code></Link> enum to set the
        LED to a specific mode. Call <code>resetLed()</code> to stop
        overriding it. The light then stays as it is until the host next
        sets it.
      </p>
    </Prose>
    <CodeBlock
      code={`import { MuteLedMode } from "dualsense-ts";

controller.mute.setLed(MuteLedMode.On);    // solid orange
controller.mute.setLed(MuteLedMode.Pulse); // slow pulse
controller.mute.setLed(MuteLedMode.Off);   // force off

// Stop overriding
controller.mute.resetLed();`}
    />

    <SectionHeading>Microphone Privacy</SectionHeading>
    <Prose>
      <p>
        The mute button does not mute the microphone by itself. It is an
        input, and the host decides what a press does. Sony&apos;s Linux
        driver says so in its source: the driver is expected to read the
        button and mute or unmute the microphone at the hardware level.
      </p>
      <p>
        On Linux that driver handles every press. It toggles the mute and
        the LED, and it keeps doing so while your application is connected.
        We have only measured Linux. Where no system driver handles the
        button, a press does nothing until an application acts on it.
      </p>
      <p>
        <code>dualsense-ts</code> does not write the mute until you set an
        audio mute or a power save flag, so connecting does not unmute a
        microphone the user muted. To mute it yourself, call{" "}
        <Link to="/outputs/audio"><code>audio.muteMicrophone()</code></Link>.
        It sets the same flag the Linux driver does.
      </p>
      <p>
        Someone who has pressed mute expects not to be heard. If your
        application records from the controller&apos;s microphone, stop
        recording while{" "}
        <code>mute.status</code> is set, and unmute only when the user asks
        for it. If you take over the LED, keep it truthful: a dark light
        over a live microphone misleads the person holding the controller.
      </p>
    </Prose>
    <CodeBlock
      code={`// Stop capturing while the controller reports a mute
controller.mute.status.on("change", ({ state }) => {
  if (state) pauseRecording();
  else resumeRecording();
});

// Mute the microphone from your application
controller.audio.muteMicrophone(true);`}
    />
    <HardwareNote>
      Firmware versions differ here. On a controller with 2025 firmware,
      over USB, the mute that <code>audio.muteMicrophone()</code> sets
      silenced the microphone completely, <code>mute.status</code> followed
      it, and the light went out when the mute was cleared. Issue 705
      reports that <code>setLed()</code> has no visible effect on that
      firmware. On a controller with 2020 firmware, over Bluetooth,{" "}
      <code>setLed()</code> alone changed <code>mute.status</code> while
      the microphone stayed live.
    </HardwareNote>

    <SectionHeading>Mute Status</SectionHeading>
    <Prose>
      <p>
        The mute state the controller reports is available as{" "}
        <code>mute.status</code>, a{" "}
        <Link to="/api/momentary"><code>Momentary</code></Link> input. It
        changes when the host mutes or unmutes the microphone, which on
        Linux happens on every press of the button.
      </p>
    </Prose>
    <HardwareNote>
      Read <code>mute.status.state</code>, not the LED, to learn whether
      the user has muted. It is the controller&apos;s report and not proof
      of silence: on older firmware it can follow the LED (see above). If
      it matters that nothing is recorded, stop capturing in your own
      audio path as well.
    </HardwareNote>
    <CodeBlock
      code={`// True when the microphone is muted
controller.mute.status.state; // boolean

// React to mute changes
controller.mute.status.on("change", ({ state }) => {
  console.log(state ? "Muted" : "Unmuted");
});`}
    />

    <SectionHeading>Mute Button</SectionHeading>
    <Prose>
      <p>
        The mute button itself is a standard{" "}
        <Link to="/api/momentary"><code>Momentary</code></Link> input. You
        can listen for physical presses independently of the mute state:
      </p>
    </Prose>
    <CodeBlock
      code={`controller.mute.on("press", () => {
  console.log("Mute button pressed");
});

controller.mute.on("release", () => {
  console.log("Mute button released");
});`}
    />
  </FeaturePage>
);

export default MuteLedPage;
