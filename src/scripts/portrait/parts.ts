import { GAZE_PX, SCREENS, STEAM } from "./config";
import type { Point } from "./config";
import type { Layer, Rig } from "./types";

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

/** Wisps rise from the mug rim, sway and fade out with height; each loops on its own phase. */
export function drawSteam(ctx: Ctx, t: number, light: number): void {
  ctx.save();
  ctx.filter = "blur(2px)";
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  for (let w = 0; w < STEAM.wisps; w++) {
    const life: number = (t * STEAM.speed + w / STEAM.wisps) % 1; // 0 = leaves the rim, 1 = gone
    ctx.strokeStyle = `rgba(255,255,255,${(STEAM.alpha * Math.sin(Math.PI * life) * light).toFixed(3)})`;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const y: number = STEAM.y - life * STEAM.rise - k * 4;
      ctx.lineTo(STEAM.x + Math.sin(y * 0.09 + t * 1.6 + w * 2.1) * (2 + life * 7), y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
