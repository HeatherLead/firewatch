import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { WoodLegs } from '@/scene/room/primitives'

const BED_COLORS = { Wood: CABIN_PALETTE.trimWood }

/** The cot is one material throughout; its second and third parts are the pillow and the blanket. */
const BEDDING_COLORS = {
  mesh_0_1: '#ece0cb',
  mesh_0_2: CABIN_PALETTE.blanketRust,
}

/** Back-right corner lookout cot raised on sturdy cedar legs for natural cabin height. */
export function BedCorner() {
  return (
    <group name="cabin-bed" position={STATION_POSITIONS.bed}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[1.22, 2.05]} opacity={0.45} />
      <WoodLegs
        spanX={0.41}
        spanZ={0.85}
        height={0.25}
        thickness={0.072}
        color={CABIN_PALETTE.legDarkWood}
        castShadow
      />
      <RecoloredModel
        url="/models/furniture/bed_cot.glb"
        position={[0, 0.22, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.28, 1.48, 1.08]}
        materialColors={BED_COLORS}
        clothColors={BEDDING_COLORS}
        roughness={0.86}
        castShadow
        receiveShadow
      />
    </group>
  )
}
