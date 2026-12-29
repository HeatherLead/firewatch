import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { PinePlacement } from '@/scene/outdoors/PineBatch'
import { DRAW_ORDER, OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { TreeCards } from '@/scene/outdoors/TreeCards'
import { createFireGlowMaterial, createFlameMaterial, createSmokeMaterial } from '@/shaders/fireShader'

const PLUME = { width: 44, height: 34 }
/** Turns the group so its +Z faces the tower */
const FACING = Math.atan2(-OUTDOOR_POSITIONS.wildfire[0], -OUTDOOR_POSITIONS.wildfire[2])

/** Forest silhouetted against the fire line: a few stand behind it, already alight. */
const BURNING_STAND: PinePlacement[] = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => seededRandom(5200 + i * 7 + n)
  const height = 1.7 + r(1) * 2
  return {
    x: (r(0) - 0.5) * 30,
    y: -1.6,
    z: i % 4 === 0 ? -0.6 : 0.8 + r(2) * 1.6,
    height,
    radius: height * 0.2,
    rotY: 0,
  }
})

interface EmberSpec {
  x: number
  speed: number
  drift: number
  phase: number
  scale: number
}

const EMBERS: EmberSpec[] = Array.from({ length: 24 }, (_, i) => ({
  x: (seededRandom(i * 5 + 101) - 0.5) * 13,
  speed: 0.09 + seededRandom(i * 5 + 103) * 0.12,
  drift: 1.5 + seededRandom(i * 5 + 104) * 4,
  phase: seededRandom(i * 5 + 105),
  scale: 0.035 + seededRandom(i * 5 + 106) * 0.05,
}))
const EMBER_COLOR = new THREE.Color(3, 1.1, 0.25)

const DUMMY = new THREE.Object3D()

/** Distant forest fire on the left horizon: a ragged fire line under a wind-bent smoke column. */
export function Wildfire() {
  const embersRef = useRef<THREE.InstancedMesh>(null)
  const smoke = useMemo(() => createSmokeMaterial(), [])
  const flames = useMemo(() => createFlameMaterial(), [])
  const glow = useMemo(() => createFireGlowMaterial(), [])

  useEffect(() => {
    return () => {
      smoke.dispose()
      flames.dispose()
      glow.dispose()
    }
  }, [smoke, flames, glow])

  useFrame(({ clock }) => {
    const mesh = embersRef.current
    if (!mesh) return
    const t = clock.elapsedTime
    EMBERS.forEach((e, i) => {
      const life = (t * e.speed + e.phase) % 1
      DUMMY.position.set(e.x + e.drift * life + Math.sin(t * 1.4 + i) * 0.3, life * 8, 0.5)
      DUMMY.scale.setScalar(e.scale * (1 - life))
      DUMMY.updateMatrix()
      mesh.setMatrixAt(i, DUMMY.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group name="left-window-wildfire" position={OUTDOOR_POSITIONS.wildfire} rotation={[0, FACING, 0]}>
      {/* Plume shader anchors its base at 27% of the width */}
      <mesh material={smoke} position={[PLUME.width * 0.23, PLUME.height / 2 - 1, -1]} renderOrder={-4}>
        <planeGeometry args={[PLUME.width, PLUME.height]} />
      </mesh>
      <mesh material={glow} position={[0, 1, -0.4]} renderOrder={-3}>
        <planeGeometry args={[34, 15]} />
      </mesh>
      <mesh material={flames} position={[0, 1.9, 0]} renderOrder={-2}>
        <planeGeometry args={[19, 6.8]} />
      </mesh>
      <TreeCards placements={BURNING_STAND} depthRange={[0.2, 0.2]} renderOrder={DRAW_ORDER.ridges} />
      <instancedMesh ref={embersRef} args={[undefined, undefined, EMBERS.length]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={EMBER_COLOR} fog={false} />
      </instancedMesh>
    </group>
  )
}
