import {
  DirectionalLight,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { IconSlot } from "./types";

/** One transparent, pointer-transparent canvas shared by every icon. */
export function createRenderer(): WebGLRenderer {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.autoClear = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const style = renderer.domElement.style;
  style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20";
  renderer.domElement.setAttribute("aria-hidden", "true");
  document.body.appendChild(renderer.domElement);
  return renderer;
}

export function createEnvironment(renderer: WebGLRenderer): Texture {
  const pmrem = new PMREMGenerator(renderer);
  const texture: Texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return texture;
}

export function createScene(environment: Texture): { scene: Scene; camera: PerspectiveCamera } {
  const scene = new Scene();
  scene.environment = environment;
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(2, 3, 4);
  scene.add(key);
  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0.2, 4.2);
  camera.lookAt(0, 0, 0);
  return { scene, camera };
}

/** Draw every visible slot into its element's rectangle. */
export function renderSlots(renderer: WebGLRenderer, slots: readonly IconSlot[]): void {
  const height: number = window.innerHeight;
  renderer.setScissorTest(false);
  renderer.clear();
  renderer.setScissorTest(true);
  for (const slot of slots) {
    if (!slot.visible) continue;
    const r: DOMRect = slot.el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > height) continue;
    const y: number = height - r.bottom;
    renderer.setViewport(r.left, y, r.width, r.height);
    renderer.setScissor(r.left, y, r.width, r.height);
    renderer.render(slot.scene, slot.camera);
  }
}
