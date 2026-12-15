import { CABIN_PALETTE } from '@/scene/cabinConfig'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

interface CabinDoorProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

const DOOR_COLORS = {
  Wood: '#784329',
  Metal: CABIN_PALETTE.brass,
}

/**
 * Paneled solid-wood lookout cabin door (Quaternius CC0 Door) with brass hardware.
 */
export function CabinDoor({ position, rotation = [0, 0, 0] }: CabinDoorProps) {
  return (
    <group name="cabin-door" position={position} rotation={rotation}>
      <RecoloredModel
        url="/models/furniture/door_wood.glb"
        position={[0, -0.01, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[0.515, 0.665, 0.44]}
        materialColors={DOOR_COLORS}
        roughness={0.8}
        metalness={0.18}
        castShadow
        receiveShadow
      />
    </group>
  )
}
