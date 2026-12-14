import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'

interface BirdFlockProps {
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

/** Daytime gliding flock of birds circling above the front valley (hidden at Night). */
export function BirdFlock({ snapshotRef }: BirdFlockProps) {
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
    <group ref={flockRef} name="bird-flock" position={OUTDOOR_POSITIONS.birdFlock}>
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
  )
}
