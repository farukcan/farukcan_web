import type { Point } from "./config";
import { at, bend, dist, ik, similarity } from "./ik";

/**
 * Limb rig for this image (canvas px, measured on it). The chair sways about the
 * top of its gas lift and the sitting body goes with it, while the feet stay on
 * the floor, the desk hand on the desk and the lap hand on the front thigh; knees
 * and elbows follow by two-bone IK, and the front knee sways sideways now and then.
 */
export type Segment = readonly [Point, Point];
export type LimbName = "legwear back" | "legwear front" | "handwear desk" | "handwear lap";
/** One matrix per bone of each skinned layer, in SEGMENTS order. */
export type Bones = Readonly<Record<LimbName, readonly DOMMatrix[]>>;
type LegBones = readonly [DOMMatrix, DOMMatrix, DOMMatrix];

interface Leg { hip: Point; knee: Point; ankle: Point }
/** `top` caps the sleeve on the torso, `tip` runs through the hand. */
interface Arm { top: Point; shoulder: Point; elbow: Point; wrist: Point; tip: Point }

const LEG: Readonly<Record<"back" | "front", Leg>> = {
  back: { hip: [750, 468], knee: [553, 523], ankle: [560, 748] },
  front: { hip: [850, 505], knee: [700, 565], ankle: [650, 815] },
};
const ARM: Readonly<Record<"desk" | "lap", Arm>> = {
  desk: { top: [745, 185], shoulder: [742, 222], elbow: [728, 348], wrist: [617, 386], tip: [560, 405] },
  lap: { top: [932, 190], shoulder: [935, 230], elbow: [948, 412], wrist: [857, 458], tip: [817, 497] },
};
const PELVIS: Segment = [[730, 458], [870, 468]];
/** Gentle: hips move ~2 px. */
const CHAIR = { pivot: [800, 657] as Point, deg: 0.4, shift: 1, period: 8.5 } as const;
/** Front-knee sway fades in and out over `period` s. */
const KNEE = { px: 3, hz: 0.7, period: 12 } as const;

const legSegs = (g: Leg): Segment[] => [PELVIS, [g.hip, g.knee], [g.knee, g.ankle]];
const armSegs = (g: Arm): Segment[] => [[g.top, g.shoulder], [g.shoulder, g.elbow], [g.elbow, g.wrist], [g.wrist, g.tip]];

export const LIMB_NAMES: readonly LimbName[] = ["legwear back", "legwear front", "handwear desk", "handwear lap"];

/** Each skinned layer's bones as rest segments (skin weights). */
export const SEGMENTS: Readonly<Record<LimbName, readonly Segment[]>> = {
  "legwear back": legSegs(LEG.back),
  "legwear front": legSegs(LEG.front),
  "handwear desk": armSegs(ARM.desk),
  "handwear lap": armSegs(ARM.lap),
};

/** Chair (and sitting body) at sway `s` in [-1, 1]. */
export function chairMatrix(s: number): DOMMatrix {
  const [px, py] = CHAIR.pivot;
  return new DOMMatrix().translate(CHAIR.shift * s, 0).translate(px, py).rotate(CHAIR.deg * s).translate(-px, -py);
}

export const chairSway = (t: number): number => Math.sin((t * 2 * Math.PI) / CHAIR.period);

export const kneeSway = (t: number): number =>
  KNEE.px * Math.sin(t * 2 * Math.PI * KNEE.hz) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / KNEE.period));

/** Hip rides the chair, ankle stays put; the knee then moves `sway` px across the hip-ankle line. */
function leg(g: Leg, chairM: DOMMatrix, sway: number): LegBones {
  const hip: Point = at(chairM, g.hip);
  const k: Point = ik(hip, g.ankle, dist(g.hip, g.knee), dist(g.knee, g.ankle), bend(g.hip, g.knee, g.ankle));
  const dx: number = g.ankle[0] - hip[0];
  const dy: number = g.ankle[1] - hip[1];
  const n: number = Math.hypot(dx, dy);
  const knee: Point = [k[0] - (dy / n) * sway, k[1] + (dx / n) * sway];
  return [chairM, similarity(g.hip, g.knee, hip, knee), similarity(g.knee, g.ankle, knee, g.ankle)];
}

/** Shoulder rides the torso, wrist rides the hand. */
function arm(g: Arm, torsoM: DOMMatrix, handM: DOMMatrix): DOMMatrix[] {
  const sh: Point = at(torsoM, g.shoulder);
  const wr: Point = at(handM, g.wrist);
  const el: Point = ik(sh, wr, dist(g.shoulder, g.elbow), dist(g.elbow, g.wrist), bend(g.shoulder, g.elbow, g.wrist));
  return [torsoM, similarity(g.shoulder, g.elbow, sh, el), similarity(g.elbow, g.wrist, el, wr), handM];
}

/**
 * chairM: chair and hips; torsoM: chairM with the breath; knee: front-knee sway
 * in px; deskHandM: the typing rock of the desk hand. The lap hand follows the
 * front thigh.
 */
export function pose(chairM: DOMMatrix, torsoM: DOMMatrix, knee: number, deskHandM: DOMMatrix): Bones {
  const front: LegBones = leg(LEG.front, chairM, knee);
  return {
    "legwear back": leg(LEG.back, chairM, 0),
    "legwear front": front,
    "handwear desk": arm(ARM.desk, torsoM, deskHandM),
    "handwear lap": arm(ARM.lap, torsoM, front[1]),
  };
}
