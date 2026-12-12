import type { Point } from "./config";

/** 2D geometry for the limb rig (limbs.ts); points are canvas px. */

export function at(m: DOMMatrixReadOnly, [x, y]: Point): Point {
  const p: DOMPoint = m.transformPoint(new DOMPoint(x, y));
  return [p.x, p.y];
}

export const dist = (p: Point, q: Point): number => Math.hypot(q[0] - p[0], q[1] - p[1]);

/** Side of a→c the joint b bends to (+1 / -1), as ik() places it. */
export const bend = (a: Point, b: Point, c: Point): number =>
  Math.sign((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]));

/** Middle joint b with |ab| = l1 and |bc| = l2, on `side` of a→c (out-of-reach ends are clamped). */
export function ik(a: Point, c: Point, l1: number, l2: number, side: number): Point {
  const dx: number = c[0] - a[0];
  const dy: number = c[1] - a[1];
  const len: number = Math.hypot(dx, dy);
  const d: number = Math.min(Math.max(len, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const along: number = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h: number = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux: number = dx / len;
  const uy: number = dy / len;
  return [a[0] + ux * along - uy * h * side, a[1] + uy * along + ux * h * side];
}

/** Rotation, uniform scale and translation taking segment p0→p1 onto q0→q1. */
export function similarity(p0: Point, p1: Point, q0: Point, q1: Point): DOMMatrix {
  const vx: number = p1[0] - p0[0];
  const vy: number = p1[1] - p0[1];
  const ux: number = q1[0] - q0[0];
  const uy: number = q1[1] - q0[1];
  const n: number = vx * vx + vy * vy;
  const a: number = (ux * vx + uy * vy) / n;
  const b: number = (vx * uy - vy * ux) / n;
  return new DOMMatrix([a, b, -b, a, q0[0] - a * p0[0] + b * p0[1], q0[1] - b * p0[0] - a * p0[1]]);
}
