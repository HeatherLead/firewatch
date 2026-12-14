import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { WoodLegs } from '@/scene/room/primitives'

/** Center wooden prep table / island with lower storage shelf and props. */
export function CenterTable() {
  return (
    <group name="kitchen-table" position={STATION_POSITIONS.centerTable}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.045, 0.64]} />
        <meshStandardMaterial color="#593221" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.03, 0.54]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.86} />
      </mesh>
      <WoodLegs spanX={0.39} spanZ={0.25} height={0.78} thickness={0.055} castShadow />

      {/* Tabletop & shelf props */}
      <mesh position={[-0.18, 0.815, 0.04]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.26, 0.02, 0.18]} />
        <meshStandardMaterial color="#b78452" roughness={0.85} />
      </mesh>
      <mesh position={[0.22, 0.84, -0.08]}>
        <cylinderGeometry args={[0.09, 0.06, 0.07, 14]} />
        <meshStandardMaterial color="#e6dac4" roughness={0.65} />
      </mesh>
      <mesh position={[-0.12, 0.4, 0]}>
        <boxGeometry args={[0.3, 0.17, 0.28]} />
        <meshStandardMaterial color="#8c5c38" roughness={0.9} />
      </mesh>
    </group>
  )
}
