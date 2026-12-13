/**
 * 3D service icons (Sculta → glb → three.js). Entry point: cheap checks only;
 * three.js starts loading in idle time after page load and compiles its shaders
 * then, so that work is usually done before the first scroll.
 */
const slots: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>("[data-icon3d]"));

function hasWebGL(): boolean {
  return !!document.createElement("canvas").getContext("webgl2");
}

function whenIdle(fn: () => void): void {
  // Safari has no requestIdleCallback; a short delay after load stands in for idle there.
  if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 3000 });
  else setTimeout(fn, 1500);
}

if (slots.length > 0 && hasWebGL()) {
  const animate: boolean = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const boot = (): void => {
    import("./start")
      .then((m) => m.start(slots, animate))
      .catch((error: unknown) => {
        // Slots only get data-icon3d-ready after shaders compile, so the 2D icons stay visible.
        console.error("[icons3d] start failed, keeping 2D icons", { slots: slots.length, error });
        document.querySelectorAll("body > canvas[aria-hidden]").forEach((c) => c.remove());
      });
  };
  // Module scripts run before the load event, so this listener never misses it.
  window.addEventListener("load", () => whenIdle(boot), { once: true });
}
