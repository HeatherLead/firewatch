import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cylinder, rod, tube } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'
import { dayClockState } from '@/systems/dayNightClock'

const { smoothstep } = THREE.MathUtils
const CORD = '#2b2523'

const buildCord = () => [
  tube(CORD, [[-2.6, 2.6, 0.06], [-1.7, 2.52, 0.03], [-0.9, 2.57, 0.05], [0, 2.6, 0]], 0.006),
  rod(CORD, [0, 2.61, 0], [0, 2.3, 0], 0.005),
  cylinder('#4a3a30', 0.019, 0.023, 0.06, [0, 2.275, 0]),
]

/** Bare bulb hung from the middle rafter: switched on at dusk, off again by morning. */
export function CeilingBulb() {
  const lightRef = useRef<THREE.PointLight>(null)
  const glassRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }) => {
    const t = dayClockState.progress
    const on = smoothstep(t, 0.4, 0.47) * (1 - smoothstep(t, 0.92, 0.99))
    const night = smoothstep(t, 0.54, 0.68)
    const flicker = 1 + Math.sin(clock.elapsedTime * 7.3) * 0.012
    if (lightRef.current) lightRef.current.intensity = on * THREE.MathUtils.lerp(3, 6, night) * flicker
    if (glassRef.current) glassRef.current.emissiveIntensity = 0.05 + on * 3
  })

  return (
    <group name="ceiling-bulb">
      <KitMesh build={buildCord} surface="matte" castShadow={false} />
      <mesh position={[0, 2.205, 0]} scale={[1, 1.25, 1]}>
        <sphereGeometry args={[0.04, 16, 12]} />
        <meshStandardMaterial ref={glassRef} color="#ffeecb" emissive="#ffb866" emissiveIntensity={0.05} roughness={0.25} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 2.1, 0]} color="#ffc688" intensity={0} distance={9} decay={1.35} />
    </group>
  )
}
