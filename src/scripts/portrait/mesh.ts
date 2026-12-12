import type { Segment } from "./limbs";

/** Mesh cell size, px. */
const STEP = 8;
/** px from a bone where its influence has fallen to 1/16. */
const REACH = 10;
export const MAX_BONES = 4;

/** Skinned grid mesh: vertices [x, y, w0..w3] in canvas px, two triangles per used cell. */
export interface MeshData {
  verts: Float32Array;
  tris: Uint16Array;
}

function segDist(x: number, y: number, [[ax, ay], [bx, by]]: Segment): number {
  const dx: number = bx - ax;
  const dy: number = by - ay;
  const t: number = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Linear-blend-skinning weights of point (x, y), normalised, padded to MAX_BONES. */
function weights(x: number, y: number, segs: readonly Segment[]): number[] {
  const w: number[] = segs.map((s: Segment) => (REACH / (REACH + segDist(x, y, s))) ** 4);
  const sum: number = w.reduce((a: number, b: number) => a + b, 0);
  return Array.from({ length: MAX_BONES }, (_: unknown, i: number) => (w[i] ?? 0) / sum);
}

/**
 * Mesh over the opaque pixels of an image placed at (ox, oy). Vertices are
 * clamped to the image so uv never leaves it; `alpha` is its RGBA pixel data.
 */
export function buildMesh(
  name: string, ox: number, oy: number, w: number, h: number, alpha: Uint8ClampedArray, segs: readonly Segment[],
): MeshData {
  const nx: number = Math.ceil(w / STEP);
  const ny: number = Math.ceil(h / STEP);
  const used: Uint8Array = new Uint8Array(nx * ny);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alpha[(y * w + x) * 4 + 3]) used[Math.floor(y / STEP) * nx + Math.floor(x / STEP)] = 1;
    }
  }
  const ids: Map<number, number> = new Map();
  const verts: number[] = [];
  const tris: number[] = [];
  const vert = (i: number, j: number): number => {
    const k: number = j * (nx + 1) + i;
    const known: number | undefined = ids.get(k);
    if (known !== undefined) return known;
    const x: number = ox + Math.min(i * STEP, w);
    const y: number = oy + Math.min(j * STEP, h);
    const id: number = verts.length / 6;
    ids.set(k, id);
    verts.push(x, y, ...weights(x, y, segs));
    return id;
  };
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      if (!used[j * nx + i]) continue;
      const a: number = vert(i, j), b: number = vert(i + 1, j), c: number = vert(i, j + 1), d: number = vert(i + 1, j + 1);
      tris.push(a, b, c, b, d, c);
    }
  }
  if (ids.size > 65535) throw new Error(`portrait mesh: ${name} has ${ids.size} vertices, over 16-bit indices`);
  return { verts: new Float32Array(verts), tris: new Uint16Array(tris) };
}
