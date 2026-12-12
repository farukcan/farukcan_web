import { BLINK_S, INTRO, ROOM_DIM, SCREEN_OFF } from "./config";
import type { IntroState } from "./types";

export const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
const unit = (v: number): number => Math.max(0, Math.min(1, v));

/** Frame-rate independent exponential ease of `v` toward `to`. */
export const approach = (v: number, to: number, rate: number, dt: number): number =>
  v + (to - v) * (1 - Math.exp(-rate * dt));

export function smooth(a: number, b: number, x: number): number {
  const p: number = unit((x - a) / (b - a));
  return p * p * (3 - 2 * p);
}

/** Eye opening (1 open, 0 closed) over blink phase `p` in [0, 1]. */
export const blinkShape = (p: number): number => (p < 0 || p > 1 ? 1 : 1 - Math.sin(Math.PI * p));

export interface Blink {
  open: number;
  nextBlink: number;
}

/** Random blink: 170 ms close-open, then a 2.5–5.5 s gap before the next one. */
export function blinkAt(t: number, nextBlink: number): Blink {
  const next: number = t > nextBlink + BLINK_S ? t + 2.5 + Math.random() * 3 : nextBlink;
  return { open: blinkShape((t - next) / BLINK_S), nextBlink: next };
}

/** Screen power-on: off, white flash, brief drop, then settle to full brightness. */
function screenLevel(it: number, at: number): number {
  if (it < at) return SCREEN_OFF;
  if (it < at + 0.06) return 1.6;
  if (it < at + 0.14) return 0.35;
  return 0.7 + 0.3 * smooth(at + 0.14, at + 0.45, it);
}

function roomLevel(it: number): number {
  const lit: number = INTRO.light;
  if (it < lit) return ROOM_DIM;
  if (it < lit + 0.06) return 1;
  if (it < lit + 0.15) return ROOM_DIM + 0.2;
  return 0.8 + 0.2 * smooth(lit + 0.15, lit + 0.5, it);
}

/**
 * Room and screen brightness, how far head and eyes still face the monitors
 * (1 → 0) and the scripted blink, at intro time `it`.
 */
export function introState(it: number): IntroState {
  return {
    room: roomLevel(it),
    screens: INTRO.screens.map((at: number) => screenLevel(it, at)),
    head: 1 - smooth(INTRO.turn[0], INTRO.turn[1], it),
    eyes: 1 - smooth(INTRO.eyes[0], INTRO.eyes[1], it),
    blink: blinkShape((it - INTRO.blink) / BLINK_S),
    done: it >= INTRO.end,
  };
}
