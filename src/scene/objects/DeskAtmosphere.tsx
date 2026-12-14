import { CABIN_DIMS } from '@/scene/cabinConfig'

/** Non-interactive desk atmosphere props: enamel coffee mug and field radio. */
export function DeskAtmosphere() {
  return (
    <group name="desk-atmosphere">
      <mesh position={[-1.72, 0.762, -2.02]} scale={CABIN_DIMS.propScale} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.1, 16]} />
        <meshStandardMaterial color="#d96b38" roughness={0.5} />
      </mesh>

      <group
        position={[-2.46, 0.776, -2.07]}
        rotation={[0, 0.35, 0]}
        scale={CABIN_DIMS.propScale}
      >
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.14, 0.14]} />
          <meshStandardMaterial color="#3c423b" roughness={0.75} />
        </mesh>
        <mesh position={[0.07, 0.16, -0.03]}>
          <cylinderGeometry args={[0.005, 0.008, 0.22, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
    </group>
  )
}
