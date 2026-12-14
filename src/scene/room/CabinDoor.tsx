import { CABIN_PALETTE } from '@/scene/cabinConfig'

interface CabinDoorProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

/**
 * Framed Firewatch lookout cabin door with lower wood panel,
 * upper 2-pane glass window, and brass doorknob.
 */
export function CabinDoor({ position, rotation = [0, 0, 0] }: CabinDoorProps) {
  return (
    <group name="cabin-door" position={position} rotation={rotation}>
      {/* Door frame jambs & lintel */}
      {[-0.43, 0.43].map((z, idx) => (
        <mesh key={idx} position={[-0.02, 1.04, z]}>
          <boxGeometry args={[0.1, 2.08, 0.05]} />
          <meshStandardMaterial color={CABIN_PALETTE.mullionWood} roughness={0.84} />
        </mesh>
      ))}
      <mesh position={[-0.02, 2.08, 0]}>
        <boxGeometry args={[0.1, 0.05, 0.91]} />
        <meshStandardMaterial color={CABIN_PALETTE.mullionWood} roughness={0.84} />
      </mesh>

      {/* Door leaf: lower panel + upper window stiles & mullion */}
      <mesh position={[0.01, 0.54, 0]} receiveShadow>
        <boxGeometry args={[0.045, 1.08, 0.81]} />
        <meshStandardMaterial color={CABIN_PALETTE.doorLeaf} roughness={0.84} />
      </mesh>
      {[-0.34, 0.34].map((z, idx) => (
        <mesh key={idx} position={[0.01, 1.57, z]}>
          <boxGeometry args={[0.045, 0.98, 0.13]} />
          <meshStandardMaterial color={CABIN_PALETTE.doorLeaf} roughness={0.84} />
        </mesh>
      ))}
      <mesh position={[0.01, 2.01, 0]}>
        <boxGeometry args={[0.045, 0.1, 0.81]} />
        <meshStandardMaterial color={CABIN_PALETTE.doorLeaf} roughness={0.84} />
      </mesh>
      <mesh position={[0.01, 1.52, 0]}>
        <boxGeometry args={[0.035, 0.88, 0.035]} />
        <meshStandardMaterial color={CABIN_PALETTE.mullionWood} roughness={0.82} />
      </mesh>
      <mesh position={[0.01, 1.52, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.55, 0.88]} />
        <meshBasicMaterial color={CABIN_PALETTE.glassTint} transparent opacity={0.05} depthWrite={false} />
      </mesh>

      {/* Brass doorknob */}
      <mesh position={[-0.035, 0.98, 0.3]}>
        <sphereGeometry args={[0.026, 12, 12]} />
        <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.65} />
      </mesh>
    </group>
  )
}
