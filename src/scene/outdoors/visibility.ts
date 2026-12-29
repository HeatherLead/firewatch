import * as THREE from 'three'
import { ARRIVAL_CAMERA_POSITION, CAMERA_FOCUS_PRESETS, SEATED_CAMERA_POSITION } from '@/content/cameraPresets'
import { CABIN_DIMS } from '@/scene/cabinConfig'

type Vec3 = [number, number, number]

/** Every place the camera can stand: the chair (over its adjustable height), the arrival, the stations and the flights between. */
const EYES: Vec3[] = [1, SEATED_CAMERA_POSITION[1], 1.5].map((y) => [SEATED_CAMERA_POSITION[0], y, SEATED_CAMERA_POSITION[2]])
for (const position of [ARRIVAL_CAMERA_POSITION, ...Object.values(CAMERA_FOCUS_PRESETS).map((preset) => preset.position)]) {
  for (const t of [0.33, 0.67, 1]) {
    EYES.push(SEATED_CAMERA_POSITION.map((v, i) => THREE.MathUtils.lerp(v, position[i], t)) as Vec3)
  }
}

/** Window openings: which wall (0 = x, 2 = z), its position, and the span along the other axis. */
const OPENINGS: { axis: 0 | 2; wall: number; from: number; to: number }[] = [
  { axis: 2, wall: -2.29, from: -2.52, to: -0.92 },
  { axis: 2, wall: -2.29, from: 0.78, to: 2.28 },
  { axis: 0, wall: -2.74, from: -0.45, to: 1.15 },
  { axis: 0, wall: 2.74, from: -0.86, to: 1.24 },
  { axis: 2, wall: 2.29, from: -1.2, to: 1.2 },
]
const MARGIN = 0.2

/** Whether a point outside can be seen through any window from any camera position. */
export function visibleFromCabin(x: number, y: number, z: number): boolean {
  const point = [x, y, z]
  for (const { axis, wall, from, to } of OPENINGS) {
    // The point must lie beyond this wall
    if ((point[axis] - wall) * Math.sign(wall) <= 0) continue
    const side = axis === 0 ? 2 : 0
    for (const eye of EYES) {
      const t = (wall - eye[axis]) / (point[axis] - eye[axis])
      const along = eye[side] + (point[side] - eye[side]) * t
      if (along < from - MARGIN || along > to + MARGIN) continue
      const height = eye[1] + (y - eye[1]) * t
      if (height > CABIN_DIMS.windowBottomY - MARGIN && height < CABIN_DIMS.windowTopY + MARGIN) return true
    }
  }
  return false
}

/** Same for something upright, such as a tree. */
export function uprightVisible(x: number, y: number, z: number, height: number, halfWidth: number): boolean {
  const distance = Math.hypot(x, z) || 1
  const sx = (z / distance) * halfWidth
  const sz = (-x / distance) * halfWidth
  for (const h of [0, 0.35, 0.7, 1]) {
    for (const s of [-1, 0, 1]) if (visibleFromCabin(x + sx * s, y + height * h, z + sz * s)) return true
  }
  return false
}

/** Drops triangles from an indexed geometry. The scenery is static, so this is done once. */
export function keepTriangles(
  geo: THREE.BufferGeometry,
  keep: (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => boolean,
): THREE.BufferGeometry {
  const { index, attributes } = geo
  if (!index) return geo
  const kept: number[] = []
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
  for (let i = 0; i < index.count; i += 3) {
    const [ia, ib, ic] = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
    a.fromBufferAttribute(attributes.position, ia)
    b.fromBufferAttribute(attributes.position, ib)
    c.fromBufferAttribute(attributes.position, ic)
    if (keep(a, b, c)) kept.push(ia, ib, ic)
  }
  geo.setIndex(kept)
  return geo
}

/** Drops the triangles no window ever shows. */
export function keepVisible(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const between = (p: THREE.Vector3, q: THREE.Vector3) => visibleFromCabin((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2)
  const at = (p: THREE.Vector3) => visibleFromCabin(p.x, p.y, p.z)
  return keepTriangles(
    geo,
    (a, b, c) =>
      at(a) || at(b) || at(c) || between(a, b) || between(b, c) || between(c, a) ||
      visibleFromCabin((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3),
  )
}

const SECTORS = 4

/**
 * Cuts a ring around the tower into quarters that share its vertices, so the frustum check can
 * skip whatever lies behind the camera. Dispose every returned geometry.
 */
export function splitRing(geo: THREE.BufferGeometry): THREE.BufferGeometry[] {
  const { index, attributes } = geo
  if (!index) return [geo]
  const { position } = attributes
  const buckets: number[][] = Array.from({ length: SECTORS }, () => [])
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i)
    // First quarter is centered on the front window
    const turn = Math.atan2(position.getX(a), -position.getZ(a)) / (Math.PI * 2) + 1 / (SECTORS * 2) + 1
    buckets[Math.floor((turn % 1) * SECTORS)].push(a, index.getX(i + 1), index.getX(i + 2))
  }
  const p = new THREE.Vector3()
  return buckets
    .filter((indices) => indices.length > 0)
    .map((indices) => {
      const sector = new THREE.BufferGeometry()
      for (const [name, attribute] of Object.entries(attributes)) sector.setAttribute(name, attribute)
      sector.setIndex(indices)
      // Bounds of the triangles used, not of the shared vertex list
      const box = new THREE.Box3()
      for (const i of indices) box.expandByPoint(p.fromBufferAttribute(position, i))
      sector.boundingBox = box
      sector.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
      return sector
    })
}
