import * as THREE from 'three'

/**
 * Project a 3D object's world position into 2D screen-space coordinates.
 *
 * Pure helper shared by the orbit stage (`AtlasOrbit3D`) and the scroll-driven
 * world stages so DOM knowledge nodes can be positioned over the canvas without
 * baking text into WebGL. Behavior is intentionally identical to the original
 * inline implementation that lived in `AtlasOrbit3D.tsx`.
 */
export function projectPoint({
  object,
  camera,
  width,
  height,
  radius,
}: {
  object: THREE.Object3D
  camera: THREE.Camera
  width: number
  height: number
  radius: number
}) {
  const worldPosition = new THREE.Vector3()
  object.getWorldPosition(worldPosition)
  const projected = worldPosition.clone().project(camera)
  const distance = camera.position.distanceTo(worldPosition)

  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height + Math.max(18, radius * 20),
    visible: projected.z > -1 && projected.z < 1,
    depth: projected.z,
    scale: THREE.MathUtils.clamp(1.18 - distance / 18, 0.78, 1.08),
  }
}
