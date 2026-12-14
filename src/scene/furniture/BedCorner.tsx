import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { WoodLegs } from '@/scene/room/primitives'

/** Back-right corner lookout cot with headboard corner shelf, lantern, and paperback. */
export function BedCorner() {
  return (
    <group name="cabin-bed" position={STATION_POSITIONS.bed}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.1, 1.88]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.52, 0.91]} receiveShadow>
        <boxGeometry args={[0.98, 0.66, 0.06]} />
        <meshStandardMaterial color={CABIN_PALETTE.legDarkWood} roughness={0.86} />
      </mesh>
      <WoodLegs spanX={0.43} spanZ={0.87} height={0.24} thickness={0.07} color="#3c2015" />

      {/* Mattress, blanket & pillow */}
      <mesh position={[0, 0.41, -0.02]} receiveShadow>
        <boxGeometry args={[0.88, 0.16, 1.78]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.43, -0.25]} receiveShadow>
        <boxGeometry args={[0.9, 0.15, 1.2]} />
        <meshStandardMaterial color={CABIN_PALETTE.blanketRust} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.53, 0.65]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[0.58, 0.11, 0.35]} />
        <meshStandardMaterial color="#f5ebd8" roughness={0.88} />
      </mesh>

      {/* Corner bedside shelf above headboard */}
      <group name="bed-corner-shelf" position={[0.31, 0.88, 0.72]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.032, 0.42]} />
          <meshStandardMaterial color="#593221" roughness={0.82} />
        </mesh>
        <mesh position={[-0.08, 0.09, -0.05]}>
          <cylinderGeometry args={[0.045, 0.055, 0.14, 12]} />
          <meshStandardMaterial color="#b58338" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[-0.08, 0.09, -0.05]}>
          <cylinderGeometry args={[0.03, 0.03, 0.07, 10]} />
          <meshStandardMaterial color="#ffe5a3" emissive="#ff9f43" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.08, 0.032, 0.06]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.16, 0.03, 0.12]} />
          <meshStandardMaterial color="#2b5954" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}
