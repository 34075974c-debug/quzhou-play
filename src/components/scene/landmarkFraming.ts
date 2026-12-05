import * as T from "three";
import { landmarks, type Landmark } from "./scene-types";

// The painting and the model share this reference frustum. Panning its crop
// preserves the perspective of both even when the viewport is very narrow.
const sourceWidth = 1600, sourceHeight = 900;
export type View = { x: number; y: number; width: number; height: number };

export function landmarkBounds(group: T.Object3D, reference: T.Camera, id: Landmark) {
  const bounds = new T.Box2();
  group.updateWorldMatrix(true, true);
  group.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    const geometry = object.geometry as T.BufferGeometry;
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (!box) return;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const point = new T.Vector3(x, y, z).applyMatrix4(object.matrixWorld).project(reference);
          bounds.expandByPoint(new T.Vector2((1 + point.x) / 2, (1 - point.y) / 2));
        }
  });
  if (id === "wall") {
    // The rampart crosses the whole painting. Frame the walkable section
    // described by its marker, bounded by the actual wall geometry.
    const { x, y } = landmarks.wall;
    bounds.intersect(new T.Box2(new T.Vector2(x - .11, y - .09), new T.Vector2(x + .11, y + .1)));
  }
  return bounds;
}

export function frameView(width: number, height: number, pan: number, target?: T.Box2): View {
  const aspect = width / height;
  let w = Math.min(sourceWidth, sourceHeight * aspect), h = w / aspect;
  if (!target || target.isEmpty())
    return { x: (sourceWidth - w) * pan, y: (sourceHeight - h) / 2, width: w, height: h };

  const size = target.getSize(new T.Vector2());
  const center = target.getCenter(new T.Vector2());
  const narrow = width <= 700;
  const scale = T.MathUtils.clamp(Math.max(size.x * sourceWidth / (w * (narrow ? .82 : .52)), size.y * sourceHeight / (h * .83)), .66, 1);
  w *= scale;
  h *= scale;
  const x = T.MathUtils.clamp(center.x * sourceWidth - (narrow ? .5 : .68) * w, 0, sourceWidth - w);
  const y = T.MathUtils.clamp(center.y * sourceHeight - h * .5, 0, sourceHeight - h);
  return { x, y, width: w, height: h };
}

export function applyView(view: View, camera: T.PerspectiveCamera, reference: T.PerspectiveCamera) {
  camera.setViewOffset(sourceWidth, sourceHeight, view.x, view.y, view.width, view.height);
  camera.projectionMatrix.elements[8] += reference.projectionMatrix.elements[8] * sourceWidth / view.width;
  camera.projectionMatrix.elements[9] += reference.projectionMatrix.elements[9] * sourceHeight / view.height;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
