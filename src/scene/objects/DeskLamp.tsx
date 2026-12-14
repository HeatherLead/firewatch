import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'

/** Articulated desk lamp beside the project books (PointLight toggle wired in Phase 3). */
export function DeskLamp() {
  return (
    <group
      name="station-desk-lamp"
      position={STATION_POSITIONS.deskLamp}
      rotation={[0, -0.55, 0]}
      scale={CABIN_DIMS.propScale}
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
        <meshStandardMaterial color="#ffe4a3" emissive="#ff9f43" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}
