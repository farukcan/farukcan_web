import { approach, clamp } from "./timing";
import type { Follow, Goal, Rig } from "./types";

interface DisplayRect {
  x: number;
  y: number;
  /** CSS px per canvas px. */
  s: number;
}

/**
 * Bitmap box on screen from layout offsets (they ignore the CSS tilt on the
 * canvas); the offset parent is the positioned stage.
 */
function displayRect(cv: HTMLCanvasElement): DisplayRect {
  const parent: Element | null = cv.offsetParent;
  if (!parent) throw new Error("portrait: canvas has no offset parent (stage must be positioned)");
  const p: DOMRect = parent.getBoundingClientRect();
  const s: number = Math.min(cv.offsetWidth / cv.width, cv.offsetHeight / cv.height);
  return {
    x: p.left + cv.offsetLeft + (cv.offsetWidth - cv.width * s) / 2,
    y: p.top + cv.offsetTop + (cv.offsetHeight - cv.height * s) / 2,
    s,
  };
}

/** Pointer goals: scene tilt vs canvas centre, gaze vs the eyes. */
export function goalFromPointer(cv: HTMLCanvasElement, rig: Rig, clientX: number, clientY: number): Goal {
  const r: DisplayRect = displayRect(cv);
  const w: number = cv.width * r.s;
  const h: number = cv.height * r.s;
  const eyeX: number = rig.head.x;
  const eyeY: number = rig.eye.y + rig.eye.h / 2;
  return {
    sx: clamp((clientX - r.x - w / 2) / (w / 2)),
    sy: clamp((clientY - r.y - h / 2) / (h / 2)),
    gx: clamp((clientX - r.x - eyeX * r.s) / (w * 0.35)),
    gy: clamp((clientY - r.y - eyeY * r.s) / (h * 0.35)),
  };
}

/**
 * Ease toward the pointer while engaged; otherwise drift slowly so the depth
 * still reads. Returns the next follow state.
 */
export function followPointer(cur: Follow, goal: Goal, engaged: boolean, t: number, dt: number): Follow {
  const idleX: number = Math.sin(t * 0.31) * 0.3;
  const idleY: number = Math.sin(t * 0.23) * 0.15;
  return {
    engage: approach(cur.engage, engaged ? 1 : 0, 3, dt),
    sx: approach(cur.sx, engaged ? goal.sx : idleX, 3, dt),
    sy: approach(cur.sy, engaged ? goal.sy : idleY, 3, dt),
    gx: approach(cur.gx, engaged ? goal.gx : 0, 5, dt),
    gy: approach(cur.gy, engaged ? goal.gy : 0, 5, dt),
    ex: approach(cur.ex, engaged ? goal.gx : 0, 14, dt),
    ey: approach(cur.ey, engaged ? goal.gy : 0, 14, dt),
  };
}
