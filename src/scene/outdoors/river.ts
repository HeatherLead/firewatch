import * as THREE from 'three'
import { sampleRidgeSurface, WOODED_HILLS } from '@/scene/outdoors/ridges'

const SEGMENTS = 64
const START_SLOPE = 0.12

/** Bearing (radians) of the river as it winds up the valley between the wooded hills. */
function riverBearing(slope: number): number {
  const narrowing = 1 - slope * 0.75
  return THREE.MathUtils.degToRad(-11 + Math.sin(slope * 13) * 4.4 * narrowing)
}

function riverHalfWidth(slope: number): number {
  return THREE.MathUtils.degToRad(THREE.MathUtils.lerp(2.4, 0.4, slope))
}

/** Bearing (radians) of the water's edge on the meadow side. */
export function riverLeftBank(slope: number): number {
  return riverBearing(slope) - riverHalfWidth(slope) - THREE.MathUtils.degToRad(0.7)
}

const MEADOW_EDGE = THREE.MathUtils.degToRad(-52)

/**
 * 1 where no drawn trees may stand: the river plus the whole meadow left of it, out past the
 * edge of the front window. 0 in the forest.
 */
export function meadowClearing(bearing: number, slope: number): number {
  const rightBank = riverBearing(slope) + riverHalfWidth(slope) + THREE.MathUtils.degToRad(0.4)
  const pastRiver = THREE.MathUtils.smoothstep(bearing, rightBank, rightBank + THREE.MathUtils.degToRad(1.6))
  const pastMeadow = 1 - THREE.MathUtils.smoothstep(bearing, MEADOW_EDGE - 0.08, MEADOW_EDGE)
  return 1 - Math.max(pastRiver, pastMeadow)
}

export function buildRiverGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()
  for (let i = 0; i <= SEGMENTS; i++) {
    const slope = THREE.MathUtils.lerp(START_SLOPE, 1, i / SEGMENTS)
    for (const side of [-1, 0, 1]) {
      sampleRidgeSurface(WOODED_HILLS, riverBearing(slope) + side * riverHalfWidth(slope), slope, p)
      // Lift just clear of the hill mesh
      positions.push(p.x * 0.995, p.y + 0.12, p.z * 0.995)
    }
    if (i < SEGMENTS) {
      const a = i * 3
      indices.push(a, a + 1, a + 4, a, a + 4, a + 3, a + 1, a + 2, a + 5, a + 1, a + 5, a + 4)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  return geo
}
