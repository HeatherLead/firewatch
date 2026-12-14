import * as THREE from 'three'

/** Deterministic pseudo-random helper in [0, 1). */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

/** Wraps an angular difference into [-PI, +PI]. */
export function wrapAngleDiff(a: number, b: number): number {
  let d = a - b
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return d
}

/** Polynomial smooth maximum for merging overlapping mountain massifs organically. */
export function smoothMax(a: number, b: number, k = 3.2): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + h * h * k * 0.25
}

/** Smooth 1D value noise in [-1, 1] for non-periodic terrain variation. */
export function valueNoise1D(x: number): number {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return THREE.MathUtils.lerp(seededRandom(i), seededRandom(i + 1), u) * 2 - 1
}

/** Domain-warped 2-octave ridged detail in [0, 1] for mountain crests. */
export function ridgedDetail(angle: number, seed: number): number {
  const warp = valueNoise1D(angle * 2.3 + seed) * 0.45
  const a = angle + warp
  const o1 = 1 - Math.abs(valueNoise1D(a * 4.5 + seed * 1.7))
  const o2 = 1 - Math.abs(valueNoise1D(a * 9.5 + seed * 3.1))
  return o1 * 0.68 + o2 * 0.32
}

/** Computes midpoint, length, and Euler orientation for a Y-aligned cylinder connecting two 3D points. */
export function computeSegmentTransform3D(
  a: [number, number, number],
  b: [number, number, number],
) {
  const up = new THREE.Vector3(0, 1, 0)
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const length = dir.length()
  dir.normalize()
  const quat = new THREE.Quaternion().setFromUnitVectors(up, dir)
  const euler = new THREE.Euler().setFromQuaternion(quat)

  return {
    midpoint: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as [number, number, number],
    length,
    rotation: [euler.x, euler.y, euler.z] as [number, number, number],
  }
}
