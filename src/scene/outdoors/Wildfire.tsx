import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const CHARRED_DEADWOOD_COLORS = {
  Bark_DeadTree: '#1a1216',
}

const CHARRED_STUMP_COLORS = {
  woodBark: '#211618',
}

const BURNING_LOG_COLORS = {
  wood: '#462216',
  woodDark: '#1c1213',
}

interface FlameSpec {
  x: number
  z: number
  scale: number
  speed: number
  phase: number
  color: THREE.Color
}

interface EmberSpec {
  x: number
  z: number
  speed: number
  drift: number
  phase: number
  scale: number
}

interface SmokeSpec {
  x: number
  z: number
  speed: number
  phase: number
  scale: number
  color: THREE.Color
}

/**
 * Compact distant Firewatch canyon wildfire behind Layer 1 mountains (R ≈ 74m)
 * along the left-window sightline: restrained fire-glow saddle halo, flickering flame tips,
 * embers, and a slender rising smoke plume.
 */
export function Wildfire() {
  const flamesRef = useRef<THREE.InstancedMesh>(null)
  const embersRef = useRef<THREE.InstancedMesh>(null)
  const smokeRef = useRef<THREE.InstancedMesh>(null)
  const glowGroupRef = useRef<THREE.Group>(null)
  const innerGlowMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const outerGlowMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const dummy = useMemo(() => new THREE.Object3D(), [])

  const flames = useMemo<FlameSpec[]>(() => {
    const colors = ['#ff551a', '#ff8822', '#ffd15c', '#e63314']
    return Array.from({ length: 14 }, (_, i) => ({
      x: (seededRandom(i * 4 + 1) - 0.5) * 6.5,
      z: (seededRandom(i * 4 + 2) - 0.5) * 5.0,
      scale: 0.75 + seededRandom(i * 4 + 3) * 1.1,
      speed: 2.8 + seededRandom(i * 4 + 4) * 2.4,
      phase: seededRandom(i * 4 + 5) * Math.PI * 2,
      color: new THREE.Color(colors[i % colors.length]),
    }))
  }, [])

  const embers = useMemo<EmberSpec[]>(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: (seededRandom(i * 5 + 101) - 0.5) * 7.5,
        z: (seededRandom(i * 5 + 102) - 0.5) * 6.0,
        speed: 0.1 + seededRandom(i * 5 + 103) * 0.14,
        drift: (seededRandom(i * 5 + 104) - 0.5) * 1.4,
        phase: seededRandom(i * 5 + 105),
        scale: 0.09 + seededRandom(i * 5 + 106) * 0.1,
      })),
    [],
  )

  const smokes = useMemo<SmokeSpec[]>(() => {
    const colors = ['#3b2528', '#22212d', '#1b1d29', '#161824']
    return Array.from({ length: 14 }, (_, i) => ({
      x: (seededRandom(i * 4 + 201) - 0.5) * 5.5,
      z: (seededRandom(i * 4 + 202) - 0.5) * 4.5,
      speed: 0.05 + seededRandom(i * 4 + 203) * 0.03,
      phase: i / 14,
      scale: 1.7 + seededRandom(i * 4 + 204) * 1.8,
      color: new THREE.Color(colors[i % colors.length]),
    }))
  }, [])

  useLayoutEffect(() => {
    if (flamesRef.current) {
      flames.forEach((f, i) => flamesRef.current!.setColorAt(i, f.color))
      if (flamesRef.current.instanceColor) flamesRef.current.instanceColor.needsUpdate = true
    }
    if (smokeRef.current) {
      smokes.forEach((s, i) => smokeRef.current!.setColorAt(i, s.color))
      if (smokeRef.current.instanceColor) smokeRef.current.instanceColor.needsUpdate = true
    }
  }, [flames, smokes])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (glowGroupRef.current && innerGlowMatRef.current && outerGlowMatRef.current) {
      glowGroupRef.current.lookAt(state.camera.position)
      const flicker = 0.92 + Math.sin(t * 5.3) * 0.06 + Math.cos(t * 9.7) * 0.04
      innerGlowMatRef.current.opacity = 0.55 * flicker
      outerGlowMatRef.current.opacity = 0.22 * flicker
    }

    if (flamesRef.current) {
      for (let i = 0; i < flames.length; i++) {
        const f = flames[i]
        const pulse = 0.8 + Math.sin(t * f.speed + f.phase) * 0.25 + Math.cos(t * 6.4 + f.phase) * 0.1
        const h = f.scale * pulse * 1.5
        dummy.position.set(f.x, h * 0.4, f.z)
        dummy.rotation.set(Math.sin(t * 2 + f.phase) * 0.06, f.phase, Math.cos(t * 2.1 + f.phase) * 0.06)
        dummy.scale.set(f.scale * 0.65, h, f.scale * 0.65)
        dummy.updateMatrix()
        flamesRef.current.setMatrixAt(i, dummy.matrix)
      }
      flamesRef.current.instanceMatrix.needsUpdate = true
    }

    if (embersRef.current) {
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        const life = (t * e.speed + e.phase) % 1
        const y = 0.8 + life * 10.0
        const sway = Math.sin(t * 1.4 + e.phase * 10) * 0.7 + e.drift * life
        const fadeScale = e.scale * (1 - life * 0.65)
        dummy.position.set(e.x + sway, y, e.z + Math.cos(t * 1.1 + e.phase * 8) * 0.5)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(fadeScale)
        dummy.updateMatrix()
        embersRef.current.setMatrixAt(i, dummy.matrix)
      }
      embersRef.current.instanceMatrix.needsUpdate = true
    }

    if (smokeRef.current) {
      for (let i = 0; i < smokes.length; i++) {
        const s = smokes[i]
        const life = (t * s.speed + s.phase) % 1
        const y = 2.8 + life * 19.0
        const expand = s.scale * (0.7 + life * 1.55)
        dummy.position.set(
          s.x + Math.sin(t * 0.35 + s.phase * 6) * 1.0 + life * 2.4,
          y,
          s.z + Math.cos(t * 0.28 + s.phase * 6) * 0.9,
        )
        dummy.rotation.set(t * 0.1 + s.phase, t * 0.08, 0)
        dummy.scale.setScalar(expand)
        dummy.updateMatrix()
        smokeRef.current.setMatrixAt(i, dummy.matrix)
      }
      smokeRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group name="left-window-wildfire" position={OUTDOOR_POSITIONS.wildfire}>
      <group ref={glowGroupRef} position={[0, 2.4, 0]}>
        <mesh>
          <circleGeometry args={[5.2, 20]} />
          <meshBasicMaterial
            ref={innerGlowMatRef}
            color="#ff6e24"
            transparent
            opacity={0.55}
            fog={false}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.9, -1]}>
          <circleGeometry args={[9.2, 20]} />
          <meshBasicMaterial
            ref={outerGlowMatRef}
            color="#d93b18"
            transparent
            opacity={0.22}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      </group>

      <instancedMesh ref={flamesRef} args={[undefined, undefined, flames.length]}>
        <coneGeometry args={[0.7, 1.6, 5]} />
        <meshBasicMaterial fog={false} />
      </instancedMesh>

      <instancedMesh ref={embersRef} args={[undefined, undefined, embers.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffc45c" fog={false} />
      </instancedMesh>

      <RecoloredModel
        url="/models/nature/q_dead_tree.glb"
        position={[-3.2, -0.7, -1.0]}
        rotation={[0.06, 0.7, -0.05]}
        scale={0.62}
        materialColors={CHARRED_DEADWOOD_COLORS}
        roughness={0.96}
        noRaycast
      />
      <RecoloredModel
        url="/models/nature/q_dead_tree.glb"
        position={[3.6, -0.8, 0.8]}
        rotation={[-0.04, 2.5, 0.08]}
        scale={0.54}
        materialColors={CHARRED_DEADWOOD_COLORS}
        roughness={0.96}
        noRaycast
      />
      <RecoloredModel
        url="/models/nature/stump_oldTall.glb"
        position={[-1.5, -0.6, 1.4]}
        rotation={[0, 1.1, 0.12]}
        scale={5.0}
        materialColors={CHARRED_STUMP_COLORS}
        roughness={0.95}
        noRaycast
      />
      <RecoloredModel
        url="/models/nature/campfire_logs.glb"
        position={[0.3, -0.35, 0.4]}
        rotation={[0, 0.5, 0]}
        scale={11.0}
        materialColors={BURNING_LOG_COLORS}
        roughness={0.94}
        noRaycast
      />

      <instancedMesh ref={smokeRef} args={[undefined, undefined, smokes.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial transparent opacity={0.5} fog={false} depthWrite={false} />
      </instancedMesh>
    </group>
  )
}
