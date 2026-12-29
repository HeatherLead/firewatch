import * as THREE from 'three'
import { seededRandom, smoothMax } from '@/scene/outdoors/outdoorUtils'
import type { MountainMaterialOptions } from '@/shaders/mountainShader'

/**
 * Bearings are degrees clockwise from the front window (-Z): 0 = front, 90 = right wall,
 * 180 = back, -90 = left wall.
 */
interface Peak {
  bearing: number
  /** World height of the summit */
  y: number
  /** Degrees over which each flank falls to the range floor */
  left: number
  right: number
}

export interface RidgeRange {
  innerRadius: number
  crestRadius: number
  baseY: number
  /** Crest height between peaks */
  floorY: number
  peaks: Peak[]
  /** Height of spurs & gullies on the slope */
  relief: number
  /** Spurs per radian */
  spurFrequency: number
  crestDetail: number
  seed: number
  segments: number
  rows: number
  material: MountainMaterialOptions
}

/**
 * Forced-perspective vista: five concentric ranges from the wooded near ridge to the palest
 * horizon range. The front keeps a V-shaped gap right of the main peak for the setting sun.
 */
export const NEAR_RIDGE: RidgeRange = {
  innerRadius: 40,
  crestRadius: 60,
  baseY: -9.5,
  floorY: -6,
  relief: 2.6,
  spurFrequency: 7,
  crestDetail: 1.2,
  seed: 3,
  segments: 200,
  rows: 7,
  material: { depth: 0.3, treeline: 30, rockiness: 0, mist: [-7, -1] },
  peaks: [
    { bearing: -66, y: 3.2, left: 20, right: 16 },
    { bearing: 33, y: 5.5, left: 22, right: 20 },
    { bearing: 58, y: 3.4, left: 24, right: 26 },
    { bearing: 104, y: 2.6, left: 25, right: 25 },
    { bearing: 146, y: 3, left: 25, right: 25 },
    { bearing: -176, y: 1.6, left: 24, right: 20 },
    // Shoulder that hides most of the wildfire (Wildfire.tsx)
    { bearing: -137, y: 6.5, left: 20, right: 15 },
    { bearing: -96, y: 3.6, left: 28, right: 26 },
  ],
}

export const WOODED_HILLS: RidgeRange = {
  innerRadius: 64,
  crestRadius: 84,
  baseY: -7,
  floorY: -0.5,
  relief: 4.2,
  spurFrequency: 6,
  crestDetail: 1.8,
  seed: 11,
  segments: 220,
  rows: 8,
  material: { depth: 0.47, treeline: 9, rockiness: 0.6, mist: [-5, 5] },
  peaks: [
    { bearing: -40, y: 11.5, left: 26, right: 20 },
    { bearing: -22, y: 6, left: 12, right: 11 },
    { bearing: 11, y: 7, left: 14, right: 14 },
    { bearing: 36, y: 12, left: 22, right: 26 },
    { bearing: 78, y: 8.5, left: 25, right: 25 },
    { bearing: 122, y: 8, left: 26, right: 25 },
    { bearing: 168, y: 7, left: 25, right: 25 },
    { bearing: -88, y: 9.5, left: 26, right: 25 },
  ],
}

const MAIN_PEAKS: RidgeRange = {
  innerRadius: 88,
  crestRadius: 110,
  baseY: -9.5,
  floorY: 6,
  relief: 14,
  spurFrequency: 6.5,
  crestDetail: 3.2,
  seed: 23,
  segments: 320,
  rows: 12,
  material: { depth: 0.66, treeline: 13, rockiness: 0.9, mist: [-2, 14] },
  peaks: [
    { bearing: -13, y: 32, left: 21, right: 16 },
    { bearing: -34, y: 21, left: 16, right: 14 },
    { bearing: 29, y: 24, left: 17, right: 19 },
    { bearing: 47, y: 19, left: 14, right: 20 },
    { bearing: 82, y: 21, left: 22, right: 24 },
    { bearing: 122, y: 16, left: 22, right: 22 },
    { bearing: 160, y: 20, left: 24, right: 22 },
    { bearing: -160, y: 15, left: 20, right: 18 },
    { bearing: -116, y: 17, left: 22, right: 20 },
    { bearing: -76, y: 22, left: 22, right: 24 },
  ],
}

const FAR_RANGE: RidgeRange = {
  innerRadius: 114,
  crestRadius: 132,
  baseY: -9.5,
  floorY: 12,
  relief: 8,
  spurFrequency: 5,
  crestDetail: 3,
  seed: 37,
  segments: 240,
  rows: 6,
  material: { depth: 0.84, treeline: 16, rockiness: 0.8, mist: [4, 21] },
  peaks: [
    { bearing: 4, y: 20, left: 13, right: 11 },
    { bearing: -28, y: 28, left: 18, right: 14 },
    { bearing: 38, y: 27, left: 18, right: 20 },
    { bearing: 66, y: 26, left: 18, right: 20 },
    { bearing: 104, y: 25, left: 22, right: 22 },
    { bearing: 142, y: 24, left: 20, right: 22 },
    { bearing: -178, y: 26, left: 22, right: 22 },
    { bearing: -138, y: 24, left: 20, right: 20 },
    { bearing: -98, y: 26, left: 20, right: 20 },
    { bearing: -58, y: 29, left: 20, right: 18 },
  ],
}

const HORIZON_RANGE: RidgeRange = {
  innerRadius: 136,
  crestRadius: 150,
  baseY: -9.5,
  floorY: 19,
  relief: 4,
  spurFrequency: 4,
  crestDetail: 2.4,
  seed: 51,
  segments: 200,
  rows: 3,
  material: { depth: 0.96, treeline: 60, rockiness: 0, mist: [10, 32] },
  peaks: [
    { bearing: 12, y: 27, left: 16, right: 15 },
    { bearing: -46, y: 34, left: 22, right: 18 },
    { bearing: 56, y: 33, left: 18, right: 22 },
    { bearing: 120, y: 31, left: 28, right: 28 },
    { bearing: -160, y: 31, left: 28, right: 28 },
    { bearing: -100, y: 32, left: 22, right: 22 },
  ],
}

export const RIDGE_RANGES = [NEAR_RIDGE, WOODED_HILLS, MAIN_PEAKS, FAR_RANGE, HORIZON_RANGE]

/** Neighbouring samples share lattice corners, so remembering them saves seconds of startup. */
const latticeCache = new Map<number, number>()

function latticeValue(seed: number): number {
  let value = latticeCache.get(seed)
  if (value === undefined) {
    value = seededRandom(seed)
    latticeCache.set(seed, value)
  }
  return value
}

function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const s = (t: number) => t * t * (3 - 2 * t)
  const u = s(x - xi)
  const v = s(y - yi)
  const w = s(z - zi)
  const at = (i: number, j: number, k: number) =>
    latticeValue((xi + i) * 1.37 + (yi + j) * 57.91 + (zi + k) * 113.53)
  const lerp = THREE.MathUtils.lerp
  return lerp(
    lerp(lerp(at(0, 0, 0), at(1, 0, 0), u), lerp(at(0, 1, 0), at(1, 1, 0), u), v),
    lerp(lerp(at(0, 0, 1), at(1, 0, 1), u), lerp(at(0, 1, 1), at(1, 1, 1), u), v),
    w,
  )
}

/** Ridged fbm in [0, 1] sampled around a circle, so it wraps cleanly at the back of the world. */
function ridgedOnCircle(bearing: number, z: number, frequency: number, seed: number): number {
  let sum = 0
  let amp = 0.6
  let f = frequency
  for (let o = 0; o < 3; o++) {
    const n = noise3(Math.sin(bearing) * f + seed, Math.cos(bearing) * f + seed, z * (1 + o) + seed)
    sum += (1 - Math.abs(n * 2 - 1)) * amp
    amp *= 0.5
    f *= 2.1
  }
  return sum / 1.05
}

function crestHeight(range: RidgeRange, bearing: number): number {
  let h = range.floorY
  const deg = THREE.MathUtils.radToDeg(bearing)
  for (const p of range.peaks) {
    const d = ((((deg - p.bearing) % 360) + 540) % 360) - 180
    const t = Math.abs(d) / (d < 0 ? p.left : p.right)
    if (t < 1) {
      h = smoothMax(h, range.floorY + (p.y - range.floorY) * Math.pow(1 - t, 1.12), 1.4)
    }
  }
  const jag = ridgedOnCircle(bearing, 0.5, range.spurFrequency * 2.2, range.seed + 5) - 0.55
  return h + jag * range.crestDetail
}

/** Point on a range: `bearing` in radians, `slope` 0 = foot, 1 = crest. */
export function sampleRidge(range: RidgeRange, bearing: number, slope: number, out: THREE.Vector3): THREE.Vector3 {
  const crest = crestHeight(range, bearing)
  // Swing the spurs sideways as they descend so they rake across the slope
  const rake = (1 - slope) * Math.sin(bearing * 5 + range.seed) * 0.24
  const spur = ridgedOnCircle(bearing + rake, slope * 0.9, range.spurFrequency, range.seed) - 0.5
  const envelope = Math.pow(Math.sin(Math.PI * Math.min(slope * 0.94 + 0.03, 1)), 0.7)
  const y = THREE.MathUtils.lerp(range.baseY, crest, Math.pow(slope, 1.1)) + spur * range.relief * envelope
  const r = THREE.MathUtils.lerp(range.innerRadius, range.crestRadius, slope) - spur * range.relief * 0.5 * envelope
  return out.set(Math.sin(bearing) * r, y, -Math.cos(bearing) * r)
}

const vertexCache = new Map<RidgeRange, Float32Array>()

/** Mesh vertices of a range, computed once: (segments + 1) columns of (rows + 1) points. */
function ridgeVertices(range: RidgeRange): Float32Array {
  let vertices = vertexCache.get(range)
  if (!vertices) {
    const { segments, rows } = range
    vertices = new Float32Array((segments + 1) * (rows + 1) * 3)
    const p = new THREE.Vector3()
    for (let i = 0; i <= segments; i++) {
      for (let s = 0; s <= rows; s++) {
        sampleRidge(range, (i / segments) * Math.PI * 2 - Math.PI, s / rows, p)
        p.toArray(vertices, (i * (rows + 1) + s) * 3)
      }
    }
    vertexCache.set(range, vertices)
  }
  return vertices
}

const CORNERS = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]

/** Like sampleRidge, but on the faceted mesh that is actually drawn, for things standing on it. */
export function sampleRidgeSurface(
  range: RidgeRange,
  bearing: number,
  slope: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const u = ((bearing + Math.PI) / (Math.PI * 2)) * range.segments
  const v = THREE.MathUtils.clamp(slope, 0, 1) * range.rows
  const i = THREE.MathUtils.clamp(Math.floor(u), 0, range.segments - 1)
  const j = Math.min(Math.floor(v), range.rows - 1)
  const vertices = ridgeVertices(range)
  const corner = (di: number, dj: number) =>
    CORNERS[di * 2 + dj].fromArray(vertices, ((i + di) * (range.rows + 1) + j + dj) * 3)
  const near = corner(0, 0).lerp(corner(1, 0), u - i)
  const far = corner(0, 1).lerp(corner(1, 1), u - i)
  return out.lerpVectors(near, far, v - j)
}

/** Middle of the camera's small range inside the cabin */
const EYE = new THREE.Vector3(-1.2, 1.3, -1.4)
const HORIZON_BINS = 360
/** Covers how far the horizon shifts between camera positions, as a slope */
const HORIZON_MARGIN = 0.014

const bearingOf = (p: THREE.Vector3) => Math.atan2(p.x - EYE.x, -(p.z - EYE.z))
const steepness = (p: THREE.Vector3) => (p.y - EYE.y) / Math.hypot(p.x - EYE.x, p.z - EYE.z)

/**
 * Test for points hidden behind the crests of nearer ranges, whichever way the camera stands.
 * Each range must lie wholly beyond the ones in `nearer`.
 */
export function hiddenBehind(nearer: RidgeRange[]): (p: THREE.Vector3) => boolean {
  const horizon = new Float32Array(HORIZON_BINS).fill(-Infinity)
  const p = new THREE.Vector3()
  for (const range of nearer) {
    const lowest = new Float32Array(HORIZON_BINS).fill(Infinity)
    const samples = HORIZON_BINS * 4
    for (let i = 0; i < samples; i++) {
      sampleRidgeSurface(range, (i / samples) * Math.PI * 2 - Math.PI, 1, p)
      const bin = Math.floor(((bearingOf(p) + Math.PI) / (Math.PI * 2)) * HORIZON_BINS) % HORIZON_BINS
      // A dip also counts for the bearings beside it
      for (const d of [-2, -1, 0, 1, 2]) {
        const k = (bin + d + HORIZON_BINS) % HORIZON_BINS
        lowest[k] = Math.min(lowest[k], steepness(p))
      }
    }
    for (let k = 0; k < HORIZON_BINS; k++) horizon[k] = Math.max(horizon[k], lowest[k])
  }
  return (point) => {
    const bin = Math.floor(((bearingOf(point) + Math.PI) / (Math.PI * 2)) * HORIZON_BINS) % HORIZON_BINS
    return steepness(point) < horizon[bin] - HORIZON_MARGIN
  }
}

export function buildRidgeGeometry(range: RidgeRange): THREE.BufferGeometry {
  const { segments, rows } = range
  const cols = rows + 1
  const positions = ridgeVertices(range).slice()
  const uvs: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()

  // One extra column duplicates the seam so the noise UVs can wrap
  for (let i = 0; i <= segments; i++) {
    for (let s = 0; s < cols; s++) {
      uvs.push((i / segments) * 14, positions[(i * cols + s) * 3 + 1] * 0.035)
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let s = 0; s < rows; s++) {
      const a = i * cols + s
      const b = a + cols
      indices.push(a, b, b + 1, a, b + 1, a + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()

  const normal = geo.attributes.normal
  const last = segments * cols
  for (let s = 0; s < cols; s++) {
    p.set(
      normal.getX(s) + normal.getX(last + s),
      normal.getY(s) + normal.getY(last + s),
      normal.getZ(s) + normal.getZ(last + s),
    ).normalize()
    normal.setXYZ(s, p.x, p.y, p.z)
    normal.setXYZ(last + s, p.x, p.y, p.z)
  }
  return geo
}
