import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { WoodLegs } from '@/scene/room/primitives'

/** Three-cushion forest-green couch placed beside the desk, clear of the right-wall door. */
export function Couch() {
  const cushionOffsets = [-0.53, 0, 0.53]

  return (
    <group name="cabin-couch" position={STATION_POSITIONS.couch}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.08, 0.64]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>
      <WoodLegs spanX={0.83} spanZ={0.26} height={0.16} thickness={0.06} color="#3c2015" />

      {/* Seat & backrest cushions */}
      {cushionOffsets.map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.31, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.51, 0.14, 0.56]} />
            <meshStandardMaterial color={CABIN_PALETTE.sageFabric} roughness={0.9} />
          </mesh>
          <mesh position={[x, 0.55, -0.18]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.51, 0.38, 0.11]} />
            <meshStandardMaterial color={CABIN_PALETTE.sageFabricLight} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Backrest frame & armrests */}
      <mesh position={[0, 0.54, -0.27]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.52, 0.08]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>
      {[-0.86, 0.86].map((x, idx) => (
        <mesh key={idx} position={[x, 0.42, 0]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.64]} />
          <meshStandardMaterial color="#593221" roughness={0.84} />
        </mesh>
      ))}

      {/* Accent throw pillows */}
      <mesh position={[-0.64, 0.48, -0.06]} rotation={[0.2, 0.28, -0.1]}>
        <boxGeometry args={[0.24, 0.22, 0.1]} />
        <meshStandardMaterial color="#d46b34" roughness={0.88} />
      </mesh>
      <mesh position={[0.65, 0.48, -0.07]} rotation={[0.18, -0.25, 0.08]}>
        <boxGeometry args={[0.22, 0.2, 0.09]} />
        <meshStandardMaterial color="#d99b26" roughness={0.88} />
      </mesh>
    </group>
  )
}
