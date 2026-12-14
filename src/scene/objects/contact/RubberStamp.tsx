import type { RefObject } from 'react'
import * as THREE from 'three'
import { CABIN_PALETTE } from '@/scene/cabinConfig'
import { STAMP_REST_POS } from '@/scene/objects/contact/contactConstants'

interface RubberStampProps {
  stampRef: RefObject<THREE.Group | null>
}

/** Turned wooden/brass rubber stamp and dark-red ink pad on the contact desk. */
export function RubberStamp({ stampRef }: RubberStampProps) {
  return (
    <>
      <mesh position={[STAMP_REST_POS[0], 0.0035, STAMP_REST_POS[2]]} receiveShadow castShadow>
        <boxGeometry args={[0.095, 0.007, 0.068]} />
        <meshStandardMaterial color="#4e1918" roughness={0.75} />
      </mesh>

      <group ref={stampRef} position={STAMP_REST_POS}>
        <mesh position={[0, 0.008, 0]} castShadow>
          <boxGeometry args={[0.078, 0.014, 0.048]} />
          <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.0005, 0]}>
          <boxGeometry args={[0.074, 0.004, 0.044]} />
          <meshStandardMaterial color="#8f2d24" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.022, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.018, 0.016, 12]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.052, 0]} castShadow>
          <cylinderGeometry args={[0.021, 0.013, 0.048, 12]} />
          <meshStandardMaterial color={CABIN_PALETTE.deskTop} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.08, 0]} castShadow>
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshStandardMaterial color={CABIN_PALETTE.deskTop} roughness={0.55} />
        </mesh>
      </group>
    </>
  )
}
