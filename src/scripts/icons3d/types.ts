import type { Group, PerspectiveCamera, Scene } from "three";

/** Animated values; GSAP tweens `spin` and `pop`, `reveal` is copied from the card each frame. */
export interface IconState {
  /** 0 → 1 reveal progress (scale + yaw-in), mirrored from the card opacity. */
  reveal: number;
  /** Extra yaw in radians added by the hover spin. */
  spin: number;
  /** Hover pop multiplier. */
  pop: number;
  /** Per-icon phase so icons never move in lockstep. */
  phase: number;
}

export interface IconSlot {
  el: HTMLElement;
  /** The service card (<article>) whose reveal and hover drive this icon. */
  host: HTMLElement;
  scene: Scene;
  camera: PerspectiveCamera;
  pivot: Group;
  /** Uniform scale that fits the model into the unit frame. */
  fit: number;
  state: IconState;
  visible: boolean;
}

/** Pose applied to a slot's pivot for one frame. */
export interface IconPose {
  yaw: number;
  y: number;
  scale: number;
}
