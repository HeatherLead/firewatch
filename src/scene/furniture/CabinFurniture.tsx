import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { ArmChair } from '@/scene/furniture/ArmChair'
import { BedCorner } from '@/scene/furniture/BedCorner'
import { CenterTable } from '@/scene/furniture/CenterTable'
import { Couch } from '@/scene/furniture/Couch'
import { Kitchenette } from '@/scene/furniture/Kitchenette'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const PLANT_COLORS = {
  wood: '#8c4e32',
  woodDark: '#4a2819',
  plant: '#2d5742',
}

/** Composition root for all non-interactive lookout cabin furniture. */
export function CabinFurniture() {
  return (
    <group name="cabin-furniture">
      <Couch />
      <BedCorner />
      <ArmChair position={STATION_POSITIONS.doorSideChair} rotation={[0, Math.PI / 2 + 0.28, 0]} />
      <Kitchenette />
      <CenterTable />
      <group position={[1.18, 0, -2.0]}>
        <ContactShadowDecal position={[0, 0.003, 0]} scale={[0.26, 0.26]} opacity={0.45} />
        <RecoloredModel
          url="/models/furniture/potted_plant.glb"
          scale={0.072}
          materialColors={PLANT_COLORS}
          roughness={0.85}
          castShadow
          receiveShadow
        />
      </group>
    </group>
  )
}
