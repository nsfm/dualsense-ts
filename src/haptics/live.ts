/**
 * A value, or a function the library calls to read the current one.
 *
 * Haptic voices take these for anything that can change while they play.
 * A function is read about fifty times a second for as long as the voice
 * lives, and the voice glides between readings, so it should be cheap.
 *
 * @example
 * ```typescript
 * controller.haptics.tone({ frequency: 40, intensity: () => car.throttle });
 * ```
 */
export type Live<T> = T | (() => T);

/** Read the current value of a {@link Live} */
export function readLive<T>(value: Live<T>): T {
  return typeof value === "function" ? (value as () => T)() : value;
}
