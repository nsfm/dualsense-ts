# DualSense Haptics

Research notes on how the DualSense's grip actuators are driven, and what it would take for `dualsense-ts` to offer waveform haptics in addition to rumble. Measurements were taken on 2026-12-02 and 2026-12-03 on two controllers, one on launch firmware and one built in 2025; section 8 describes the method and its limits. Where the two differ, the text says so. Bluetooth was explored in depth on the older controller, and the main results were then checked on the newer one.

Every claim below is either **measured** here or **reported** by another project. The two are kept apart, and section 9 lists the sources.

## Summary

Games on the PS5 do not send "rumble at 40%". They stream a waveform to each grip, the same way they stream audio to the speaker. The controller exposes that path to a host in two different ways depending on the connection:

| | USB | Bluetooth |
|---|---|---|
| **How the waveform travels** | Channels 3 and 4 of the controller's USB sound card (48 kHz, 16-bit) | HID output report `0x32` (3 kHz, 8-bit) |
| **Node.js** | Works (measured), through an audio output library | Works (measured), through `node-hid` |
| **Browser** | Chrome on Linux cannot reach channels 3 and 4 unless the user changes their audio configuration (measured both ways). Windows and macOS not tested | Works (measured) in Chrome on Linux, through WebHID |

Four findings shape everything else:

1. What the library calls rumble is the firmware playing a fixed tone through the same two actuators. One flag bit selects between that and the waveform path. Up to 6.15.117 the library set it on connect, which silenced waveform haptics on both transports; pull request 804 changes that.
2. Over Bluetooth, one byte in each report sets how much audio the controller queues before it plays. Latency from first report to first movement ranges from about 20 ms to about 190 ms depending on that byte.
3. Over USB the firmware does not check the report ID. Bluetooth-format reports sent down the cable are applied as settings.
4. A Bluetooth link that is idling cannot carry one report per block. Sending two blocks per report keeps up.

The same reports also carry sound for the controller's speaker and bring back its microphone, as Opus, so audio is possible over Bluetooth without a sound card. Section 4 covers that.

---

## 1. The Actuators

There are two actuators, one in each grip, generally described as voice coil actuators. The measurements agree with that description: each one reproduces whatever frequency it is sent, and nothing in the controller behaves like an eccentric rotating mass.

Response to a half-scale sine, measured with the controller's own accelerometer, once over USB audio and once over Bluetooth. Each column is relative to that controller's response at 100 Hz in the same recording, because absolute strength does not compare between recordings (see section 8).

| Frequency | Older (BDM-010), USB | Older, Bluetooth | Newer (BDM-040), USB | Newer, Bluetooth |
|---|---|---|---|---|
| 30 Hz | 0.09 | 0.06 | 0.41 | 0.46 |
| 40 Hz | 0.53 | 0.59 | 1.05 | 0.89 |
| 55 Hz | 2.16 | 1.88 | 2.24 | 2.43 |
| 70 Hz | 1.52 | 1.42 | 1.68 | 1.99 |
| 85 Hz | 1.12 | 1.17 | 1.16 | 1.31 |
| 100 Hz | 1.00 | 1.00 | 1.00 | 1.00 |
| 140 Hz | 0.52 | 0.60 | 0.53 | 0.65 |
| 180 Hz | 0.20 | 0.32 | 0.35 | 0.42 |
| 230 Hz | 0.04 | 0.14 | 0.09 | 0.32 |
| 290 Hz | noise floor | 0.05 | 0.09 | 0.22 |
| 360 Hz | noise floor | 0.01 | 0.26 | 0.20 |

Both controllers resonate near 55 Hz and have the same shape from there to 140 Hz. The newer one has several times more output at 30 Hz and keeps responding up to at least 360 Hz, where the older one has almost nothing. Its range also seemed broader by feel.

The upper rows need care. The accelerometer was sampled 250 times a second over USB and about 320 times a second in the Bluetooth recordings, so tones above half those rates alias and their size is uncertain. The difference between the controllers is still trustworthy: the two sampling rates fold a given tone onto different apparent frequencies, and the newer controller reads higher in both.

When a drive signal stops, the grip rings down at its resonant frequency for 60 to 80 ms.

A full-scale 60 Hz tone over Bluetooth measured 1.3 to 1.7 g RMS at the sensor. Full left rumble, which is itself a tone near 60 Hz, measured 1.2 g in a different recording, so the two are of the same order.

---

## 2. Rumble Emulation and the Mode Bit

### What rumble is

The two rumble intensity bytes in the output report (bytes 3 and 4) do not drive motors. The firmware synthesises a tone on the actuators and uses the byte as its amplitude.

| Command | Shake | Frequency seen by the accelerometer |
|---|---|---|
| Left rumble at 1.0 | 339× | about 60 Hz |
| Right rumble at 1.0 | 61× | about 120 Hz |

The "heavy left motor, light right motor" feel is an imitation of the DualShock 4's two motors. The left tone sits on the actuator's resonance, which is why it is so much stronger.

### The mode bit

The first flags byte of the output report (byte 1 over USB) carries two bits that the Linux driver names `COMPATIBLE_VIBRATION` (bit 0) and `HAPTICS_SELECT` (bit 1). In this library they are `CommandScopeA.HapticRumble` and `CommandScopeA.PrimaryRumble`.

Bit 1 is not a "this field is valid" flag like its neighbours. It selects which source owns the actuators, and it is evaluated on every output report:

| Bit 1 in the most recent report | Rumble bytes | Waveform haptics |
|---|---|---|
| Set | Played | Muted |
| Clear | Ignored | Played |

Measured over USB by sending hand-built reports and then playing a burst into audio channel 3:

| Last report sent | Audio burst |
|---|---|
| No flags | 66× |
| Bit 0 only | 66× |
| Bit 1 only | 1× (silent) |
| No flags | 66× |
| Bits 0 and 1, the value `setRumble` sends | 1× (silent) |
| Nothing further for 16 seconds | still silent |

The newer controller gave the same pattern, value for value. The same holds over Bluetooth for report `0x32` (94× after an empty state report, 1.4× after one with bits 0 and 1, 76× after another empty one). The selection does not time out.

Two other drivers describe the bit the same way. SDL's DualSense driver sets it with the comment "Disable audio haptics" and notes that "Leaving emulated rumble bits off will restore audio haptics". The Linux driver's comment where it sets the bit is "Select classic rumble style haptics and enable it."

### Two rumble methods

Later firmware added a second rumble method, selected by bit 2 of the third flags byte (`COMPATIBLE_VIBRATION2` in the Linux driver). Linux uses it from update version 2.21 and SDL from 2.24, and both always use it on the DualSense Edge. The library uses the older flag on every controller.

Left rumble at a value of 200, requested each way, alone and then with a 100 Hz audio burst on top:

| Request | Older controller (update 2.04) | Newer controller (update 6.30) |
|---|---|---|
| Older flag (bit 0), mode bit clear | No rumble, audio plays | No rumble, audio plays |
| Older flag with the mode bit | Rumble from the second report onward, audio muted | Rumble from the first report (191×), audio muted |
| Newer flag, mode bit clear | No rumble, audio plays | No rumble, audio plays |
| Newer flag with the mode bit | No rumble | Rumble from the first report (91×), audio muted |

What holds on both:

- Rumble needs the mode bit, whichever flag requests it.
- Rumble and waveform haptics are exclusive. With the mode bit clear, rumble bytes produce nothing. With it set, audio produces nothing.

What differs:

- On the older firmware the first report that switches into rumble mode does not start the tone, and a second report does. The newer firmware starts on the first report. See the next section.
- The newer method is about half as strong for the same value and has a richer spectrum. SDL halves its values on the older method to match.

### Starting and stopping a rumble

Measured on 2026-12-03 with hand-built state reports, the older controller over Bluetooth and the newer one over USB. Times run from the write to the envelope crossing a threshold, so the Bluetooth figures include the link.

**Starting.** A rumble becomes measurable about 55 ms after its report over USB and 60 to 80 ms over Bluetooth. On the older firmware that only holds if the controller is already in rumble mode:

| One rumble report, left motor at 200 | Older controller (2.04) | Newer controller (6.30) |
|---|---|---|
| Controller already in rumble mode | Starts, 3 of 3 | Starts, 3 of 3 |
| Controller on the waveform path | Never starts, 0 of 3 | Starts, 3 of 3 |

The older firmware switches modes on one report and acts on motor values from the next. What has to arrive first is the mode bit:

| Report sent immediately before the rumble report (2.04, from the waveform path) | Rumble starts |
|---|---|
| None | 0 of 3 |
| Mode bit alone (`flag0 = 0x02`) | 3 of 3 |
| The same rumble report | 3 of 3 |
| Rumble flags with zero motors | 3 of 3 |
| Older rumble flag alone (`flag0 = 0x01`) | 0 of 3 |

The two reports can be written back to back. In a longer run of the shortest rumble the library can make (motors on for one 33 ms tick, then zeros), the mode bit sent immediately ahead worked 160 times out of 160, across idle, fast and changing link speeds, and the pulses were as strong as when the controller was already in rumble mode. Gaps of 3, 8, 16 and 33 ms between the two made no difference. SDL's DualSense driver sends the same thing, a report with only the mode bit, when a rumble starts from zero.

**Stopping.** After 600 ms of rumble, three repeats on each controller:

| Stop | Older controller | Newer controller |
|---|---|---|
| Rumble flags with zero motors, once | Quiet after 312 to 320 ms | 323 to 328 ms |
| The same, resent every 33 ms for half a second | 310 to 322 ms | 323 to 327 ms |
| A report with no rumble flags | 127 to 146 ms | 139 to 156 ms |
| Zero motors, then a report with no rumble flags 100 ms later | 228 to 249 ms | 231 to 248 ms |

Zeroed motors in rumble mode are faded out by the firmware over about a third of a second, like a motor spinning down. Leaving rumble mode cuts the tone, and cuts a fade that is still running. Resending the zeros does not change the fade. A one-tick pulse measured the same whether it was followed by zeros once or by zeros on every tick.

SDL stops a rumble by leaving the rumble bits off, which is the cut. The Linux driver sends zeroed motors with the flags, which is the fade.

**Timeout.** The firmware stops a rumble by itself 5.0 s after the last rumble report. Both controllers were quiet 5.3 s after it, fade included. The controller stays in rumble mode after that.

### Consequence for the library

Up to 6.15.117, `DualsenseHID.setRumble` always set bits 0 and 1, and `Dualsense` called it with zeros on connect and again with every trigger effect change. So the library selected rumble mode as soon as it attached, and waveform haptics stayed silent until some later output report happened to go out without rumble pending. A haptic burst was silent on both controllers after the library attached, after a rumble had ended, and after a trigger effect change.

The same code had a second effect on the older firmware. Any report without the rumble flags, such as a light bar change, takes the controller out of rumble mode, and the next rumble then loses its first report. Through the public API, one-tick rumbles sent 300 ms after a light bar change played 0 times out of 48.

Pull request 804 changes the output loop to send the rumble flags only while a rumble is active or fading, to leave rumble mode half a second after it stops, and to send the mode bit in a report of its own before the first rumble report. With it, the three haptic bursts played on both controllers, the one-tick rumbles after a light bar change played 45 times out of 45, and the fade measured the same as before. A rumble left running by an earlier session still stops when the library attaches, because the first report it sends carries no rumble flags.

Plain one-tick rumbles failed now and then with both versions (1 of 42 before, 2 of 47 after). Each traced miss fell on a gap in the Bluetooth link's exchange schedule, which delivers the "on" and "off" reports together.

### The power save byte also mutes haptics

The power save control byte (byte 10, enabled by bit 1 of the second flags byte) includes haptics mute and disable bits. When one is set, waveform haptics are silent, and a report with no flags does not clear it. Clearing it takes a report with the power save enable flag set and the byte zeroed.

### The DSP test tone is the speaker

The lower-pitched DSP test tone (`startTestTone("speaker", "100hz")`) makes the controller vibrate slightly. It measured 3× resting at about 88 Hz, on a single accelerometer axis, with no response on the gyroscope. Both actuators always register on the gyroscope. The vibration comes from the speaker cone moving the shell.

The tone is the same whichever source owns the actuators. Played on the older controller over Bluetooth with the controller in rumble mode and then on the waveform path, the 100 Hz tone read 10.9× and 10.7× in one recording, at 88 Hz, with the gyroscope quiet both times. The 1 kHz tone read at the noise floor both times. So the test tones do not reach the actuators and the mode bit does not change them.

The tone is started and stopped with feature reports. On that link a feature report took 45 to 53 ms while it idled and 6 to 9 ms in its fast state. Starting a tone takes two, so a stop sent from a short timer can reach the controller before the start. Sent asynchronously, as a browser sends them, a 25 ms tone stopped by a timer was left playing 5 times out of 5.

---

## 3. USB: Haptics as Audio

### The audio device

Over USB the controller is a USB Audio Class device as well as a HID device:

| Direction | Channels | Format | Rate |
|---|---|---|---|
| Playback | 4 (front left, front right, rear left, rear right) | 16-bit signed | 48 kHz |
| Capture | 2 | 16-bit signed | 48 kHz |

| Playback channel | Destination |
|---|---|
| 1, 2 | Speaker or headphone jack |
| 3 | Left grip actuator |
| 4 | Right grip actuator |

Measured with a half-scale 100 Hz sine, one second per channel:

| Channel | Older controller | Newer controller | Felt in the hand |
|---|---|---|---|
| 3 | 49× | 63× | yes |
| 4 | 32× | 90× | yes |
| 1 and 2 | 0.9× | 1.1× | no |

The accelerometer saw a clean 100 Hz in every case. The two sides shake along different axes, so they can be told apart from the motion data alone.

The audio device's name differs between the two: the older one enumerates as "Wireless Controller" and the newer as "DualSense Wireless Controller". `DUALSENSE_AUDIO_LABELS` in `src/audio.ts` matches both.

### Volume

Two volume controls sit between an application and the actuators, and they behave differently.

| Control | Effect on haptics |
|---|---|
| The device's own hardware volume (ALSA `PCM Playback Volume`) | None. Values of 40, 80 and 100 gave the same shake |
| The desktop audio server's volume for the device (PipeWire) | Scales haptics. At 40% the burst was barely detectable (1.6×). At 100% it matched direct ALSA output (65×) |

An application that plays through the system audio stack, which includes every browser, has its haptics scaled by the user's volume slider for the controller.

On the test machine, PipeWire also made the controller the default output device when it was plugged in.

### USB HID cannot carry haptics

The USB HID descriptor declares a single output report, `0x02`. There is no HID path to the actuators over USB apart from the rumble bytes.

> **Do not send Bluetooth-format reports over USB.** The firmware ignores the report ID on USB and treats every 64-byte packet on the output endpoint as a state report.

This was confirmed directly: an ordinary rumble command sent under report ID `0x32`, and again under `0x7F`, rumbled exactly as it does under `0x02` (311× and 314×).

A 142-byte report `0x32` is therefore consumed as three packets, each applied as settings, with the PCM samples landing in the flags and value bytes. In testing this set a haptics mute bit in the power save byte and wrote arbitrary values to the LEDs, trigger effect and audio settings.

---

## 4. Bluetooth: Haptics over HID Report 0x32

Over Bluetooth there is no audio device. The waveform travels in an HID output report.

### Output reports in the Bluetooth descriptor

| Report ID | Payload bytes |
|---|---|
| `0x31` | 77 |
| `0x32` | 141 |
| `0x33` | 205 |
| `0x34` | 269 |
| `0x35` | 333 |
| `0x36` | 397 |
| `0x37` | 461 |
| `0x38` | 525 |
| `0x39` | 546 |

`0x31` is the state report the library already sends. `0x32` is the smallest report that fits a block of haptic samples. `0x36` and `0x39` also carry audio for the speaker; see the end of this section.

### Sample format

- Signed 8-bit PCM
- Two channels, interleaved left then right
- 3000 frames per second
- 32 frames (64 bytes) per block, which is 10.667 ms of audio

A sine sent in this format came out as a clean tone, with the second harmonic at about 3% of the fundamental.

48 kHz divides by 3 kHz exactly, so audio produced at 48 kHz converts by filtering and keeping every sixteenth frame. 512 frames at 48 kHz is one block.

### Report layout

Two framings were tested. Both work on both controllers. They differ in the length of the configuration sub-packet and therefore in where the samples start.

A sub-packet begins with a header byte and a length byte. The low six bits of the header are the packet type. Both reference implementations set bit 7. The compact framing sets bit 6 on the haptics packet when the report carries two blocks.

**Compact framing** (from chiaki-ng, which credits DS5Dongle):

| Byte | Value | Meaning |
|---|---|---|
| 0 | `0x32` | Report ID |
| 1 | `seq << 4` | 4-bit sequence number, incremented per report |
| 2 | `0x91` | Configuration sub-packet (`0x11`, bit 7 set) |
| 3 | `4` | Its length |
| 4 | `0x66` | Flags. chiaki-ng notes that bit 5 applies the buffer length and that bit 0 would make the controller stream its microphone. Neither was verified here |
| 5 | pre-roll | Buffer length, see below |
| 6 | pre-roll | Buffer length again |
| 7 | counter | Incremented by the number of blocks sent |
| 8 | `0x92`, or `0xD2` for two blocks | Haptics sub-packet (`0x12`, bit 7 set, bit 6 for two blocks) |
| 9 | `64` | Bytes per block |
| 10–73 | samples | First block |
| 74–137 | samples | Second block, when present |
| 138–141 | CRC-32 | Little-endian |

**Long framing** (from SAxense):

| Byte | Value | Meaning |
|---|---|---|
| 0 | `0x32` | Report ID |
| 1 | `0` | Not incremented |
| 2 | `0x91` | Configuration sub-packet |
| 3 | `7` | Its length |
| 4 | `0xFE` | Flags |
| 5–8 | `0` | |
| 9 | pre-roll | SAxense sends `0xFF` |
| 10 | counter | Incremented per report |
| 11 | `0x92` | Haptics sub-packet |
| 12 | `64` | Bytes per block |
| 13–76 | samples | One block |
| 77–137 | unused | |
| 138–141 | CRC-32 | Little-endian |

The checksum is the one report `0x31` uses: a standard CRC-32 over the byte `0xA2` followed by report bytes 0 to 137. The library's `computeBluetoothReportChecksum` implements the same algorithm but is fixed at the 74-byte length of report `0x31`.

### Pacing

One block lasts 10.667 ms, so a single-block stream is 93.75 reports per second and a two-block stream is 46.9. Node's timers held the single-block pace with a median interval of 10.67 ms and a 99th percentile of 10.81 ms.

### Send two blocks per report

Whether a stream keeps up with real time depends on how often the Bluetooth link gives the host a turn, and that changed during testing (see the last item of section 7). When the controller was delivering about 75 input reports a second, a turn came roughly every 13.5 ms, which is less often than one report per 10.667 ms.

The same two-second tone, sent each way while the link was in that state:

| Framing | Older controller played it in | Newer controller played it in |
|---|---|---|
| One block per report | 2.60 s | 2.60 to 2.64 s |
| Two blocks per report | 2.04 s | 2.08 s |

With one block per report the controller receives audio at about three quarters of real time. The queue keeps running dry, and each time it does the controller waits for a full pre-roll before it resumes, so the effect comes out stretched and broken up. With two blocks per report it plays on time. The few hundredths of a second over two seconds are the grip ringing down.

When the link was delivering several hundred input reports a second, one block per report kept up as well. An implementation cannot rely on that.

### The pre-roll byte sets the latency

The controller does not play a block when it arrives. It queues audio until it holds a set amount, then starts. The pre-roll byte sets that amount.

Time from the first report of a stream to the first movement of the grip, starting from an empty queue. The first three columns are the older controller.

| Pre-roll byte | Long framing (byte 9) | Compact framing (bytes 5 and 6) | Compact, two blocks per report | Newer controller, compact |
|---|---|---|---|---|
| 0 | | 7 ms | | silent |
| 8 | 2 ms | | | |
| 16 | 22 ms | 23 ms | | about 20 ms |
| 32 | 19 ms | 33 ms | 23 ms | about 45 ms |
| 48 | 42 ms | 41 ms | 58 ms | about 45 ms |
| 64 | 52 ms | 52 ms | 59 ms | 53 ms |
| 96 | | 92 ms | | 77 ms |
| 128 | 124 ms | 117 ms | | 129 ms |
| 255 | 178 ms | | | |

> **A pre-roll of 0 is not portable.** The older firmware starts playing at once. The newer firmware plays nothing at all, however many reports follow. Always send a non-zero value.

The newer controller's figures are coarser, because its firmware reports motion less often over Bluetooth (see section 8).

The values fit reading the byte as a duration in milliseconds, at three frames per millisecond: a setting of 64 starts playback once 192 frames are queued, which is six single-block reports, and the sixth is sent 53 ms after the first. The effect stops growing near 192 ms. This reading is an inference from the table above and has not been confirmed any other way.

With the pre-roll at 255, counting reports gave the same picture: 12, 16 and 17 reports from an empty queue produced nothing, and 18 reports (576 frames, 192 ms) started playback 187 ms after the first one was sent.

Once a stream is running, the latency from sending a sample to feeling it stays near the pre-roll. At 255 it measured between 222 and 250 ms across nine bursts in a continuous stream.

### Queue behaviour

- Reports that do not reach the pre-roll never play, and they do not expire. Seventeen unplayed reports sat for more than a second and then played ahead of the next burst.
- Once playback starts, the controller plays everything queued and stops when the queue is empty. It plays exactly what was sent. The only movement after that is the grip ringing down.
- An effect shorter than the pre-roll needs silence appended to reach it, or the stream needs to be kept running.

### Tolerance to a badly behaved sender

A continuous tone at a pre-roll of 48, compact framing, one block per report, measured while the link was in its faster state:

| Sender behaviour | Result |
|---|---|
| Steady pacing | No dropouts |
| Send times jittered by up to ±8 ms | No dropouts |
| Send times jittered by up to ±20 ms | No dropouts (longest dip 10 ms) |
| One report in twenty never sent | Gaps, the longest 96 ms |

Irregular timing is absorbed by the queue. Missing audio is not: each skipped report drains the queue by 10.667 ms, and when it empties the controller stops and waits for a full pre-roll again. A sender should always send a block on schedule, silent if it has nothing else.

### Interaction with state reports

- A state report (`0x31`) with the rumble mode bit set mutes the stream. See section 2. On the newer controller the same test read 47×, then 1.4× muted, then 46×.
- A state report that only changes the light bar, sent in the middle of a stream, did not disturb it on either controller.
- While a single-block stream was running, input reports arrived at about 694 per second instead of 783.

### Speaker audio in the same reports

The README says there is no audio transport over Bluetooth. That is true of the operating system, which gets no sound card. It is not true of the controller. The console sends speaker audio through the same family of HID reports, and so can a host.

The layout and the codec settings in this part are from DS5Dongle. What was checked here follows them.

Two reports carry a haptics block followed by an audio block:

| Byte | `0x36`, 398 bytes, one frame of each | Byte | `0x39`, 547 bytes, two frames of each |
|---|---|---|---|
| 0 | `0x36` | 0 | `0x39` |
| 1 | `seq << 4` | 1 | `seq << 4` |
| 2–3 | `0x91`, length `7` | 2–3 | `0x91`, length `6` |
| 4 | Flags `0xFE` | 4 | Flags `0x7E` |
| 5–9 | Buffer length, five times | 5–8 | Buffer length, four times |
| 10 | Counter, +1 per report | 9 | Counter, +2 per report |
| 11–12 | `0x92`, `64` | 10–11 | `0xD2`, `64` |
| 13–76 | Haptics block | 12–139 | Two haptics blocks |
| 77–78 | `0x93`, `200` | 140–141 | `0xD3`, `200` |
| 79–278 | One Opus frame | 142–541 | Two Opus frames |
| 394–397 | CRC-32 | 543–546 | CRC-32 |

- Bit 0 of the flags byte asks the controller to stream its microphone. It is clear in the values above.
- DS5Dongle labels only the last of the repeated bytes as the buffer length and treats the others as guesses. That agrees with the pre-roll measurements above, where the last one (byte 9 in the seven-byte form) set the latency.
- An audio block tagged `0x16` in place of `0x13` (so `0x96` or `0xD6`) is reported to go to the headphone jack.

The audio is Opus: 48 kHz, stereo, 10 ms frames, constant bitrate at 160 kbit/s, which makes every frame exactly 200 bytes. The controller consumes one frame per 10.667 ms, in step with the haptics blocks, so 480 samples are played over the time 512 would normally take. DS5Dongle resamples 51.2 kHz to 48 kHz before encoding to keep the pitch right.

A state report sets the speaker volume and preamp first. Other projects also set the output path to speaker there, but over Bluetooth that setting turned out not to matter (see below).

What was checked, on the older controller:

| Test | Result |
|---|---|
| Three beeps, encoded with ffmpeg's libopus and sent from Node.js in `0x39` while the link was in its faster state | Heard clearly |
| The same in `0x39` while the link was idling | Heard, with no crackle reported |
| The same in `0x36`, one frame per report, while the link was idling | Heard, but crackly and uneven |
| A five-note tune encoded by Chrome's WebCodecs and sent from a headless tab over WebHID in `0x39` | Heard, 98 reports sent, none failed |
| A 1000 Hz beep, picked up by the controller's own microphone | Measured at 999.8 to 1000.1 Hz, more than 45 dB above the noise in that band |
| A 90 Hz tone | Not audible, and no movement on the accelerometer. The speaker path does not reproduce it |

The crackle with one frame per report is consistent with the link limit described in "Send two blocks per report" above.

The beep was synthesised for a playback rate of 45 kHz, on the assumption that one 480-sample frame is played every 10.667 ms. It came back at the intended pitch, which supports that assumption.

Both encoders produce the right frames without special handling:

| Encoder | Settings | Output |
|---|---|---|
| ffmpeg | `-c:a libopus -application lowdelay -frame_duration 10 -b:a 160k -vbr off` | 455 of 455 frames were 200 bytes, first byte `0xF4` |
| Chrome WebCodecs `AudioEncoder` | `codec: "opus"`, `bitrateMode: "constant"`, `bitrate: 160000`, `opus: { frameDuration: 10000, application: "lowdelay" }` | 201 of 201 frames were 200 bytes, first byte `0xF4` |

### The block tag chooses the output, not the routing setting

The audio control byte in the state report has output path bits (headphone, headphone mono, split, speaker), which the library exposes as `AudioOutput`. Over Bluetooth they did not decide where streamed audio went. The tag on the audio block did.

A 1000 Hz beep, with the microphone listening for it at the speaker:

| Audio block tag | Output path setting | Level at the microphone |
|---|---|---|
| Speaker (`0x13`) | Speaker | −13 dB |
| Speaker | Headphone | −18 dB |
| Speaker | Headphone mono | −9 dB |
| Speaker | Split | −5 dB |
| Headphone (`0x16`) | Speaker | −64 dB (noise) |
| Headphone | Headphone | −63 dB (noise) |
| Headphone | Split | −64 dB (noise) |

Speaker-tagged audio played from the speaker under every setting, and headphone-tagged audio never did. Nothing was plugged into the jack, so where the headphone-tagged audio went was not confirmed. The spread among the speaker rows is not meaningful, because microphone frames were being lost on an idling link.

The output path setting is still what routes audio over USB, where the host sends a single stereo stream and the controller decides where it goes.

### The microphone

The microphone comes back over Bluetooth as well. From DS5Dongle's description, confirmed here:

- Bit 0 of the configuration flags in any audio report asks the controller to stream its microphone. A `0x32` report whose configuration block is one byte long (`0x03` on, `0x02` off) does only that.
- Frames then arrive as input reports with ID `0x31`, the same ID as gamepad state. Byte 1 tells them apart: its low nibble is `1` for gamepad state and `2` for a microphone frame. The high nibble is a sequence number.
- A microphone report carries a counter at byte 2 and a 71-byte Opus frame from byte 3: 48 kHz, mono, 10 ms. Every frame began with `0xD4`.

Two things follow for the library:

- A reader that treats every `0x31` input report as gamepad state will misread microphone frames as stick and button data. Input parsing has to check byte 1.
- While the microphone is streaming, byte 55 of the gamepad state reports (the status byte the library reads `MuteLed` from) alternates between two values on consecutive reports. It is steady when the microphone is off.

On an idling link only 23 to 65 microphone frames arrived per second, against the 100 a continuous stream needs, because the link's limited turns are shared with gamepad state.

> **On Linux, enabling the microphone over Bluetooth produces phantom input for the whole desktop.** The kernel's `hid-playstation` driver has the same blind spot: it parses microphone frames as gamepad state. The controller's touchpad is a pointer device, so the result is cursor movement, clicks and middle-click pastes into whatever has focus. This happened during testing. Before requesting the microphone, disable the controller's touchpad in the compositor (in sway, `swaymsg input <identifier> events disabled`) or unbind the driver. Over USB the microphone is an ordinary audio device and none of this applies.

### Mute: the button, the LED and the power save bit

**The mute button does not mute anything by itself.** The Linux driver, written by Sony, says so in a comment: "The driver is expected to read the button state and program the device to mute/unmute audio at the hardware level." On a press it toggles a state of its own and sends two fields: the mute LED byte, and the microphone mute bit in the power save byte. It starts out assuming the microphone is unmuted and never reads the controller's state.

So muting is something the host does. Anything that can send an output report can mute or unmute the microphone, and the light is set by the same party.

With a microphone to listen through, what those two fields do could be measured. Each write was sent alone, the status bit was read, and a beep was played through the speaker to see whether the microphone was live. The two controllers were tested over different connections, so firmware and transport are not separated here.

| Write | Older controller, Bluetooth: status | Microphone | Newer controller, USB: status | Microphone |
|---|---|---|---|---|
| Mute LED on | muted | live | unchanged (live) | live |
| Mute LED off | live | live | live | live |
| Power save microphone mute set | muted | live | muted | digital silence |
| Power save microphone mute clear | live | live | live | live |
| Both set, as the Linux driver sends to mute | muted | live | muted | digital silence |
| Both clear | live | live | live | live |

On the newer controller the power save bit is the mute. The status bit follows it and the microphone delivers exact zeros. The LED byte changes neither. That fits issue 705, where setting only the LED byte had no visible effect on that controller. The light there follows the mute itself: it was seen to go out when a host write cleared the power save bit, with the LED byte left alone. A host can therefore unmute that controller, but not without the light showing it.

On the older controller over Bluetooth, either field changes the status bit and neither stops the microphone stream. The status can say muted while the microphone is live. Its mute light was also seen flickering while the microphone was streaming, which matches the status bit alternating during a stream (see the caveats below).

Button presses, with the Linux driver bound, as it always is on Linux:

| Press | Result | Reading |
|---|---|---|
| Newer controller, USB, driver state unmuted | Status went to muted at once and the microphone went silent. A later host write clearing the power save bit made it live again | The driver sent its mute, and a second host write overrode it |
| Older controller, Bluetooth, driver state muted from an earlier press | No change in status or microphone | The driver sent its unmute, to a controller that test writes had already unmuted |

Consequences for the library:

- On Linux the kernel driver stays bound while the library uses the same device, so two programs write these fields. Up to 6.15.117 the library sent the power save byte on connect. With the microphone mute set beforehand, both controllers reported unmuted once the library had attached. Pull request 804 stops writing the byte until a power save flag or an audio mute is set through the library, and with it both controllers stayed muted.
- The byte carries every flag at once, so the first flag set through the library still writes the microphone mute, as unmuted unless `audio.muteMicrophone()` was called. The library could instead send the mute the controller reports until the caller sets one. That is not decided.
- On macOS and Windows no driver is known to do this, so the mute button may do nothing unless the application acts on it. The library could offer that behaviour.
- Issue 705 is the 1.16.42 firmware on macOS over WebHID: the mute LED cannot be toggled with the LED byte. Setting the power save bit along with the LED byte is the first thing to try.

Caveats on the older controller's results:

- Its status bit is only meaningful straight after a write that changes something. While the microphone streams it alternates on every other report, and when the stream stops it keeps whichever value it last had.
- The first time its microphone was requested it delivered the fixed silence frame (`0xD4 0xFF 0xFE` followed by zeros). It became live after a write that cleared both fields, and never returned to that state. This is unexplained.

Microphone audio was analysed for level and frequency and then deleted.

---

## 5. Platform Support

| Path | Status | Notes |
|---|---|---|
| Bluetooth, Node.js | Measured working | `node-hid`, report `0x32`, no additional dependency |
| Bluetooth, Chrome on Linux | Measured working | Headless Chrome 144 streamed to both controllers with `HIDDevice.sendReport(0x32, …)`, paced by `setTimeout`. See below |
| Bluetooth, Chrome on Windows or macOS | Not tested | |
| USB, Node.js | Measured working | [`node-web-audio-api`](https://github.com/ircam-ismm/node-web-audio-api) 2.3.0 opened the controller by `sinkId`, reported four output channels, and drove each grip (40× and 18×). It ships prebuilt binaries for Linux, macOS and Windows |
| USB, Chrome on Linux | Measured not working by default, working with either workaround | Chrome 144 opens the controller with `new AudioContext({ sinkId })` but reports `destination.maxChannelCount` of 2, so channels 3 and 4 cannot be addressed. The cause and two workarounds are below |
| USB, Chrome on Windows or macOS | Not tested | Chromium's source takes the channel count from the selected device on both, and a third-party page does this with Web Audio and recommends Chrome or Edge |
| USB, Firefox on Linux | Measured working when the controller is the default output | Firefox 160 has no WebHID, but this path does not need it. With the older controller on USB as the system's default output, `destination.maxChannelCount` was 4, and a 100 Hz tone on channel 3 and then channel 4 shook the controller (71× and 43×, with the gyroscope responding both times). With a 4-channel dummy output the two tones arrived on channels 3 and 4 only, and with the stereo speakers as default the count was 2. Firefox takes the count from the default device, where Chrome on Linux takes the server default. It has no `AudioContext.setSinkId`, so a page cannot aim a context at a device that is not the default, and without HID it cannot take the controller out of rumble mode |

### Bluetooth in the browser

A page opened the controller with WebHID and streamed report `0x32` built from the layout in section 4. WebHID lists `0x31` to `0x39` among the device's output reports.

| Run | Reports sent | Failed | Send interval (target, median, worst) | Result |
|---|---|---|---|---|
| Older controller, one block per report | 573 | 0 | 10.67 ms, 10.40 ms, 16.8 ms | Left 92×, right 42×, both 19×, silences at 1× |
| Older controller, two blocks per report | 284 | 0 | 21.33 ms, 21.30 ms, 25.5 ms | Left 94×, right 35×, both 28×, silences at 1× |
| Newer controller, one block per report | 573 | 0 | 10.67 ms, 10.80 ms, 20.3 ms | Played in order but stretched, because the link was idling (see section 4) |

Limits of this test: the tab was headless and in the foreground, so background-tab timer throttling was not exercised. Permission for the device was granted ahead of time in a test profile, so the device chooser was not exercised either.

### Why Chrome on Linux reports two channels

The test page and the Node.js test used the same Web Audio code: oscillators into a `ChannelMergerNode`, with the destination set to discrete channel interpretation. Node.js saw four channels and Chrome saw two.

Chrome's PulseAudio backend does not ask the selected device how many channels it has. `GetPreferredOutputStreamParameters` in `media/audio/pulse/audio_manager_pulse.cc` carries the comment `TODO(tommi): Support |output_device_id|` and takes the channel count from the audio server's default sample specification. On a stock PipeWire or PulseAudio setup that default is stereo, so every output device reports two channels, whatever it really has. The Windows and macOS backends query the device.

This was confirmed by pointing Chrome at a second PulseAudio front-end configured with a four-channel default. Every output device then reported `maxChannelCount` of 4, including the laptop's stereo speakers. With the newer controller on USB, the same page then drove the grips:

| Chrome's audio server default | `maxChannelCount` | Channel 3 | Channel 4 | Channels 1 and 2 |
|---|---|---|---|---|
| Stereo, the stock setting | 2 | cannot be addressed | cannot be addressed | |
| Four channels | 4 | 60× | 160× | 1.0× and 1.2× |

So the routing is already correct from Web Audio to the actuators. The reported channel count is the only thing wrong, and a change to Chrome that asked the selected device for its channel count would be enough to make this work on Linux with no configuration. This is reported upstream as [Chromium issue 592735875](https://issues.chromium.org/issues/592735875).

Until then there are two workarounds. Both are changes to the user's audio configuration, which a web page cannot make.

1. Give the audio server a four-channel default. With PipeWire that is `pulse.default.position = [ FL FR RL RR ]` under `pulse.properties` in a `pipewire-pulse.conf.d` drop-in. This is what the table above tested. It applies to every application and every device, which is its drawback.
2. Create a virtual stereo output whose left and right channels are routed to the controller's channels 3 and 4:

   ```
   pactl load-module module-remap-sink sink_name=dualsense_haptics master=<controller sink> \
     channels=2 channel_map=front-left,front-right \
     master_channel_map=rear-left,rear-right remix=no
   ```

   An ordinary stereo file played into it measured 58× on the left grip for the left channel and 151× on the right grip for the right. Any stereo-only program can use this, which makes it useful outside the browser too. It leaves everything else alone.

A page can detect the situation by checking `maxChannelCount` and can then say so. For a browser user on Linux who does not want to change their audio setup, Bluetooth is the path that works.

Two more details affect the browser path over USB on every platform:

- Browsers only reveal the labels of audio output devices to pages that hold microphone permission, so finding the controller by name means asking for the microphone.
- System volume scales the result. See section 3.

---

## 6. Requirements for an Implementation

These follow from the measurements. The first three items under output report handling shipped in 6.16.0 (pull request 804). The Bluetooth sender, a synth to feed it and rumble through the haptics path are in pull request 808, which is a draft; what it measured is at the end of this section. USB and audio over Bluetooth are not implemented.

**Output report handling**

1. Stop setting the rumble mode bit when both rumble values are zero. When rumble returns to zero, let the fade finish and then send one report with the bit clear so the waveform path is selected again.
2. Do not send rumble on connect. Send a report without the rumble flags, which stops a rumble left running.
3. Send the mode bit in a report of its own before the first rumble report, for firmware that ignores motor values in the report that switches modes.
4. Treat rumble and waveform haptics as mutually exclusive at any instant. This held on both firmware versions tested. A waveform effect that has to start while a rumble is fading should leave rumble mode first and accept the cut.
5. Account for the haptics bits in the power save byte, since they silence both paths and survive an empty report.
6. Decide whether to use the newer rumble method on firmware that has it. Both methods work there, with different strength and character, so switching would change how existing rumble feels.

**Bluetooth sender**

1. Build report `0x32` in the compact framing and generalise the checksum helper to arbitrary lengths.
2. Send two blocks per report, one report every 21.333 ms, and keep sending while a stream is open. Send silence when there is nothing to play. One block per report falls behind on an idling link.
3. Expose the pre-roll as a latency setting, and never send 0. 48 was robust in testing.
4. Pad effects that are shorter than the pre-roll.
5. Never send this report when the controller is connected by USB.

**Audio over Bluetooth**

1. Reports `0x39` (preferred) or `0x36`, which carry haptics blocks and Opus frames together. How a haptics-only `0x32` stream and an audio stream behave when both run at once is untested.
2. An Opus encoder. Browsers have one in WebCodecs. Node.js needs a library, which could be another optional peer dependency.
3. A state report that selects the speaker or headphone path before streaming.

**USB**

1. The waveform has to go to the controller's audio device, which is outside HID. In Node.js that means an audio output library, which could be an optional peer dependency the way `node-hid` is. In a browser it means Web Audio, where the platform exposes four channels.
2. `findDualsenseAudioDevices()` in `src/audio.ts` already locates the device.

**A common surface**

A Web Audio graph can serve as the authoring surface on both transports and both platforms. Over USB it connects to the controller's four-channel destination. Over Bluetooth the same graph can be tapped, reduced from 48 kHz to 3 kHz and 8 bits, and sent over HID.

The first implementation took a different route for effects the library builds itself: a small synth of its own that renders samples at whatever rate the transport asks for. Bluetooth wants 6000 numbers a second, which needs no audio engine and no new dependency, and the same code then makes the samples on every transport. Web Audio remains the way in for audio the caller already has.

### Measured through the library

Pull request 808, on the older controller over Bluetooth, driving the public API (`controller.haptics`) with the controller's accelerometer recording.

| | Result |
|---|---|
| Tones asked for at 60, 100 and 150 Hz, link in its fast state | Strongest at 60.0, 100.0 and 150.0 Hz |
| A pulse whose repeat rate climbed from 2 to 6 a second over six seconds | 25 bursts expected and found. Timing against the ideal: typically 6 ms off, 33 ms at worst. Gap between bursts 468 ms falling to 180 ms, against 464 and 168 |
| Call to first movement, stream already running | Median 100 ms, range 88 to 124, at a pre-roll of 48 |
| `rumble(1)` through the firmware: both, left, right | 392×, 412×, 103×. Left reads 4.0 times the right |
| `rumble(1)` as a 60 Hz voice at 0.8 of full scale: both, left, right | 345×, 282×, 169×. Left reads 1.7 times the right |
| Stream made to fail during a rumble | Detected after 0.10 s (five failed writes). Firmware rumble playing 0.20 s after the failure began, with the shake dipping to about a fifth in between |
| Stream restored during that rumble | No gap |
| The documentation site's haptics page in headless Chrome 144, WebHID | Enable, a pulse on each grip and a 15 s scripted sequence all reached the controller |
| Two 30 ms pulses, the second with `delay: 200`, four times | Second follows first by 200, 200, 200 and 204 ms |
| Two pulses repeating 1.5 times a second, the second with `delay: 150`, seven beats | Second follows first by 148 to 152 ms. Beat to beat 666 to 670 ms, against 666.7 |
| A 1.5 s pulse at 60 Hz with `attack: 400` | Half way up about 210 ms after it began to move, strongest at 350 to 390 ms |
| 200 ms pulses at 100 Hz with `roughness` 0, 0.5 and 1, each at the same RMS before it reaches the controller | Peak 221×, 214× and 91×. Share of power between 90 and 110 Hz: 69%, 50% and 15% |

The last four rows were taken with the link in its fast state, at about 750 samples a second. The last row is the reason the documentation says that a fully rough pulse is weaker than a clean one: the pulses leave the library equally strong, and the broad one loses more than half on the way to the sensor.

Equal drive on the two grips reads about 1.5 to 1.7 times stronger on the left, because of where the accelerometer sits (section 1 has the same ratio for equal audio on channels 3 and 4). So the second rumble row is balanced as far as this instrument can tell, and the first is not.

---

## 7. Open Questions

- **Bluetooth on the newer controller.** Streaming, the mode bit and the pre-roll were checked there. The queue, jitter and two-block tests were only run on the older one.
- **The newer rumble method's tones.** Over USB the accelerometer cannot resolve them. The left tone still reads as 60 Hz with further components, and the right tone is ambiguous.
- **Response above 160 Hz.** Section 1 shows that the newer actuator reaches higher, but not by how much. That needs a faster sensor. The older controller alone on the link reports motion 794 times a second, which would cover it for that controller; for the newer one, the built-in microphone is a candidate.
- **Browsers.** Bluetooth is confirmed in Chrome on Linux only, in a foreground tab. Background-tab throttling, Windows and macOS are untested. For USB, four-channel output on Windows and macOS is untested.
- **Browsers without WebHID.** As of December 2026 Firefox and Safari have no WebHID and their vendors' positions are negative and opposed. Firefox did ship Web Serial in 2026. Without HID a page cannot take the controller out of rumble mode or use Bluetooth haptics, but USB waveform haptics are only audio. That path works in Firefox on Linux when the controller is the default output (section 5). It is untested in Safari, in Firefox on other systems, and through an audio element routed with `setSinkId` for a controller that is not the default output. Firefox's Gamepad API showed the same controller with the standard mapping, 17 buttons and 4 axes, pressure-sensitive triggers, and no haptic actuators, touchpad or lights.
- **Chrome on Linux.** The channel count problem was reported as [Chromium issue 592735875](https://issues.chromium.org/issues/592735875) on 2026-12-02. On 2026-12-04 a Chromium tester reproduced it on Chrome 148 and 158 with the steps from the report, the issue was routed to the audio component, and the Web Audio owner was asked for input. It is not fixed. Until it is, the workarounds in section 5 are the only way to reach the actuators from a browser over USB on Linux.
- **Clock drift.** A stream paced by the host's clock and played by the controller's will slowly gain or lose queue depth. No run here was long enough to measure it.
- **Configuration flags.** The meaning of the individual bits in byte 4 is taken from another project's comments. `0x66` and `0xFE` both worked.
- **Audio over Bluetooth.** All of it is from the older controller. Untested: the newer controller, audio actually arriving at the headphone jack, a headset microphone, and haptics and audio streamed together.
- **Where the mode switch stopped costing a report.** The 2.04 firmware ignores motor values in the report that enters rumble mode and 6.30 does not. Which update changed it is unknown.
- **Short rumbles over Bluetooth.** A one-tick rumble is two reports 33 ms apart, and it is lost when the link delivers them together. That happened about once in forty tries on the test machine, whose link schedule is irregular. Whether a healthy link does it at all is not known.
- **Microphone mute.** A full record of what the mute light shows for each write on each controller; only two observations exist so far. Whether the older controller's behaviour is its firmware or the Bluetooth path, which needs the same controller on both connections. What a button press does with no driver involved, which needs macOS or Windows.
- **Other reports.** `0x33`, `0x34`, `0x35`, `0x37` and `0x38` were not examined.
- **Bluetooth input report rate.** With the controller sitting untouched, the test machine received about 76 input reports per second, rising to about 794 for roughly 13 seconds once a minute. The fast periods coincided with the host's Bluetooth daemon trying to reach an absent paired headset. Both controllers did this, the newer one at about 73. Whether the slow rate is normal idle behaviour or a fault of that host is not known, and whether using the controls raises it was not tested. At the slow rate the controller samples every 13.2 ms and its reports reach the host in pairs, about every 26 ms.
- **DualSense Edge.** Not tested.

---

## 8. Method and Test Conditions

### Measuring vibration without hands

The controller's own accelerometer and gyroscope were used as the vibration sensor. A test drives an actuator and records motion samples from input reports at the same time, with the controller resting on a desk.

"Shake" in the tables is the RMS of the accelerometer signal during the test, after removing slow movement with a 100 ms moving average, divided by the same quantity measured at rest in the same recording.

Values are comparable within one recording. Between recordings they are not: the resting level varies (it was 3.9 mg for one controller and 2.2 mg for the other), and so does the coupling between the grip and the sensor, depending on how the controller is sitting. The same 100 Hz burst on the same controller read between 130 and 270 mg in different recordings. Nothing here supports a claim about which controller is stronger.

Frequencies were read from the spectrum of the accelerometer signal.

### A second instrument for sound

The accelerometer cannot detect the speaker. For audio tests the controller's own microphone was used: a tone is played through the speaker, the microphone stream is decoded, and its level and frequency are read from the result. This was done with the owner's agreement, and the decoded audio was deleted after analysis.

### Limits of the instrument

- Over USB, input reports arrive 250 times a second. Vibration above 125 Hz aliases. Its presence can still be detected, but its strength and frequency cannot be trusted.
- Over Bluetooth the rate depends on the firmware and on the link. The older controller reported up to 794 times a second when it was the only one connected, which makes timing measurements much sharper. The newer one reported about 267 times a second. With both connected, each managed about 320. Reports are delivered in bursts, so samples have to be timed by the controller's sensor timestamp, not by arrival time.
- The sensor timestamp advances at 3 ticks per microsecond. It measured 3,000,014 ticks per second over 29 seconds. The Linux driver documents the same unit. Up to 6.15.117 the library read it as microseconds, which made its own motion timing three times too fast: `shake.inputRate` read 83.1 for a controller reporting 250 times a second, and the 60.00 Hz rumble tone read as 20.00 Hz. Pull request 805 corrects it.
- The recording process must never block. Input reports wait in a kernel buffer that holds 64 of them, so a sender that spins for half a second while the link delivers several hundred reports a second loses the samples it most needs. One comparison in section 2 first showed a threefold difference that was only this.
- An analysis window has to hold a few samples at the rate the link is running at that moment. A 24 ms window is right at several hundred reports a second and nearly empty at 75, and a pulse that falls where the link is changing speed reads as missing.
- With one controller connected, the link on this host has three states: about 75 samples a second, about 750 for some 13 seconds of each minute, and a middle state near 150 that sends samples in close pairs. Half the gaps in the middle state are short, so a test that waits for the fast state has to look at the rate over a stretch of samples and not at the median gap.
- Strength is comparable only between measurements taken at the same link speed. The same 100 Hz burst read 213× and 221× in two recordings at 750 samples a second, 88× at 75 and 60× at about 140.
- A hard thump rings on. After a 60 ms burst at 60 Hz the shake took about 130 ms to fall below three times resting, with a rebound of about 4% of the peak on the way. A burst detector that waits for stillness before it counts the next burst misses a second thump 150 ms after the first.
- The output loop samples rumble 30 times a second. A rumble that is set and cleared between two ticks is never sent, on any firmware.
- Onset times in the latency tables are the first sample at which the envelope exceeded six times the resting level. They carry a few milliseconds of uncertainty from Bluetooth delivery and from the 10.667 ms granularity of the reports themselves.

### Test conditions

| | Older controller | Newer controller |
|---|---|---|
| USB ID | `054c:0ce6` | `054c:0ce6` |
| Board | BDM-010 | BDM-040 |
| Main firmware, as the library reports it | 1.0.30 | 1.16.42 |
| Firmware build | Aug 18 2020 | Jul 4 2025 |
| Update version, the number Linux and SDL compare | 2.04 | 6.30 |
| Hardware info | 787 | 1559 |
| Tested over | USB and Bluetooth | USB and Bluetooth |

| | |
|---|---|
| Host | Linux 7.3 (Arch), PipeWire, BlueZ, Intel AX201 Bluetooth |
| Software | Node.js 22.22, `node-hid` 3.4.0, Chrome 144, `node-web-audio-api` 2.3.0 |

The measurement scripts are not in this repository yet.

---

## 9. Sources and Licensing

| Source | Used for | Licence |
|---|---|---|
| [SAxense](https://github.com/egormanga/SAxense) | The long framing of report `0x32`, checksum seed, pacing | MPL-2.0 |
| [chiaki-ng pull request 924](https://github.com/chiaki-ng/chiaki-ng/pull/924) and [858](https://github.com/chiaki-ng/chiaki-ng/pull/858) | The compact framing, the buffer length bytes, two-block reports. Credits DS5Dongle for the layout | AGPL-3.0-only, with an OpenSSL exception |
| [AnyPS5 pull request 9154](https://github.com/boykopovar/AnyPS5/pull/9154) | Independent report that the buffer length is a controller queue setting, and that rumble reports turn audio haptics off | |
| [DS5Dongle](https://github.com/awalol/DS5Dongle) | Layout of reports `0x36` and `0x39`, Opus settings for the speaker, the microphone format | MIT |
| [LinuxAudio4Dualsense5](https://github.com/GeorgLegato/LinuxAudio4Dualsense5) | Prose description of the same audio path, and the state bytes that enable the speaker | AGPL-3.0 |
| [Linux `hid-playstation.c`](https://github.com/torvalds/linux/blob/master/drivers/hid/hid-playstation.c) | Names and positions of the output report flags, sensor timestamp unit | GPL-2.0-or-later |
| [SDL `SDL_hidapi_ps5.c`](https://github.com/libsdl-org/SDL/blob/main/src/joystick/hidapi/SDL_hidapi_ps5.c) | Independent description of the rumble mode bit and of the newer rumble flag | Zlib |
| Chromium [`audio_manager_pulse.cc`](https://github.com/chromium/chromium/blob/main/media/audio/pulse/audio_manager_pulse.cc), and the Windows and macOS equivalents | Where Chrome gets an output device's channel count on each platform | BSD-3-Clause |
| [gamepadbench haptic test](https://gamepadbench.com/ps5-haptic-feedback-test) | Evidence that Web Audio reaches the actuators in some browsers | |

`dualsense-ts` is LGPL-3.0. The byte layouts above are facts about the controller's protocol and are recorded here with credit. No code from any of these projects has been copied, and an implementation in this library has to be written from this description, not from their source. That matters most for chiaki-ng: AGPL code cannot be included in an LGPL library.
