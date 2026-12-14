import { CABIN_DIMS, CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'

/** Parchment paper, inkwell, and quill on the left side of the desk. */
export function ContactDeskSet() {
  return (
    <group
      name="station-contact-desk"
      position={STATION_POSITIONS.contactDesk}
      rotation={[0, 0.16, 0]}
      scale={CABIN_DIMS.propScale}
    >
      <mesh position={[0, 0.004, 0]} receiveShadow>
        <boxGeometry args={[0.29, 0.006, 0.36]} />
        <meshStandardMaterial color={CABIN_PALETTE.parchment} roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 0.03, -0.1]} castShadow>
        <cylinderGeometry args={[0.03, 0.038, 0.06, 14]} />
        <meshStandardMaterial color="#25222a" roughness={0.35} />
      </mesh>
      <mesh position={[0.23, 0.12, -0.09]} rotation={[0.2, 0.1, -0.45]} castShadow>
        <coneGeometry args={[0.022, 0.22, 6]} />
        <meshStandardMaterial color="#f2dfc4" roughness={0.7} />
      </mesh>
    </group>
  )
}
