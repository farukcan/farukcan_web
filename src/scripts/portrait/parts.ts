import { GAZE_PX, SCREENS, STEAM } from "./config";
import type { Point } from "./config";
import type { Box, Layer, Rig } from "./types";

type Ctx = CanvasRenderingContext2D;

/** Eye whites with the irides clipped to them, so the gaze (ex, ey) never leaves the eye. */
export function drawEyes(ctx: Ctx, rig: Rig, ex: number, ey: number): void {
  const { white, iris, eyeBox: b, eyeCv } = rig;
  const e: CanvasRenderingContext2D | null = eyeCv.getContext("2d");
  if (!e) throw new Error("portrait: eye canvas has no 2d context");
  e.globalCompositeOperation = "source-over";
  e.clearRect(0, 0, b.w, b.h);
  e.drawImage(white.img, white.x - b.x, white.y - b.y);
  e.globalCompositeOperation = "source-atop";
  e.drawImage(iris.img, iris.x - b.x + ex * GAZE_PX[0], iris.y - b.y + ey * GAZE_PX[1]);
  ctx.drawImage(eyeCv, b.x, b.y);
}

/** Re-draw each screen glass of the objects layer at its own brightness, so it glows in the dark. */
export function drawScreens(ctx: Ctx, rig: Rig, levels: readonly number[]): void {
  const o: Layer = rig.objects;
  SCREENS.forEach((quad: ReadonlyArray<Point>, i: number) => {
    ctx.save();
    ctx.beginPath();
    quad.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.clip();
    const level: number | undefined = levels[i];
    if (level === undefined) throw new Error(`portrait: no brightness for screen ${i} (got ${levels.length})`);
    ctx.filter = `brightness(${level.toFixed(3)})`;
    ctx.drawImage(o.img, o.x, o.y);
    ctx.restore();
  });
}

const WISP_SEGMENTS = 8, WISP_SEG_PX = 4; // each wisp is a polyline this long
const SWAY_PX: Point = [2, 7]; // sway amplitude: at the rim, plus growth over a wisp's life
const STEAM_PAD = 12; // stroke half-width plus blur reach
const STEAM_TOP: number = STEAM.y - STEAM.rise - WISP_SEGMENTS * WISP_SEG_PX - STEAM_PAD;
const STEAM_HALF_W: number = SWAY_PX[0] + SWAY_PX[1] + STEAM_PAD;
/** Canvas-space box the steam can reach: the size of its own small canvas. */
export const STEAM_BOX: Box = {
  x: STEAM.x - STEAM_HALF_W, y: STEAM_TOP, w: 2 * STEAM_HALF_W, h: STEAM.y + STEAM_PAD - STEAM_TOP,
};

/**
 * Wisps rise from the mug rim, sway and fade out with height; each loops on its own phase.
 * They are blurred on the small steam canvas: a filter on the portrait canvas costs its whole area.
 */
export function drawSteam(ctx: Ctx, rig: Rig, t: number, light: number): void {
  const s: CanvasRenderingContext2D | null = rig.steamCv.getContext("2d");
  if (!s) throw new Error("portrait: steam canvas has no 2d context");
  const b: Box = STEAM_BOX;
  s.clearRect(0, 0, b.w, b.h);
  s.filter = "blur(2px)";
  s.lineCap = "round";
  s.lineWidth = 5;
  for (let w = 0; w < STEAM.wisps; w++) {
    const life: number = (t * STEAM.speed + w / STEAM.wisps) % 1; // 0 = leaves the rim, 1 = gone
    s.strokeStyle = `rgba(255,255,255,${(STEAM.alpha * Math.sin(Math.PI * life) * light).toFixed(3)})`;
    s.beginPath();
    for (let k = 0; k <= WISP_SEGMENTS; k++) {
      const y: number = STEAM.y - life * STEAM.rise - k * WISP_SEG_PX;
      const sway: number = Math.sin(y * 0.09 + t * 1.6 + w * 2.1) * (SWAY_PX[0] + life * SWAY_PX[1]);
      s.lineTo(STEAM.x + sway - b.x, y - b.y);
    }
    s.stroke();
  }
  ctx.save();
  ctx.filter = "none"; // room light dims the steam through its alpha, not the layer filter
  ctx.drawImage(rig.steamCv, b.x, b.y);
  ctx.restore();
}
