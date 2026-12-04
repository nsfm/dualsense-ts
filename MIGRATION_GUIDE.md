# Migration Guide

### v6 to v7

Nothing was renamed or removed. Motion timing was three times too fast in every earlier version, and version 7 corrects it, so numbers you tuned by feel were tuned against the old readings.

The controller's sensor clock counts thirds of a microsecond. The library read it as microseconds.

| Reading | v6 | v7 |
| --- | --- | --- |
| `orientation.pitch`, `yaw`, `roll` and `quaternion` | Turned three times as far as the controller did | Turn as far as the controller does |
| `shake.frequency`, `shake.fundamental`, `shake.spectrum` | A third of the real frequency | The real frequency |
| `shake.inputRate` | A third of the real report rate | The real report rate |
| `orientation.tiltPitch`, `tiltRoll`, `shake.intensity`, `shake.active` | | Unchanged |

To keep a shake threshold meaning what it meant, multiply it by three:

```typescript
// v6
if (controller.shake.frequency > 4) soothe();

// v7, the same shake
if (controller.shake.frequency > 12) soothe();
```

If you scaled the fused orientation down to make it follow the controller, remove the scaling.

The orientation filter's `beta` acts over real time now, so the accelerometer pulls the fused orientation back a third as fast as it did. The default is still 0.1. Three times your old value gives the old rate of correction:

```typescript
controller.orientation.beta = 0.3;
```

The shake detector's `freqMin` and `freqMax` are in real hertz now. The defaults of 0.25 and 15 used to cover 0.75 Hz to 45 Hz.

`controller.sensorTimestamp` has not changed, but its documentation has. It is the controller's raw count: thirds of a microsecond, wrapping about every 23.9 minutes. If you divided a difference by 1,000,000 to get seconds, divide by 3,000,000.

### v5 to v6

`TriggerMode` is deprecated. The low-level `DualsenseHID` methods for setting trigger effects now accept 11-byte effect blocks instead of individual mode/value pairs.

Use the new element-based API instead:

```typescript
import { TriggerEffect } from "dualsense-ts";

controller.right.trigger.feedback.set({
  effect: TriggerEffect.Weapon,
  start: 0.2,
  end: 0.6,
  strength: 0.9,
});

controller.right.trigger.feedback.reset();
```

### v4 to v5

`node-hid` is now an optional peer dependency, simplifying the use of this library in the browser.

Node.js users will need to add `node-hid` as a dependency.

### v3 to v4

The constructor no longer throws when a Dualsense controller is unavailable. It will keep attempting to connect in the background. A new input is provided for monitoring the connection state.

### v2 to v3

In v2, inputs were EventEmitters. In v3 a new, similar class is used, but the API differs slightly.

If you are using unavailable EventEmitter features or relying on `instanceof EventEmitter`, you will need to refactor accordingly.

### v1 to v2

Version 2 adds an abstraction over the `node-hid` interface; if you were accessing it directly, you'll need to refactor accordingly.
