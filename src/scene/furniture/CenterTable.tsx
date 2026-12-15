import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const TABLE_COLORS = {
  wood: '#593221',
}

const PLANT_COLORS = {
  wood: '#8c4e32',
  plant: '#2d5c42',
}

/** Center cabin coffee table (Kenney Furniture Kit) topped with a potted home plant. */
export function CenterTable() {
  return (
    <group name="kitchen-table" position={STATION_POSITIONS.centerTable}>
      <ContactShadowDecal position={[0, 0.015, 0]} scale={[1.22, 0.84]} opacity={0.46} />
      <RecoloredModel
        url="/models/furniture/center_table.glb"
        scale={[0.16, 0.22, 0.16]}
        materialColors={TABLE_COLORS}
        roughness={0.82}
        castShadow
        receiveShadow
      />

      {/* Home plant centered on tabletop */}
      <group position={[0, 0.506, 0]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.26, 0.26]} opacity={0.44} />
        <RecoloredModel
          url="/models/furniture/plant_table.glb"
          scale={0.22}
          materialColors={PLANT_COLORS}
          roughness={0.85}
          castShadow
          receiveShadow
        />
      </group>
    </group>
  )
}
