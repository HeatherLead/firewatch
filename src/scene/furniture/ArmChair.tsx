import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

interface ArmChairProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

const CHAIR_COLORS = {
  wood: '#5d3522',
  carpet: '#8f4a31',
}

/** Cushioned Firewatch reading chair (Kenney Furniture Kit) recolored to cabin palette. */
export function ArmChair({ position, rotation = [0, 0, 0] }: ArmChairProps) {
  return (
    <group name="door-side-chair" position={position} rotation={rotation}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[0.85, 0.78]} opacity={0.48} />
      <RecoloredModel
        url="/models/furniture/chair_cabin.glb"
        scale={[0.155, 0.165, 0.155]}
        materialColors={CHAIR_COLORS}
        roughness={0.86}
        castShadow
        receiveShadow
      />
    </group>
  )
}
