import { WebGLRenderer } from "three";
import { bindHover, cardReveal, computePose } from "./animation";
import { loadModel } from "./loader";
import { createEnvironment, createRenderer, createScene, renderSlots } from "./renderer";
import type { IconSlot } from "./types";

const MAX_LOOP_FRAMES = 60 * 60 * 60; // safety cap: one hour at 60fps
const COMPILE_TIMEOUT_MS = 10_000;

/** Build slots for every [data-icon3d] element; failed models keep their 2D icon. */
async function buildSlots(els: readonly HTMLElement[], renderer: WebGLRenderer): Promise<IconSlot[]> {
  const environment = createEnvironment(renderer);
  const slots: IconSlot[] = [];
  for (const [index, el] of els.entries()) {
    const url: string = el.dataset.icon3d ?? "";
    const host: HTMLElement | null = el.closest<HTMLElement>("article");
    if (!host) throw new Error(`[icons3d] slot has no <article> card host: ${url}`);
    try {
      const { pivot, fit } = await loadModel(url);
      const { scene, camera } = createScene(environment);
      scene.add(pivot);
      const state = { reveal: 0, spin: 0, pop: 1, phase: index * 1.7 };
      slots.push({ el, host, scene, camera, pivot, fit, state, visible: false });
    } catch (error) {
      console.error("[icons3d] model failed, keeping 2D icon", { url, error });
    }
  }
  return slots;
}

export async function start(els: readonly HTMLElement[], animate: boolean): Promise<void> {
  const renderer: WebGLRenderer = createRenderer();
  const slots: IconSlot[] = await buildSlots(els, renderer);
  // Compile shaders now (in parallel where the GPU allows), not on the first visible frame.
  // compileAsync polls forever if the context is lost, so a timeout turns that into an error.
  await Promise.race([
    Promise.all(slots.map((s) => renderer.compileAsync(s.scene, s.camera))),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`[icons3d] shader compile exceeded ${COMPILE_TIMEOUT_MS} ms`)), COMPILE_TIMEOUT_MS),
    ),
  ]);
  for (const slot of slots) slot.el.dataset.icon3dReady = ""; // hides the 2D icon only once 3D can draw
  let frame = 0;
  let running = false;
  const draw = (ms: number): void => {
    for (const slot of slots) {
      slot.state.reveal = cardReveal(slot.host);
      const pose = computePose(slot.state, slot.fit, ms / 1000, animate);
      slot.pivot.rotation.y = pose.yaw;
      slot.pivot.position.y = pose.y;
      slot.pivot.scale.setScalar(pose.scale);
    }
    renderSlots(renderer, slots);
  };
  const loop = (ms: number): void => {
    if (slots.some((s) => s.visible) && frame++ < MAX_LOOP_FRAMES) requestAnimationFrame(loop);
    else running = false;
    draw(ms);
  };
  const resize = (): void => {
    renderer.setSize(window.innerWidth, window.innerHeight); // clears the canvas
    if (!animate) draw(0);
  };
  resize();
  window.addEventListener("resize", resize);

  const kick = (): void => {
    if (running) return;
    running = true;
    frame = 0; // the cap is per run, so an idle restart is never starved
    requestAnimationFrame(loop);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const slot = slots.find((s) => s.el === entry.target);
      if (!slot) continue;
      slot.visible = entry.isIntersecting;
    }
    if (animate) kick();
    else draw(0);
  });
  for (const slot of slots) {
    observer.observe(slot.el);
    if (animate) bindHover(slot);
  }
  if (!animate) window.addEventListener("scroll", () => draw(0), { passive: true });
}
