/**
 * Sound effects for the minigames, played on the controller's speaker with
 * its built-in test tones.
 *
 * Starting a tone takes two feature reports and stopping one takes another.
 * Over Bluetooth each can take 50 ms. A stop sent on a timer can therefore
 * reach the controller before the start it belongs to, and the tone then
 * plays until something else stops it. Here every step waits for the one
 * before it, and one sound plays at a time per controller.
 */

import type { Dualsense } from "dualsense-ts";

/** A tone held for a time, or a silence. Times are in milliseconds. */
export type Note = { tone: "1khz" | "100hz"; ms: number } | { rest: number };

/** A high note: the 1 kHz tone */
export const chirp = (ms: number): Note => ({ tone: "1khz", ms });
/** A low note: the 100 Hz tone */
export const thud = (ms: number): Note => ({ tone: "100hz", ms });
/** A silence between two notes */
export const rest = (ms: number): Note => ({ rest: ms });

interface Sound {
  notes: Note[];
  /** Index of the note in progress */
  at: number;
  /** Set when this sound should stop after its current step */
  cut: boolean;
}

interface Player {
  /** The sound in progress, if any */
  sound: Sound | null;
  /** A sound waiting to take over from the one in progress */
  next: Note[] | null;
  /** Ends the wait inside the current note or rest early */
  wake: (() => void) | null;
}

const players = new WeakMap<Dualsense, Player>();

const length = (notes: Note[]): number =>
  notes.reduce((sum, note) => sum + ("rest" in note ? note.rest : note.ms), 0);

function wait(player: Player, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      player.wake = null;
      resolve();
    };
    const timer = setTimeout(done, ms);
    player.wake = done;
  });
}

async function run(controller: Dualsense, player: Player): Promise<void> {
  try {
    while (player.next) {
      const sound: Sound = { notes: player.next, at: 0, cut: false };
      player.sound = sound;
      player.next = null;

      for (; sound.at < sound.notes.length && !sound.cut; sound.at++) {
        const note = sound.notes[sound.at];
        if ("rest" in note) {
          await wait(player, note.rest);
          continue;
        }
        try {
          await controller.startTestTone("speaker", note.tone);
          if (!sound.cut) await wait(player, note.ms);
        } finally {
          // Sent only after the start has finished, so it cannot overtake it.
          await controller.stopTestTone();
        }
      }
    }
  } catch {
    // A report failed, most likely because the controller went away.
    player.next = null;
  } finally {
    player.sound = null;
  }
}

/**
 * Play a sound effect: a list of notes and rests, in order.
 *
 * When two sounds overlap, the one with more left to play wins. A click does
 * not cut off a jingle, and a jingle does not wait behind a click.
 */
export function playTones(controller: Dualsense, notes: Note[]): void {
  let player = players.get(controller);
  if (!player) {
    player = { sound: null, next: null, wake: null };
    players.set(controller, player);
  }

  const rival = player.next ?? player.sound?.notes.slice(player.sound.at);
  if (rival && length(notes) < length(rival)) return;

  player.next = notes;
  if (player.sound) {
    player.sound.cut = true;
    player.wake?.();
  } else {
    void run(controller, player);
  }
}

/** Stop any sound and leave no tone playing. Call when a game unmounts. */
export function stopTones(controller: Dualsense): void {
  const player = players.get(controller);
  if (player?.sound) {
    // The loop stops the tone on its way out.
    player.next = null;
    player.sound.cut = true;
    player.wake?.();
  } else {
    controller.stopTestTone().catch(() => {});
  }
}
