import { CABIN_PALETTE } from '@/scene/cabinConfig'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

interface CabinDoorProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

const DOOR_COLORS = {
  wood: '#733f26',
  metal: CABIN_PALETTE.brass,
}

/**
 * Exact-fit solid wood lookout cabin door (Kenney Furniture Kit) with brass handle.
 */
export function CabinDoor({ position, rotation = [0, 0, 0] }: CabinDoorProps) {
  return (
    <group name="cabin-door" position={position} rotation={rotation}>
      <RecoloredModel
        url="/models/furniture/door_wood.glb"
        position={[0.02, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[0.92 / 4.86, 2.11 / 10.095, 0.13 / 1.134]}
        materialColors={DOOR_COLORS}
        roughness={0.8}
        metalness={0.18}
        castShadow
        receiveShadow
      />
    </group>
  )
}
