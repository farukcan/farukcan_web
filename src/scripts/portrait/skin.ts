import type { Point } from "./config";
import type { Segment } from "./limbs";
import { buildMesh, MAX_BONES, type MeshData } from "./mesh";
import { setupProgram, uploadPiece, type GpuPiece, type Locations } from "./skin-gl";
import type { Layer } from "./types";

/**
 * GPU mesh skinning for the limb pieces (bones and pose in limbs.ts). Pieces are
 * drawn with WebGL into one offscreen canvas, which the 2D frame then composites
 * like any other layer.
 */

/** px around a piece's rest box its pose may move into (the rig moves < 8). */
const ROOM = 16;

export interface SkinPiece extends MeshData {
  name: string;
  image: HTMLCanvasElement;
  bones: number;
  origin: Point;
  size: Point;
  /** [x, y, w, h]: canvas area the posed piece stays inside. */
  box: readonly [number, number, number, number];
}

export interface Skin {
  piece: (layer: Layer, segs: readonly Segment[]) => SkinPiece;
  /** Draws only `src.box` of the shared canvas; `mats` holds one matrix per bone. */
  draw: (src: SkinPiece, mats: readonly DOMMatrix[]) => HTMLCanvasElement;
}

/**
 * One WebGL canvas of the portrait's size, shared by every piece. A lost context
 * (mobile GPUs drop them under memory pressure) is restored by re-uploading.
 */
export function createSkin(width: number, height: number): Skin {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const opts: WebGLContextAttributes = { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false };
  const gl: WebGLRenderingContext | null = canvas.getContext("webgl", opts);
  if (!gl) throw new Error("portrait skin: WebGL unavailable, limbs cannot be skinned");
  let loc: Locations = setupProgram(gl, width, height);
  let gpu: Map<SkinPiece, GpuPiece> = new Map();
  canvas.addEventListener("webglcontextlost", (e: Event) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => {
    loc = setupProgram(gl, width, height);
    gpu = new Map([...gpu.keys()].map((src: SkinPiece) => [src, uploadPiece(gl, src, src.image)]));
  });

  const piece = (layer: Layer, segs: readonly Segment[]): SkinPiece => {
    if (segs.length > MAX_BONES) throw new Error(`portrait skin: ${layer.name} has ${segs.length} bones, max ${MAX_BONES}`);
    const iw: number = layer.img.naturalWidth;
    const ih: number = layer.img.naturalHeight;
    const image: HTMLCanvasElement = document.createElement("canvas");
    image.width = iw;
    image.height = ih;
    const g: CanvasRenderingContext2D | null = image.getContext("2d", { willReadFrequently: true });
    if (!g) throw new Error(`portrait skin: no 2d context to read ${layer.name}`);
    g.drawImage(layer.img, 0, 0);
    const x: number = Math.max(0, layer.x - ROOM);
    const y: number = Math.max(0, layer.y - ROOM);
    const src: SkinPiece = Object.freeze({
      name: layer.name, image, bones: segs.length, origin: [layer.x, layer.y] as Point, size: [iw, ih] as Point,
      ...buildMesh(layer.name, layer.x, layer.y, iw, ih, g.getImageData(0, 0, iw, ih).data, segs),
      box: [x, y, Math.min(width, layer.x + layer.w + ROOM) - x, Math.min(height, layer.y + layer.h + ROOM) - y] as const,
    });
    gpu.set(src, uploadPiece(gl, src, image));
    return src;
  };

  const draw = (src: SkinPiece, mats: readonly DOMMatrix[]): HTMLCanvasElement => {
    if (mats.length !== src.bones) throw new Error(`portrait skin: ${src.name} has ${src.bones} bones, got ${mats.length} matrices`);
    const g: GpuPiece | undefined = gpu.get(src);
    if (!g) throw new Error(`portrait skin: ${src.name} was not uploaded`);
    const m: Float32Array = new Float32Array(9 * MAX_BONES);
    mats.forEach((d: DOMMatrix, i: number) => m.set([d.a, d.b, 0, d.c, d.d, 0, d.e, d.f, 1], i * 9));
    const [x, y, w, h] = src.box;
    gl.scissor(x, height - y - h, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ibo);
    gl.enableVertexAttribArray(loc.pos);
    gl.vertexAttribPointer(loc.pos, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(loc.w);
    gl.vertexAttribPointer(loc.w, 4, gl.FLOAT, false, 24, 8);
    gl.uniformMatrix3fv(loc.bone, false, m);
    gl.uniform2f(loc.origin, src.origin[0], src.origin[1]);
    gl.uniform2f(loc.size, src.size[0], src.size[1]);
    gl.bindTexture(gl.TEXTURE_2D, g.tex);
    gl.drawElements(gl.TRIANGLES, src.tris.length, gl.UNSIGNED_SHORT, 0);
    return canvas;
  };
  return { piece, draw };
}
