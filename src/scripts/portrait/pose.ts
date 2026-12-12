import { HAND, LOOK_AWAY } from "./config";
import { chairMatrix, chairSway, kneeSway, pose, type Bones } from "./limbs";
import type { Follow, IntroState, Rig } from "./types";

/** Whole-figure pose for one frame, derived from time, follow and intro state. */
export interface Pose {
  sx: number; // breathing torso scale
  sy: number;
  lift: number; // head rise from breathing
  ang: number; // head roll (rad)
  gx: number; // head turn incl. facing the monitors
  gy: number;
  open: number; // eye opening
  light: string; // canvas filter for the dark room
  chair: DOMMatrix; // chair sway, carries the sitting body
  bones: Bones; // limb skeleton; bones carry the chair
}

export function poseAt(rig: Rig, t: number, cur: Follow, intro: IntroState, blinkOpen: number): Pose {
  const br: number = Math.sin((t * 2 * Math.PI) / 3.6);
  const sx: number = 1 + br * 0.002;
  const sy: number = 1 + br * 0.007;
  const sway: number = (Math.sin(t * 0.9) * 1.6 + Math.sin(t * 0.37) * 0.8) * (1 - cur.engage);
  // While working the head and eyes face the monitors; the eyes turn to the viewer first
  const gx: number = cur.gx + intro.head * LOOK_AWAY[0];
  // The desk hand rocks `tap` degrees about the wrist while typing
  const tap: number = intro.head * HAND.deg * Math.abs(Math.sin(t * 9));
  const [px, py] = HAND.pivot;
  const { x: tx, y: ty } = rig.torso;
  const chair: DOMMatrix = chairMatrix(chairSway(t));
  const torso: DOMMatrix = chair.translate(tx, ty).scale(sx, sy).translate(-tx, -ty);
  const hand: DOMMatrix = new DOMMatrix().translate(px, py).rotate(tap).translate(-px, -py);
  return {
    sx,
    sy,
    lift: (rig.torso.y - rig.head.y) * (sy - 1),
    ang: ((sway + gx * 1.5) * Math.PI) / 180,
    gx,
    gy: cur.gy + intro.head * LOOK_AWAY[1],
    open: blinkOpen * intro.blink,
    light: intro.room < 1 ? `brightness(${intro.room.toFixed(3)})` : "none",
    chair,
    bones: pose(chair, torso, kneeSway(t), hand),
  };
}
