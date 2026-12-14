import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'

const WATER_STREAKS = [
  { x: -0.45, phase: 0.0, speed: 0.72, w: 0.24 },
  { x: 0.05, phase: 0.33, speed: 0.85, w: 0.34 },
  { x: 0.48, phase: 0.66, speed: 0.76, w: 0.22 },
  { x: -0.18, phase: 0.5, speed: 0.9, w: 0.2 },
]

const MIST_PUFFS = [
  { x: -0.7, z: 0.3, phase: 0.0, scale: 0.7 },
  { x: 0.0, z: 0.45, phase: 0.35, scale: 0.9 },
  { x: 0.65, z: 0.25, phase: 0.7, scale: 0.75 },
]

/** Animated cascading cliff waterfall with flanking rocks, plunge pool, and mist puffs. */
export function Waterfall() {
  const streaksRef = useRef<THREE.Group>(null)
  const mistRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (streaksRef.current) {
      for (let i = 0; i < WATER_STREAKS.length; i++) {
        const mesh = streaksRef.current.children[i]
        const spec = WATER_STREAKS[i]
        if (!mesh || !spec) continue
        const fall = (t * spec.speed + spec.phase) % 1
        mesh.position.y = THREE.MathUtils.lerp(4.6, -2.2, fall)
        mesh.scale.y = 0.7 + Math.sin(fall * Math.PI) * 0.65
      }
    }

    if (mistRef.current) {
      for (let i = 0; i < MIST_PUFFS.length; i++) {
        const puff = mistRef.current.children[i]
        const spec = MIST_PUFFS[i]
        if (!puff || !spec) continue
        const life = (t * 0.45 + spec.phase) % 1
        puff.position.y = -2.4 + life * 1.3
        puff.scale.setScalar(spec.scale * (0.75 + Math.sin(life * Math.PI) * 0.55))
      }
    }
  })

  return (
    <group name="valley-waterfall" position={OUTDOOR_POSITIONS.waterfall} rotation={[0, -0.45, 0]}>
      <mesh position={[-2.6, 1.4, -0.4]} rotation={[0, 0.2, 0.12]}>
        <dodecahedronGeometry args={[3.4, 0]} />
        <meshLambertMaterial color="#2b2430" flatShading />
      </mesh>
      <mesh position={[2.5, 1.1, -0.3]} rotation={[0.1, -0.3, -0.1]}>
        <dodecahedronGeometry args={[3.2, 0]} />
        <meshLambertMaterial color="#27212c" flatShading />
      </mesh>
      <mesh position={[0, 1.8, -1.6]}>
        <boxGeometry args={[4.6, 7.2, 2.2]} />
        <meshLambertMaterial color="#241e29" flatShading />
      </mesh>

      <mesh position={[0, 1.4, 0.08]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[1.65, 7.6]} />
        <meshBasicMaterial color="#9fc7db" transparent opacity={0.72} />
      </mesh>

      <group ref={streaksRef} position={[0, 0, 0.16]} rotation={[-0.1, 0, 0]}>
        {WATER_STREAKS.map((s, idx) => (
          <mesh key={idx} position={[s.x, 1.5, 0]}>
            <planeGeometry args={[s.w, 1.7]} />
            <meshBasicMaterial color="#e8f6ff" transparent opacity={0.68} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, -2.75, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.6, 14]} />
        <meshBasicMaterial color="#9ec3d6" transparent opacity={0.55} />
      </mesh>
      <group ref={mistRef} position={[0, 0, 1.0]}>
        {MIST_PUFFS.map((p, idx) => (
          <mesh key={idx} position={[p.x, -2.3, p.z]}>
            <icosahedronGeometry args={[0.75, 0]} />
            <meshBasicMaterial color="#e4eff7" transparent opacity={0.38} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
