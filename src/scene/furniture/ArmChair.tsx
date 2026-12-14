import { CABIN_PALETTE } from '@/scene/cabinConfig'
import { WoodLegs } from '@/scene/room/primitives'

interface ArmChairProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

/** Wooden cabin reading chair with cushion and armrests. */
export function ArmChair({ position, rotation = [0, 0, 0] }: ArmChairProps) {
  return (
    <group name="door-side-chair" position={position} rotation={rotation}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.05, 0.48]} />
        <meshStandardMaterial color="#5d3522" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.465, 0.01]}>
        <boxGeometry args={[0.44, 0.045, 0.42]} />
        <meshStandardMaterial color="#8f4a31" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.68, 0.21]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.48, 0.045]} />
        <meshStandardMaterial color={CABIN_PALETTE.deskApron} roughness={0.84} />
      </mesh>
      {[-0.23, 0.23].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.045, 0.04, 0.44]} />
            <meshStandardMaterial color="#5d3522" roughness={0.84} />
          </mesh>
          <mesh position={[0, 0.5, -0.18]}>
            <boxGeometry args={[0.04, 0.18, 0.04]} />
            <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.86} />
          </mesh>
        </group>
      ))}
      <WoodLegs spanX={0.21} spanZ={0.2} height={0.4} thickness={0.045} castShadow />
    </group>
  )
}
