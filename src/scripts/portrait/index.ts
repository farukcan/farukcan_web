/**
 * Hero live portrait: a See-through layer rig (blink, breath, gaze/head follow,
 * depth parallax, 3D tilt, steam, WebGL-skinned limbs on a swaying chair) with a
 * dark-room intro. Ported from anime-faruk "Canlı portre" without buttons/close-up.
 */
import { FRAME_MS, INTRO, MANIFEST_URL } from "./config";
import { followPointer, goalFromPointer } from "./follow";
import { drawFrame, tiltCanvas } from "./frame";
import { buildRig, loadLayers, loadManifest } from "./rig";
import { blinkAt, introState, type Blink } from "./timing";
import type { Follow, Goal, IntroState, Layer, Manifest, Rig } from "./types";

/** A touch or pen pointer keeps the gaze this long after its last move. */
const TOUCH_HOLD_MS = 2500;

async function start(stage: HTMLElement, cv: HTMLCanvasElement, animate: boolean): Promise<void> {
  const ctx: CanvasRenderingContext2D | null = cv.getContext("2d");
  if (!ctx) throw new Error("portrait: canvas has no 2d context");
  const manifest: Manifest = await loadManifest(MANIFEST_URL);
  const layers: Layer[] = await loadLayers(manifest, MANIFEST_URL);
  const rig: Rig = buildRig(layers, manifest.width, manifest.height);
  cv.width = manifest.width;
  cv.height = manifest.height;
  ctx.imageSmoothingQuality = "high";

  let cur: Follow = { sx: 0, sy: 0, gx: 0, gy: 0, ex: 0, ey: 0, engage: 0 };
  let goal: Goal = { sx: 0, sy: 0, gx: 0, gy: 0 };
  let nextBlink: number = 1.5;
  let introT: number | null = animate ? null : -INTRO.end; // reduced motion: intro already over
  let lastMove: number = -Infinity;
  let mouseInside: boolean = false;
  const t0: number = performance.now();
  let lastFrame: number = t0;

  const paint = (now: number): void => {
    const dt: number = animate ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    const t: number = animate ? (now - t0) / 1000 : 0;
    // Anchor the intro to the first painted frame (a hidden hero loads without painting)
    if (introT === null) {
      introT = t;
      nextBlink = Math.max(nextBlink, t + INTRO.end);
    }
    const intro: IntroState = introState(t - introT);
    const engaged: boolean = intro.done && (mouseInside || now - lastMove < TOUCH_HOLD_MS);
    cur = followPointer(cur, goal, engaged, t, dt);
    const blink: Blink = blinkAt(t, nextBlink);
    nextBlink = blink.nextBlink;
    tiltCanvas(cv, cur);
    drawFrame(ctx, layers, rig, t, cur, intro, blink.open);
  };

  if (!animate) {
    paint(performance.now());
    return;
  }

  // rAF runs only while the stage is on screen
  let visible: boolean = false;
  let running: boolean = false;
  const loop = (now: number): void => {
    if (!visible) {
      running = false;
      return;
    }
    if (now - lastFrame >= FRAME_MS) paint(now);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (!visible || running) return;
    running = true;
    lastFrame = performance.now();
    requestAnimationFrame(loop);
  }).observe(stage);

  window.addEventListener(
    "pointermove",
    (e: PointerEvent) => {
      if (!visible) return; // no layout reads while the portrait is off screen
      goal = goalFromPointer(cv, rig, e.clientX, e.clientY);
      lastMove = performance.now();
      if (e.pointerType === "mouse") mouseInside = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    mouseInside = false;
    lastMove = -Infinity;
  });
}

const stage: HTMLElement | null = document.querySelector<HTMLElement>("[data-portrait]");
const canvas: HTMLCanvasElement | null = stage?.querySelector("canvas") ?? null;
if (stage && canvas) {
  const animate: boolean = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  start(stage, canvas, animate).catch((error: unknown) => {
    console.error("[portrait] failed to start", { manifest: MANIFEST_URL, animate, error });
  });
}
