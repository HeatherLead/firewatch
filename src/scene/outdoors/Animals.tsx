import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'

interface AnimalsProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

const BIRD_OFFSETS = [
  { r: 6.5, speed: 0.16, phase: 0.0, y: 0.2, scale: 1.0 },
  { r: 7.4, speed: 0.16, phase: 0.35, y: 0.7, scale: 0.85 },
  { r: 5.9, speed: 0.16, phase: 0.65, y: -0.2, scale: 0.9 },
  { r: 8.2, speed: 0.15, phase: 1.05, y: 0.9, scale: 0.75 },
  { r: 7.0, speed: 0.16, phase: 1.45, y: 0.1, scale: 0.8 },
  { r: 8.8, speed: 0.15, phase: 1.85, y: 1.2, scale: 0.7 },
]

/**
 * Stylized Firewatch wildlife silhouettes:
 * - Stag on a detailed stepped rocky bluff (front-right valley)
 * - Wolf howling on a dramatic jagged overhanging cliff crag (front-left valley)
 * - Animated flock of birds gliding across the valley sky (hidden at Night)
 */
export function Animals({ snapshotRef }: AnimalsProps) {
  const flockRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const flock = flockRef.current
    if (!flock) return

    const snap = snapshotRef.current
    const isDaytime = snap.phase !== 'Night' && snap.sunDir.y > -0.02
    flock.visible = isDaytime
    if (!isDaytime) return

    const elapsed = state.clock.elapsedTime
    for (let i = 0; i < flock.children.length; i++) {
      const bird = flock.children[i]
      const spec = BIRD_OFFSETS[i]
      if (!spec) continue
      const angle = elapsed * spec.speed + spec.phase
      bird.position.set(
        Math.cos(angle) * spec.r,
        spec.y + Math.sin(elapsed * 1.4 + spec.phase) * 0.22,
        Math.sin(angle) * spec.r * 0.55,
      )
      bird.rotation.y = -angle
      const flap = Math.sin(elapsed * 5.2 + spec.phase * 4) * 0.38
      if (bird.children[0]) bird.children[0].rotation.z = 0.22 + flap
      if (bird.children[1]) bird.children[1].rotation.z = -0.22 - flap
    }
  })

  return (
    <group name="firewatch-animals">
      {/* 1. Stag on Detailed Stepped Rocky Bluff (Front-Right Valley) */}
      <group name="stag-bluff" position={[11.5, -5.1, -24]} rotation={[0, -0.55, 0]}>
        {/* Multi-layered rocky bluff outcrop */}
        <mesh position={[0, -1.25, 0]} rotation={[0.05, 0.3, -0.1]}>
          <dodecahedronGeometry args={[2.3, 0]} />
          <meshLambertMaterial color="#25212a" flatShading />
        </mesh>
        <mesh position={[-1.2, -1.55, 0.5]} rotation={[0.15, 0.8, 0.2]}>
          <dodecahedronGeometry args={[1.65, 0]} />
          <meshLambertMaterial color="#2b2631" flatShading />
        </mesh>
        <mesh position={[1.1, -0.7, -0.2]} rotation={[0, 0.2, -0.18]}>
          <boxGeometry args={[1.9, 0.55, 1.5]} />
          <meshLambertMaterial color="#1f1b24" flatShading />
        </mesh>
        {/* Small bluff scrub pine on back slope */}
        <mesh position={[-1.4, -0.05, 0.2]}>
          <coneGeometry args={[0.55, 1.6, 6]} />
          <meshLambertMaterial color="#182b24" flatShading />
        </mesh>

        {/* Stag silhouette */}
        <group position={[0.45, -0.35, 0]} scale={1.32}>
          <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.18, 0.56, 4, 6]} />
            <meshLambertMaterial color="#16131a" />
          </mesh>
          {[
            [-0.24, 0.16, 0.08],
            [-0.24, 0.16, -0.08],
            [0.24, 0.16, 0.08],
            [0.24, 0.16, -0.08],
          ].map(([x, y, z], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <cylinderGeometry args={[0.032, 0.025, 0.46, 5]} />
              <meshLambertMaterial color="#16131a" />
            </mesh>
          ))}
          <mesh position={[0.36, 0.68, 0]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.075, 0.11, 0.42, 6]} />
            <meshLambertMaterial color="#16131a" />
          </mesh>
          <mesh position={[0.52, 0.88, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.24, 0.12, 0.12]} />
            <meshLambertMaterial color="#16131a" />
          </mesh>
          {[-0.07, 0.07].map((z, idx) => (
            <group key={idx} position={[0.45, 0.96, z]} rotation={[z * 3.5, 0, 0.25]}>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.015, 0.022, 0.36, 5]} />
                <meshLambertMaterial color="#16131a" />
              </mesh>
              <mesh position={[0.07, 0.2, 0]} rotation={[0, 0, -0.65]}>
                <cylinderGeometry args={[0.01, 0.014, 0.18, 5]} />
                <meshLambertMaterial color="#16131a" />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 2. Howling Wolf on Detailed Jagged Overhanging Cliff Crag (Image 2 style) */}
      <group name="wolf-cliff" position={[-15.5, -4.4, -23]} rotation={[0, 0.62, 0]}>
        {/* Steep cliff base */}
        <mesh position={[-1.4, -2.1, 0]} rotation={[0.05, 0.2, 0.18]}>
          <dodecahedronGeometry args={[2.8, 0]} />
          <meshLambertMaterial color="#231e28" flatShading />
        </mesh>
        {/* Jutting overhanging cliff ledge nose */}
        <mesh position={[0.55, 0.05, 0]} rotation={[0, 0, -1.28]}>
          <coneGeometry args={[1.25, 3.8, 5]} />
          <meshLambertMaterial color="#1c1821" flatShading />
        </mesh>
        {/* Jagged rock strata ribs along cliff edge */}
        <mesh position={[-0.75, -0.4, 0.35]} rotation={[0.1, 0.4, -0.45]}>
          <boxGeometry args={[1.6, 0.9, 1.1]} />
          <meshLambertMaterial color="#28222e" flatShading />
        </mesh>
        <mesh position={[-2.1, -0.5, -0.25]} rotation={[0, -0.2, 0.25]}>
          <dodecahedronGeometry args={[1.35, 0]} />
          <meshLambertMaterial color="#201c26" flatShading />
        </mesh>
        {/* Tiny cliff-edge scrub pine silhouette on back slope */}
        <mesh position={[-2.2, 0.95, 0.15]}>
          <coneGeometry args={[0.48, 1.45, 6]} />
          <meshLambertMaterial color="#162822" flatShading />
        </mesh>

        {/* Howling Wolf perched at tip of overhanging rock */}
        <group position={[1.15, 0.62, 0]} scale={1.15}>
          <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2 - 0.18]}>
            <capsuleGeometry args={[0.13, 0.42, 4, 6]} />
            <meshLambertMaterial color="#151219" />
          </mesh>
          {[
            [-0.18, 0.12, 0.06],
            [-0.18, 0.12, -0.06],
            [0.2, 0.14, 0.06],
            [0.2, 0.14, -0.06],
          ].map(([x, y, z], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <cylinderGeometry args={[0.026, 0.02, 0.34, 5]} />
              <meshLambertMaterial color="#151219" />
            </mesh>
          ))}
          <mesh position={[0.28, 0.48, 0]} rotation={[0, 0, -0.58]}>
            <cylinderGeometry args={[0.065, 0.09, 0.28, 6]} />
            <meshLambertMaterial color="#151219" />
          </mesh>
          <mesh position={[0.38, 0.62, 0]} rotation={[0, 0, 0.78]}>
            <coneGeometry args={[0.06, 0.2, 5]} />
            <meshLambertMaterial color="#151219" />
          </mesh>
          <mesh position={[-0.3, 0.24, 0]} rotation={[0, 0, 0.75]}>
            <cylinderGeometry args={[0.022, 0.036, 0.28, 5]} />
            <meshLambertMaterial color="#151219" />
          </mesh>
        </group>
      </group>

      {/* 3. Animated Gliding Flock of Birds (hidden at Night) */}
      <group ref={flockRef} name="bird-flock" position={[-2.5, 4.2, -32]}>
        {BIRD_OFFSETS.map((spec, idx) => (
          <group key={idx} scale={spec.scale}>
            <mesh position={[-0.16, 0, 0]}>
              <boxGeometry args={[0.32, 0.02, 0.09]} />
              <meshBasicMaterial color="#1e1824" />
            </mesh>
            <mesh position={[0.16, 0, 0]}>
              <boxGeometry args={[0.32, 0.02, 0.09]} />
              <meshBasicMaterial color="#1e1824" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
