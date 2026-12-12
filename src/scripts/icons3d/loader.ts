import { Box3, Group, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const FRAME_SIZE = 1.5;
const loader: GLTFLoader = new GLTFLoader();

export interface LoadedModel {
  pivot: Group;
  fit: number;
}

/** Load a glb, center it on a pivot and compute the scale that fits the frame. */
export async function loadModel(url: string): Promise<LoadedModel> {
  const gltf = await loader.loadAsync(url);
  const box: Box3 = new Box3().setFromObject(gltf.scene);
  const center: Vector3 = box.getCenter(new Vector3());
  const size: Vector3 = box.getSize(new Vector3());
  gltf.scene.position.sub(center);
  const pivot: Group = new Group();
  pivot.add(gltf.scene);
  return { pivot, fit: FRAME_SIZE / Math.max(size.x, size.y, size.z) };
}
