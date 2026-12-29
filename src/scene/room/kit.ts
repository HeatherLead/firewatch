import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Vec3 = [number, number, number]

interface Placement {
  at?: Vec3
  rotate?: Vec3
}

/**
 * Small modelling kit for props. Every shape carries its color in the vertices, so a whole prop
 * merges into one geometry and one draw call per surface type.
 */
function finish(geometry: THREE.BufferGeometry, color: string, { at = [0, 0, 0], rotate }: Placement): THREE.BufferGeometry {
  const geo = geometry.index ? geometry.toNonIndexed() : geometry
  if (geo !== geometry) geometry.dispose()
  if (rotate) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotate)))
  geo.translate(...at)
  const { r, g, b } = new THREE.Color(color)
  const count = geo.attributes.position.count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

export const box = (color: string, size: Vec3, at?: Vec3, rotate?: Vec3) =>
  finish(new THREE.BoxGeometry(...size), color, { at, rotate })

export const cylinder = (color: string, top: number, bottom: number, height: number, at?: Vec3, rotate?: Vec3, sides = 14) =>
  finish(new THREE.CylinderGeometry(top, bottom, height, sides), color, { at, rotate })

export const ball = (color: string, radius: number, at?: Vec3) =>
  finish(new THREE.SphereGeometry(radius, 10, 7), color, { at })

export const ring = (color: string, radius: number, tube: number, at?: Vec3, rotate?: Vec3, arc = Math.PI * 2) =>
  finish(new THREE.TorusGeometry(radius, tube, 5, Math.ceil((arc / Math.PI) * (radius > 0.15 ? 18 : 9)), arc), color, { at, rotate })

/** Turned shape from [radius, height] pairs, bottom to top. */
export const turned = (color: string, profile: [number, number][], at?: Vec3, rotate?: Vec3, sides = 16) =>
  finish(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), sides), color, { at, rotate })

/** Rod between two points. */
export function rod(color: string, from: Vec3, to: Vec3, radius: number, sides = 6): THREE.BufferGeometry {
  const a = new THREE.Vector3(...from)
  const dir = new THREE.Vector3(...to).sub(a)
  const geo = new THREE.CylinderGeometry(radius, radius, dir.length(), sides)
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()))
  const mid = a.addScaledVector(dir, 0.5)
  return finish(geo, color, { at: [mid.x, mid.y, mid.z] })
}

export function tube(color: string, points: Vec3[], radius: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return finish(new THREE.TubeGeometry(curve, points.length * 3, radius, 5), color, {})
}

/**
 * Stuffed upholstery: a superellipsoid. High `firmness` is a block with eased edges, low is a
 * plump pillow.
 */
export function cushion(color: string, size: Vec3, at?: Vec3, rotate?: Vec3, firmness = 6): THREE.BufferGeometry {
  const cube = firmness > 6.5 ? new THREE.BoxGeometry(2, 2, 2, 4, 4, 4) : new THREE.BoxGeometry(2, 2, 2, 6, 4, 6)
  cube.deleteAttribute('uv')
  cube.deleteAttribute('normal')
  const geo = mergeVertices(cube, 1e-4)
  cube.dispose()
  const pos = geo.attributes.position
  // Pull vertices toward the edges, where the curvature is
  const ease = (v: number) => Math.sin((v * Math.PI) / 2)
  for (let i = 0; i < pos.count; i++) {
    const p = [ease(pos.getX(i)), ease(pos.getY(i)), ease(pos.getZ(i))]
    const k = p.reduce((sum, v) => sum + Math.abs(v) ** firmness, 0) ** (-1 / firmness)
    pos.setXYZ(i, (p[0] * k * size[0]) / 2, (p[1] * k * size[1]) / 2, (p[2] * k * size[2]) / 2)
  }
  // Normals from the true surface, so few vertices still shade as a smooth curve
  const normals = new Float32Array(pos.count * 3)
  const n = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const slope = (v: number, s: number) => (Math.sign(v) * Math.abs((v * 2) / s) ** (firmness - 1)) / s
    n.set(slope(pos.getX(i), size[0]), slope(pos.getY(i), size[1]), slope(pos.getZ(i), size[2])).normalize()
    n.toArray(normals, i * 3)
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2))
  return finish(geo, color, { at, rotate })
}

/** Cloth hanging along `path` (y, z pairs), `width` wide in X, with folds that grow toward the hem. */
export function drape(width: number, path: [number, number][], at: Vec3 = [0, 0, 0]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(path.map(([y, z]) => new THREE.Vector3(0, y, z)), false, 'catmullrom', 0.2)
  const rows = 18
  const columns = 12
  const length = curve.getLength()
  const geo = new THREE.PlaneGeometry(1, 1, columns, rows)
  const { position, uv } = geo.attributes
  const p = new THREE.Vector3()
  for (let row = 0; row <= rows; row++) {
    const v = row / rows
    curve.getPointAt(v, p)
    const loose = Math.abs(v - 0.5) * 2
    for (let c = 0; c <= columns; c++) {
      const u = c / columns
      const i = row * (columns + 1) + c
      const fold = Math.sin(u * 15 + v * 2) * 0.007 * loose
      position.setXYZ(i, (u - 0.5) * width * (1 + 0.04 * loose), p.y + fold * 0.4, p.z + fold)
      uv.setXY(i, (u - 0.5) * width, v * length)
    }
  }
  geo.computeVertexNormals()
  geo.translate(...at)
  return geo
}

/** Joins kit shapes into one geometry and frees the parts. */
export function join(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return merged
}

/** Replaces UVs with room-scale ones projected along each face, so patterns never stretch. */
export function projectUv(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const { position: p, normal: n, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
    if (y >= x && y >= z) uv.setXY(i, p.getX(i), p.getZ(i))
    else if (x > z) uv.setXY(i, p.getZ(i), p.getY(i))
    else uv.setXY(i, p.getX(i), p.getY(i))
  }
  return geo
}
