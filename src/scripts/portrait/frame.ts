import { LOOK_AWAY, PARALLAX, TILT, TURN_PX } from "./config";
import { drawEyes, drawScreens, drawSteam } from "./parts";
import { poseAt, type Pose } from "./pose";
import { isBody, isEyeball, isHead, isLash, isTorso, onChair, turnOf } from "./roles";
import type { Follow, IntroState, Layer, Limb, Rig } from "./types";

type Ctx = CanvasRenderingContext2D;

function placeLayer(ctx: Ctx, rig: Rig, l: Layer, limb: Limb | undefined, p: Pose, cur: Follow): void {
  const head: boolean = isHead(l.name);
  // Connected parts share one depth so joints never open: the head, and the whole body
  const d: number = (head ? rig.headDepth : isBody(l.name) ? rig.focus : l.depth) - rig.focus;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = p.light;
  ctx.translate(d * PARALLAX * cur.sx, d * PARALLAX * cur.sy);
  const c: DOMMatrix = p.chair;
  if (!limb && onChair(l.name)) ctx.transform(c.a, c.b, c.c, c.d, c.e, c.f);
  if (head) {
    ctx.translate(rig.head.x, rig.head.y - p.lift);
    ctx.rotate(p.ang);
    ctx.translate(-rig.head.x, -rig.head.y);
    const k: number = turnOf(l.name);
    ctx.translate(k * TURN_PX[0] * p.gx, k * TURN_PX[1] * p.gy);
    if (p.open < 1 && (isEyeball(l.name) || isLash(l.name))) {
      const lash: boolean = isLash(l.name);
      const cy: number = rig.eye.y + rig.eye.h * (lash ? 0.75 : 0.6);
      ctx.translate(0, cy);
      ctx.scale(1, lash ? 0.2 + 0.8 * p.open : p.open);
      ctx.translate(0, -cy);
    }
  } else if (isTorso(l.name) && !limb) {
    ctx.translate(rig.torso.x, rig.torso.y);
    ctx.scale(p.sx, p.sy);
    ctx.translate(-rig.torso.x, -rig.torso.y);
  }
}

/** Paint one frame of the rig into `ctx`. */
export function drawFrame(
  ctx: Ctx, layers: readonly Layer[], rig: Rig, t: number, cur: Follow, intro: IntroState, blinkOpen: number,
): void {
  const p: Pose = poseAt(rig, t, cur, intro, blinkOpen);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (const l of layers) {
    if (l === rig.iris) continue; // drawn inside the eye whites
    const limb: Limb | undefined = rig.limbs.get(l);
    placeLayer(ctx, rig, l, limb, p, cur);
    if (l === rig.white) {
      drawEyes(ctx, rig, cur.ex + intro.eyes * LOOK_AWAY[0], cur.ey + intro.eyes * LOOK_AWAY[1]);
    } else if (limb) {
      const [x, y, w, h] = limb.piece.box;
      ctx.drawImage(rig.skin.draw(limb.piece, p.bones[limb.name]), x, y, w, h, x, y, w, h);
    } else ctx.drawImage(l.img, l.x, l.y);
    if (l === rig.objects) {
      if (!intro.done) drawScreens(ctx, rig, intro.screens);
      drawSteam(ctx, rig, t, intro.room);
    }
  }
  ctx.filter = "none";
}

/** CSS 3D tilt of the canvas toward the pointer. */
export function tiltCanvas(cv: HTMLCanvasElement, cur: Follow): void {
  cv.style.transform = `rotateX(${(cur.sy * TILT).toFixed(2)}deg) rotateY(${(-cur.sx * TILT).toFixed(2)}deg)`;
}
