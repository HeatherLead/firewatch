import * as THREE from 'three'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import { valueNoise1D } from '@/scene/outdoors/outdoorUtils'

/**
 * Local space of the bluff: origin at its foot below the falls, +Y up, +Z out toward the tower.
 * The bluff ends in a corner just left of x = 0, where the stream spills over, and climbs to
 * the right until it leaves the window.
 */
const LEFT = -3.2
const RIGHT = 13
const COLUMNS = 40
const FACE_ROWS = 14
const PLATEAU_ROWS = 3
export const LIP_Y = 4.6

const [FALLS_X, , FALLS_Z] = OUTDOOR_POSITIONS.waterfall
export const FALLS_YAW = Math.atan2(-FALLS_X, -FALLS_Z)

const FALLS_BEARING = Math.atan2(FALLS_X, -FALLS_Z)
const FALLS_RADIUS = Math.hypot(FALLS_X, FALLS_Z)

/** 1 on the line of sight between the tower and the falls, where forest would hide them. */
export function fallsClearing(bearing: number, radius: number): number {
  if (radius > FALLS_RADIUS + 3) return 0
  const offset = Math.abs(THREE.MathUtils.radToDeg(bearing - FALLS_BEARING) + 0.4)
  return 1 - THREE.MathUtils.smoothstep(offset, 2, 4)
}

const bump = (x: number, center: number, width: number) => Math.exp(-Math.pow((x - center) / width, 2))

export function rimHeight(x: number): number {
  const corner = THREE.MathUtils.smoothstep(x, LEFT, -0.9)
  const climb = THREE.MathUtils.smoothstep(x, 0.7, 7) * 3.4
  // Blocky ledges rather than a smooth curve
  const ledges = valueNoise1D(Math.floor(x * 0.9) * 3.1) * 0.55 + valueNoise1D(x * 1.4) * 0.25
  const rim = THREE.MathUtils.lerp(-2, LIP_Y + 0.35 + climb + ledges, corner)
  return THREE.MathUtils.lerp(rim, LIP_Y, bump(x, 0.35, 0.75))
}

export function cliffFaceZ(x: number, y: number): number {
  const lean = -y * 0.12
  const buttresses = valueNoise1D(x * 0.45 + y * 0.08 + 2) * 1.3 + valueNoise1D(x * 1.1 - y * 0.2 + 5) * 0.45
  const strata = valueNoise1D(y * 1.2 + x * 0.2) * 0.5
  // The free end turns away from the tower, so no thin edge pokes out beside the falls
  const solid = THREE.MathUtils.smoothstep(x, LEFT, -1.5)
  const relief = (buttresses + strata) * (1 - bump(x, 0, 0.9) * 0.7) * solid
  return lean + relief - 0.7 * bump(x, 0, 0.9) - (1 - solid) * 2.5
}

export function buildCliffGeometry(): THREE.BufferGeometry {
  const rows = FACE_ROWS + PLATEAU_ROWS
  const cols = rows + 1
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= COLUMNS; i++) {
    const x = THREE.MathUtils.lerp(LEFT, RIGHT, i / COLUMNS)
    const rim = rimHeight(x)
    for (let j = 0; j <= rows; j++) {
      let y: number
      let z: number
      if (j <= FACE_ROWS) {
        y = THREE.MathUtils.lerp(-4, rim, j / FACE_ROWS)
        z = cliffFaceZ(x, y)
      } else {
        const back = (j - FACE_ROWS) / PLATEAU_ROWS
        y = rim - back * back * 2.5
        z = cliffFaceZ(x, rim) - back * 8
      }
      positions.push(x, y, z)
      uvs.push(x * 0.09, y * 0.035 + z * 0.02)
    }
  }
  for (let i = 0; i < COLUMNS; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * cols + j
      const b = a + cols
      indices.push(a, b, b + 1, a, b + 1, a + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Narrow ribbon rolling over the lip, then dropping clear of the rock. */
export function buildFallGeometry(): THREE.BufferGeometry {
  const rows = 22
  const drop = 7.5
  const positions: number[] = []
  const uvs: number[] = []
  const foam: number[] = []
  const indices: number[] = []

  for (let j = 0; j <= rows; j++) {
    const t = j / rows
    const y = LIP_Y + 0.1 - t * drop
    const width = THREE.MathUtils.lerp(0.45, 1.15, Math.pow(t, 0.7))
    // Slides in from the right along the lip, then is thrown off the corner to the left
    const cx = 0.75 - 1.55 * Math.pow(t, 0.42) + valueNoise1D(t * 4 + 7) * 0.1
    const face = Math.max(...[-0.5, 0, 0.5].map((k) => cliffFaceZ(cx + k * width, Math.min(y, LIP_Y - 0.3))))
    const z = face + 0.2 + Math.sin(Math.min(t * 4, 1) * Math.PI * 0.5) * 0.35
    for (const side of [0, 1]) {
      positions.push(cx + (side - 0.5) * width, y, z)
      uvs.push(side, t * drop)
      foam.push(THREE.MathUtils.smoothstep(t, 0.6, 0.95))
    }
    if (j < rows) {
      const a = j * 2
      indices.push(a, a + 2, a + 3, a, a + 3, a + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('aFoam', new THREE.Float32BufferAttribute(foam, 1))
  geo.setIndex(indices)
  return geo
}
