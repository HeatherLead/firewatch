import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const COUCH_COLORS = {
  wood: CABIN_PALETTE.trimWood,
  carpet: CABIN_PALETTE.sageFabric,
}

const PILLOW_RUST = { carpet: '#d46b34' }
const PILLOW_MUSTARD = { carpet: '#d99b26' }

/** Three-cushion forest-green couch with plump Poly Pizza throw cushions seated on top. */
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

      {/* Plump throw cushions resting cleanly on the Y = 0.379 seat leaning against Z = -0.189 backrest */}
      <RecoloredModel
        url="/models/furniture/sofa_cushion.glb"
        position={[-0.5, 0.378, -0.095]}
        rotation={[-0.22, 0.28, 0.04]}
        scale={1}
        materialColors={PILLOW_RUST}
        roughness={0.92}
        castShadow
      />
      <RecoloredModel
        url="/models/furniture/sofa_cushion.glb"
        position={[0.5, 0.378, -0.095]}
        rotation={[-0.22, -0.28, -0.04]}
        scale={1}
        materialColors={PILLOW_MUSTARD}
        roughness={0.92}
        castShadow
      />
    </group>
  )
}
