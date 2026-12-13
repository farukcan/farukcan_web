import type { LimbName } from "./limbs";
import type { Skin, SkinPiece } from "./skin";

/** One layer entry of public/portrait/layers.json. */
export interface LayerSpec {
  name: string;
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Marigold median depth (smaller = closer to the viewer). */
  depth: number;
}

export interface Manifest {
  width: number;
  height: number;
  layers: LayerSpec[];
}

export interface Layer extends LayerSpec {
  img: HTMLImageElement;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Anchor {
  x: number;
  y: number;
}

/** A skinned limb layer: its bone set and GPU mesh. */
export interface Limb {
  name: LimbName;
  piece: SkinPiece;
}

/** Layers and derived geometry the frame renderer needs. */
export interface Rig {
  white: Layer;
  iris: Layer;
  objects: Layer;
  eyeBox: Box;
  eyeCv: HTMLCanvasElement;
  /** Sized to STEAM_BOX: the steam is blurred here, not on the portrait canvas. */
  steamCv: HTMLCanvasElement;
  skin: Skin;
  limbs: ReadonlyMap<Layer, Limb>;
  headDepth: number;
  focus: number;
  head: Anchor;
  torso: Anchor;
  eye: Box;
}

/** Pointer goals in [-1, 1]: s = vs canvas centre (scene), g = vs the eyes (gaze). */
export interface Goal {
  sx: number;
  sy: number;
  gx: number;
  gy: number;
}

/** Eased follow state; `ex`/`ey` drive the irides, `engage` blends idle sway out. */
export interface Follow extends Goal {
  ex: number;
  ey: number;
  engage: number;
}

export interface IntroState {
  room: number;
  screens: number[];
  /** 1 → 0 while the head turns from the monitors to the viewer. */
  head: number;
  eyes: number;
  blink: number;
  done: boolean;
}
