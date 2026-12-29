import * as THREE from 'three'
import { sampleValleyHeight } from '@/scene/outdoors/outdoorUtils'

const ANGULAR_SEGMENTS = 72
const RING_RADII = [0, 8, 14, 21, 29, 37, 45, 53, 62]

export function buildValleyGeometry(): THREE.BufferGeometry {
  const cols = RING_RADII.length
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= ANGULAR_SEGMENTS; i++) {
    const angle = (i / ANGULAR_SEGMENTS) * Math.PI * 2
    for (const r of RING_RADII) {
      const x = Math.sin(angle) * r
      const z = Math.cos(angle) * r
      positions.push(x, sampleValleyHeight(x, z), z)
      uvs.push(x * 0.03, z * 0.03)
    }
  }
  for (let i = 0; i < ANGULAR_SEGMENTS; i++) {
    for (let s = 0; s < cols - 1; s++) {
      const a = i * cols + s
      const b = a + cols
      indices.push(a, a + 1, b + 1, a, b + 1, b)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
