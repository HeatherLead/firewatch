import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getClockFaceTexture, getPennantTexture, getPosterTexture } from '@/scene/materials/paperTextures'
import { box, cylinder } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

const TAPE = '#efe2bd'
/** Notes on the window casings and posters' tape, in room space */
const buildNotes = () => [
  box('#f0c64a', [0.07, 0.07, 0.003], [-0.872, 1.62, -2.222], [0, 0, 0.09]),
  box('#ec8a4c', [0.07, 0.07, 0.003], [-0.868, 1.53, -2.221], [0, 0, -0.06]),
  box('#f0c64a', [0.003, 0.075, 0.075], [2.671, 1.58, -0.905], [0.08, 0, 0]),
  box(TAPE, [0.07, 0.022, 0.002], [1.63, 1.83, 2.241], [0, 0, 0.5]),
  box(TAPE, [0.07, 0.022, 0.002], [1.95, 1.83, 2.241], [0, 0, -0.5]),
]
const buildClockCase = () => [
  cylinder('#2f2a29', 0.145, 0.15, 0.035, [0, 0, 0], [Math.PI / 2, 0, 0], 32),
  cylinder('#d9cba9', 0.128, 0.128, 0.038, [0, 0, 0], [Math.PI / 2, 0, 0], 32),
]

/** Pennant, clock, poster and sticky notes that make the cabin look lived in. */
export function WallDecor() {
  const pennant = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.15, 0, 0.82, 0, 0, 0, 0.15, 0], 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0.5, 0, 1], 2))
    geo.computeVertexNormals()
    return geo
  }, [])
  useEffect(() => () => pennant.dispose(), [pennant])

  return (
    <group name="wall-decor">
      <KitMesh build={buildNotes} surface="matte" castShadow={false} />
      <mesh geometry={pennant} position={[2.692, 2.33, -0.3]} rotation={[0.05, -Math.PI / 2, 0]} receiveShadow>
        <meshStandardMaterial map={getPennantTexture()} roughness={0.95} />
      </mesh>
      <group position={[2.68, 2.33, -0.72]} rotation={[0, -Math.PI / 2, 0]}>
        <KitMesh build={buildClockCase} surface="enamel" />
        <mesh position={[0, 0, 0.0195]}>
          <circleGeometry args={[0.126, 32]} />
          <meshStandardMaterial map={getClockFaceTexture()} roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[1.79, 1.62, 2.245]} rotation={[0, Math.PI, 0.02]} receiveShadow>
        <planeGeometry args={[0.36, 0.48]} />
        <meshStandardMaterial map={getPosterTexture()} roughness={0.85} />
      </mesh>
    </group>
  )
}
