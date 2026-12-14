import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { ArmChair } from '@/scene/furniture/ArmChair'
import { BedCorner } from '@/scene/furniture/BedCorner'
import { CenterTable } from '@/scene/furniture/CenterTable'
import { Couch } from '@/scene/furniture/Couch'
import { Kitchenette } from '@/scene/furniture/Kitchenette'

/** Composition root for all non-interactive lookout cabin furniture. */
export function CabinFurniture() {
  return (
    <group name="cabin-furniture">
      <Couch />
      <BedCorner />
      <ArmChair position={STATION_POSITIONS.doorSideChair} rotation={[0, Math.PI / 2 + 0.28, 0]} />
      <Kitchenette />
      <CenterTable />
    </group>
  )
}
