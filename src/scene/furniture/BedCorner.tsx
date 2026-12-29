import { useEffect, useMemo } from 'react'
import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { getPlaidTexture } from '@/scene/materials/fabricTextures'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { cushion, projectUv } from '@/scene/room/kit'
import { WoodLegs } from '@/scene/room/primitives'

const BED_COLORS = { Wood: CABIN_PALETTE.trimWood }

/** The cot is one material throughout; its second and third parts are the pillow and the blanket. */
const BEDDING_COLORS = {
  mesh_0_1: '#ece0cb',
  mesh_0_2: '#e2d3b4',
}

/** Back-right corner cot on cedar legs, made up with a red checked quilt. */
export function BedCorner() {
  const quilt = useMemo(() => projectUv(cushion('#ffffff', [0.81, 0.31, 1.12], [0, 0.415, -0.21], undefined, 9)), [])
  useEffect(() => () => quilt.dispose(), [quilt])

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
      <mesh geometry={quilt} castShadow receiveShadow>
        <meshStandardMaterial map={getPlaidTexture()} roughness={0.95} />
      </mesh>
    </group>
  )
}
