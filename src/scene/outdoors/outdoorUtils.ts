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

/** Domain-warped 3-octave ridged detail in [0, 1] for crisp jagged mountain crests. */
export function ridgedDetail(angle: number, seed: number): number {
  const warp = valueNoise1D(angle * 2.4 + seed) * 0.42
  const a = angle + warp
  const o1 = 1 - Math.abs(valueNoise1D(a * 4.5 + seed * 1.7))
  const o2 = 1 - Math.abs(valueNoise1D(a * 10.2 + seed * 3.1))
  const o3 = 1 - Math.abs(valueNoise1D(a * 21.0 + seed * 5.7))
  return o1 * 0.56 + o2 * 0.29 + o3 * 0.15
}

/** Winding stream centerline X coordinate flowing from the mountain waterfall [19.4, -47] down the front valley. */
export function sampleStreamCenterX(z: number): number {
  const t = THREE.MathUtils.clamp((-z - 14) / 31.5, 0, 1)
  const meander = -2.2 + Math.sin(t * Math.PI * 1.9) * 3.6
  const waterfallSweep = Math.pow(THREE.MathUtils.smoothstep(t, 0.35, 1.0), 1.4) * 19.6
  return meander + waterfallSweep
}

/**
 * Continuous rolling Wyoming valley heightfield (R = 5m .. 62m) under and around
 * the lookout tower, with wooded ridges rising on the flanks and a carved river gorge.
 */
export function sampleValleyHeight(x: number, z: number): number {
  const r = Math.hypot(x, z)
  const angle = Math.atan2(x, z)

  // Gentle mound right under the lookout stilts smoothly dropping into the basin
  const mound = Math.exp(-Math.pow(r / 11.5, 2)) * 2.2 - 7.6
  const hillMask = THREE.MathUtils.smoothstep(r, 11, 24) * (1 - THREE.MathUtils.smoothstep(r, 48, 62))

  // Asymmetric rolling forest ridges & spurs
  const broad =
    Math.sin(x * 0.085 + 0.6) * Math.cos(z * 0.075 - 0.4) * 2.4 +
    valueNoise1D(angle * 3.2 + r * 0.06) * 1.45
  const spurs = (ridgedDetail(angle * 1.6, 2.7) - 0.35) * 2.6

  let y = mound + hillMask * (broad * 0.72 + spurs * 0.65 + 1.1)

  // Carve the front valley river basin cleanly so the stream never clips
  if (z < -10) {
    const streamX = sampleStreamCenterX(z)
    const dStream = Math.abs(x - streamX)
    const basinMask = (1 - THREE.MathUtils.smoothstep(dStream, 2.2, 11.5)) * THREE.MathUtils.smoothstep(-z, 10, 18)
    y = THREE.MathUtils.lerp(y, -8.35, basinMask * 0.92)
  }

  // Keep the waterfall plunge pool basin cleanly sunken into the mountain base at [19.4, -47]
  const dWaterfall = Math.hypot(x - 19.4, z + 45.5)
  if (dWaterfall < 11) {
    const wfMask = 1 - THREE.MathUtils.smoothstep(dWaterfall, 2.5, 11)
    y = THREE.MathUtils.lerp(y, -7.95, wfMask * 0.92)
  }

  return y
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
