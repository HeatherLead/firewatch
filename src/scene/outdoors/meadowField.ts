import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { seededRandom, valueNoise1D } from '@/scene/outdoors/outdoorUtils'
import { sampleRidgeSurface, WOODED_HILLS } from '@/scene/outdoors/ridges'
import { riverLeftBank } from '@/scene/outdoors/river'
import { keepVisible, visibleFromCabin } from '@/scene/outdoors/visibility'

/** The open hillside left of the river. Bearings in radians, slope 0 = foot, 1 = crest. */
const LEFT_EDGE = THREE.MathUtils.degToRad(-60)
const FOOT_SLOPE = 0.02
const COLUMNS = 60
const ROWS = 26

function noise2(x: number, y: number): number {
  const row = Math.floor(y)
  const f = y - row
  return THREE.MathUtils.lerp(valueNoise1D(x + row * 37.7), valueNoise1D(x + (row + 1) * 37.7), f * f * (3 - 2 * f))
}

/** Knolls and hollows, never below the hill mesh, flattening out where the water runs. */
function knolls(bearing: number, slope: number): number {
  const x = bearing * 11
  const y = slope * 5
  const height = 1.1 + noise2(x + 40, y) * 0.8 + noise2(x * 2.6 + 90, y * 2.4) * 0.3
  return height * THREE.MathUtils.smoothstep(riverLeftBank(slope) - bearing, 0, 0.09)
}

export function sampleMeadow(bearing: number, slope: number, out: THREE.Vector3): THREE.Vector3 {
  sampleRidgeSurface(WOODED_HILLS, bearing, slope, out)
  out.y += knolls(bearing, slope) + 0.08
  return out
}

const EAST = new THREE.Vector3()
const UPHILL = new THREE.Vector3()
const ORIGIN = new THREE.Vector3()

function meadowNormal(bearing: number, slope: number, out: THREE.Vector3): THREE.Vector3 {
  sampleMeadow(bearing - 0.02, slope, ORIGIN)
  sampleMeadow(bearing + 0.02, slope, EAST).sub(ORIGIN)
  sampleMeadow(bearing, Math.max(slope - 0.05, 0), ORIGIN)
  sampleMeadow(bearing, Math.min(slope + 0.05, 1), UPHILL).sub(ORIGIN)
  return out.crossVectors(EAST, UPHILL).normalize()
}

/** Whether a point on the wooded hills lies well inside the ground the meadow covers. */
export function underMeadow(p: THREE.Vector3): boolean {
  const bearing = Math.atan2(p.x, -p.z)
  const { innerRadius, crestRadius } = WOODED_HILLS
  const slope = (Math.hypot(p.x, p.z) - innerRadius) / (crestRadius - innerRadius)
  if (slope < 0.1 || slope > 0.97 || bearing < LEFT_EDGE + 0.03) return false
  // Spurs push vertices in and out, so the slope is only approximate: ask for clearance all around it
  return [-0.12, 0, 0.12].every((d) => bearing < riverLeftBank(THREE.MathUtils.clamp(slope + d, 0, 1)) - 0.03)
}

export function buildMeadowGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const banks: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()
  const cols = COLUMNS + 1
  for (let j = 0; j <= ROWS; j++) {
    const slope = THREE.MathUtils.lerp(FOOT_SLOPE, 1, j / ROWS)
    const bank = riverLeftBank(slope)
    // Runs a little way under the river so no gap opens at the water's edge
    const right = bank + 0.02
    for (let i = 0; i < cols; i++) {
      const bearing = THREE.MathUtils.lerp(LEFT_EDGE, right, i / COLUMNS)
      meadowNormal(bearing, slope, p)
      normals.push(p.x, p.y, p.z)
      sampleMeadow(bearing, slope, p)
      positions.push(p.x, p.y, p.z)
      banks.push(THREE.MathUtils.radToDeg(bank - bearing))
      if (i < COLUMNS && j < ROWS) {
        const a = j * cols + i
        indices.push(a, a + 1, a + cols + 1, a, a + cols + 1, a + cols)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('aBank', new THREE.Float32BufferAttribute(banks, 1))
  geo.setIndex(indices)
  return keepVisible(geo)
}

const GRASS_TUFTS = 1500

/** One mesh of instanced three-blade tufts. aRoot = foot position + size, aGround = slope normal + random. */
export function buildGrassGeometry(): THREE.InstancedBufferGeometry {
  const geo = new THREE.InstancedBufferGeometry()
  const blades: number[] = []
  for (const [foot, tip, height] of [[-0.24, -0.5, 0.72], [0, 0.08, 1], [0.24, 0.52, 0.66]]) {
    blades.push(foot - 0.13, 0, 0, foot + 0.13, 0, 0, tip, height, 0)
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3))

  const roots: number[] = []
  const grounds: number[] = []
  const p = new THREE.Vector3()
  for (let i = 0; i < GRASS_TUFTS; i++) {
    const r = (n: number) => seededRandom(9100 + i * 5.3 + n)
    const slope = THREE.MathUtils.lerp(FOOT_SLOPE, 1, r(0))
    const bearing = THREE.MathUtils.lerp(LEFT_EDGE, riverLeftBank(slope) - 0.004, r(1))
    // Grows in drifts, leaving worn patches between them
    const drift = noise2(bearing * 26 + 300, slope * 12)
    if (drift < -0.05 && r(2) < 0.9) continue
    sampleMeadow(bearing, slope, p)
    if (!visibleFromCabin(p.x, p.y + 0.4, p.z)) continue
    roots.push(p.x, p.y - 0.04, p.z, (0.34 + r(3) * 0.4) * (1 + drift * 0.35))
    meadowNormal(bearing, slope, p)
    grounds.push(p.x, p.y, p.z, r(4))
  }
  geo.setAttribute('aRoot', new THREE.InstancedBufferAttribute(new Float32Array(roots), 4))
  geo.setAttribute('aGround', new THREE.InstancedBufferAttribute(new Float32Array(grounds), 4))
  geo.instanceCount = roots.length / 4
  return geo
}

/** Weathered stones, mostly gathered along the water. */
export function buildStonesGeometry(): THREE.BufferGeometry {
  const p = new THREE.Vector3()
  const stones = Array.from({ length: 14 }, (_, i) => {
    const r = (n: number) => seededRandom(4400 + i * 7.9 + n)
    const slope = 0.1 + r(0) * 0.8
    const away = i < 11 ? 0.004 + r(1) * 0.025 : 0.05 + r(1) * 0.45
    const size = (0.16 + Math.pow(r(2), 2) * 0.36) * (i < 11 ? 1 : 1.3)
    sampleMeadow(riverLeftBank(slope) - away, slope, p)
    return new THREE.IcosahedronGeometry(size, size > 0.36 ? 1 : 0)
      .scale(1.3 + r(3) * 0.5, 0.7 + r(4) * 0.25, 1)
      .rotateY(r(5) * 6)
      .translate(p.x, p.y + size * 0.15, p.z)
  })
  const merged = mergeGeometries(stones)
  for (const stone of stones) stone.dispose()
  return merged
}
