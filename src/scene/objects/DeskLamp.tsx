import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

/**
 * Interactive desk lamp with always-mounted PointLight (intensity damped smoothly
 * between 0 and warm pool illumination so shaders never recompile on click).
 */
export function DeskLamp() {
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)

  const pointLightRef = useRef<THREE.PointLight>(null)
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const glowRef = useRef(0)

  useFrame((_, delta) => {
    const targetGlow = lampOn ? 1 : 0
    glowRef.current = THREE.MathUtils.damp(glowRef.current, targetGlow, 7.5, delta)

    if (pointLightRef.current) {
      pointLightRef.current.intensity = glowRef.current * 2.85
    }
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 0.12 + glowRef.current * 2.4
    }
  })

  return (
    <group
      name="station-desk-lamp"
      position={STATION_POSITIONS.deskLamp}
      rotation={[0, -0.55, 0]}
      scale={CABIN_DIMS.propScale}
    >
      {/* Always-mounted PointLight beneath shade */}
      <pointLight
        ref={pointLightRef}
        position={[-0.14, 0.29, 0.14]}
        color="#ffaa4c"
        intensity={0}
        distance={5.4}
        decay={1.5}
      />

      <InteractiveWrapper
        target="lamp"
        label={lampOn ? 'Turn Lamp Off' : 'Turn Lamp On'}
        hintPosition={[-0.1, 0.56, 0.05]}
        alwaysInteractive
        onActivate={toggleLamp}
      >
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 20]} />
          <meshStandardMaterial color="#3c3a37" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, -0.02]} rotation={[0.18, 0, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.018, 0.32, 12]} />
          <meshStandardMaterial color="#b4853c" roughness={0.4} metalness={0.55} />
        </mesh>
        <mesh position={[-0.06, 0.34, 0.04]} rotation={[0.5, 0, 0.35]} castShadow>
          <cylinderGeometry args={[0.012, 0.014, 0.2, 12]} />
          <meshStandardMaterial color="#b4853c" roughness={0.4} metalness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.37, 0.1]} rotation={[0.45, 0, 0.3]} castShadow>
          <coneGeometry args={[0.11, 0.14, 20, 1, true]} />
          <meshStandardMaterial color="#c95b2b" roughness={0.6} side={2} />
        </mesh>
        <mesh position={[-0.11, 0.34, 0.09]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial
            ref={bulbMatRef}
            color="#ffe4a3"
            emissive="#ff9f43"
            emissiveIntensity={0.12}
          />
        </mesh>
      </InteractiveWrapper>
    </group>
  )
}
