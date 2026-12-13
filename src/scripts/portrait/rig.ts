import { LIMB_NAMES, SEGMENTS, type LimbName } from "./limbs";
import { STEAM_BOX } from "./parts";
import { isEyeball, isLash } from "./roles";
import { createSkin, type Skin } from "./skin";
import type { Box, Layer, LayerSpec, Limb, Manifest, Rig } from "./types";

export class PortraitLoadError extends Error {
  override name = "PortraitLoadError";
}

export async function loadManifest(url: string): Promise<Manifest> {
  const res: Response = await fetch(url);
  if (!res.ok) throw new PortraitLoadError(`${url} responded HTTP ${res.status}`);
  const m = (await res.json()) as Partial<Manifest>;
  if (typeof m.width !== "number" || typeof m.height !== "number" || !Array.isArray(m.layers)) {
    throw new PortraitLoadError(`${url} is not a layer manifest (keys: ${Object.keys(m).join(", ")})`);
  }
  return { width: m.width, height: m.height, layers: m.layers };
}

function loadLayer(spec: LayerSpec, base: string): Promise<Layer> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ ...spec, img });
    img.onerror = () => reject(new PortraitLoadError(`layer failed: ${spec.file} (base ${base})`));
    img.src = new URL(spec.file, base).href;
  });
}

/** Layers in manifest (paint) order; image paths are relative to the manifest. */
export function loadLayers(manifest: Manifest, manifestUrl: string): Promise<Layer[]> {
  const base: string = new URL(manifestUrl, window.location.href).href;
  return Promise.all(manifest.layers.map((spec: LayerSpec) => loadLayer(spec, base)));
}

function box(ls: readonly Box[]): Box {
  const x: number = Math.min(...ls.map((l) => l.x));
  const y: number = Math.min(...ls.map((l) => l.y));
  return {
    x,
    y,
    w: Math.max(...ls.map((l) => l.x + l.w)) - x,
    h: Math.max(...ls.map((l) => l.y + l.h)) - y,
  };
}

/** Rig of the loaded layers; `width`/`height` is the portrait canvas size (for the limb skin). */
export function buildRig(layers: readonly Layer[], width: number, height: number): Rig {
  const need = (n: string): Layer => {
    const l: Layer | undefined = layers.find((x) => x.name === n);
    if (!l) throw new PortraitLoadError(`missing layer: ${n}`);
    return l;
  };
  const face: Layer = need("face"), topwear: Layer = need("topwear"), white: Layer = need("eyewhite");
  const iris: Layer = need("irides"), objects: Layer = need("objects");
  const skin: Skin = createSkin(width, height);
  const limbs: Map<Layer, Limb> = new Map(LIMB_NAMES.map((name: LimbName): [Layer, Limb] => {
    const layer: Layer = need(name);
    return [layer, { name, piece: skin.piece(layer, SEGMENTS[name]) }];
  }));
  const eyeBox: Box = box([white, iris]);
  const eyeCv: HTMLCanvasElement = document.createElement("canvas");
  eyeCv.width = eyeBox.w;
  eyeCv.height = eyeBox.h;
  const steamCv: HTMLCanvasElement = document.createElement("canvas");
  steamCv.width = STEAM_BOX.w;
  steamCv.height = STEAM_BOX.h;
  return {
    white, iris, objects, eyeBox, eyeCv, steamCv, skin, limbs,
    headDepth: face.depth,
    focus: topwear.depth,
    head: { x: face.x + face.w / 2, y: face.y + face.h * 0.95 },
    torso: { x: topwear.x + topwear.w / 2, y: topwear.y + topwear.h },
    eye: box(layers.filter((l) => isEyeball(l.name) || isLash(l.name))),
  };
}
