import gsap from "gsap";
import type { IconPose, IconSlot, IconState } from "./types";

// Kept small: thin glyph icons (e.g. </>) smear into a blob past ~30°.
const BASE_YAW = 0.15;
const SWAY_RAD = 0.3;
const FLOAT_AMPLITUDE = 0.05;

/** Pure pose for a state at time `seconds`. `animate=false` gives a still pose. */
export function computePose(
  state: IconState,
  fit: number,
  seconds: number,
  animate: boolean,
): IconPose {
  const t: number = animate ? seconds + state.phase : 0;
  return {
    yaw: BASE_YAW + Math.sin(t * 0.6) * SWAY_RAD + state.spin + (state.reveal - 1) * Math.PI,
    y: Math.sin(t * 1.3) * FLOAT_AMPLITUDE,
    scale: fit * Math.max(state.reveal, 0.0001) * state.pop,
  };
}

/**
 * Reveal progress = the host card's inline opacity, which the GSAP section
 * reveal owns (autoAlpha). Icons then appear, and hide on scroll-back, exactly
 * with their card. No inline opacity means the card is shown by plain CSS.
 */
export function cardReveal(host: HTMLElement): number {
  const opacity: string = host.style.opacity;
  if (opacity === "") return 1;
  const value: number = Number(opacity);
  if (!Number.isFinite(value)) throw new Error(`[icons3d] card opacity is not a number: "${opacity}"`);
  return value;
}

/** Spin once and pop whenever the pointer enters the icon's card. */
export function bindHover(slot: IconSlot): () => void {
  const host: HTMLElement = slot.host;
  const onEnter = (): void => {
    gsap.to(slot.state, { spin: slot.state.spin + Math.PI * 2, duration: 0.9, ease: "power3.out", overwrite: "auto" });
    gsap.fromTo(slot.state, { pop: 1 }, { pop: 1.18, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", overwrite: "auto" });
  };
  host.addEventListener("mouseenter", onEnter);
  return () => host.removeEventListener("mouseenter", onEnter);
}
