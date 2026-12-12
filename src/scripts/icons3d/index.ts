/**
 * 3D service icons (Sculta → glb → three.js). Entry point: cheap checks only;
 * three.js is lazy-loaded once a slot approaches the viewport.
 */
const slots: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>("[data-icon3d]"));

function hasWebGL(): boolean {
  return !!document.createElement("canvas").getContext("webgl2");
}

if (slots.length > 0 && hasWebGL()) {
  const animate: boolean = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lazy = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      lazy.disconnect();
      import("./start")
        .then((m) => m.start(slots, animate))
        .catch((error: unknown) => {
          // Slots only get data-icon3d-ready after a model loads, so the 2D icons stay visible.
          console.error("[icons3d] start failed, keeping 2D icons", { slots: slots.length, error });
          document.querySelectorAll("body > canvas[aria-hidden]").forEach((c) => c.remove());
        });
    },
    { rootMargin: "400px" },
  );
  slots.forEach((el) => lazy.observe(el));
}
