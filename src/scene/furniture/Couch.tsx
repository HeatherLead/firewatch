import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const COUCH_COLORS = {
  wood: CABIN_PALETTE.trimWood,
  carpet: CABIN_PALETTE.sageFabric,
}

const PILLOW_RUST = { carpet: '#d46b34' }
const PILLOW_MUSTARD = { carpet: '#d99b26' }

/** Three-cushion forest-green couch with Kenney throw pillows seated on top. */
export function Couch() {
  return (
    <group name="cabin-couch" position={STATION_POSITIONS.couch}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[1.95, 0.92]} opacity={0.48} />
      <RecoloredModel
        url="/models/furniture/sofa_cabin.glb"
        rotation={[0, Math.PI, 0]}
        scale={[0.175, 0.165, 0.165]}
        materialColors={COUCH_COLORS}
        roughness={0.88}
        castShadow
        receiveShadow
      />

      {/* Accent CC0 throw pillows seated cleanly on the sofa cushions */}
      <RecoloredModel
        url="/models/furniture/sofa_pillow.glb"
        position={[-0.54, 0.275, -0.06]}
        rotation={[-0.32, 0.28, 0.08]}
        scale={0.135}
        materialColors={PILLOW_RUST}
        roughness={0.9}
        castShadow
      />
      <RecoloredModel
        url="/models/furniture/sofa_pillow.glb"
        position={[0.54, 0.275, -0.06]}
        rotation={[-0.32, -0.28, -0.08]}
        scale={0.135}
        materialColors={PILLOW_MUSTARD}
        roughness={0.9}
        castShadow
      />
    </group>
  )
}
