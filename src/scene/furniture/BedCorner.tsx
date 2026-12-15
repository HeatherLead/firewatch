import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const BED_COLORS = {
  Wood: CABIN_PALETTE.trimWood,
  DarkBrown: CABIN_PALETTE.legDarkWood,
  White: '#ece0cb',
  Sheets: CABIN_PALETTE.blanketRust,
}

/** Back-right corner lookout cot (Quaternius Furniture Pack) with headboard shelf & lantern. */
export function BedCorner() {
  return (
    <group name="cabin-bed" position={STATION_POSITIONS.bed}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[1.22, 2.05]} opacity={0.45} />
      <RecoloredModel
        url="/models/furniture/bed_cot.glb"
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.28, 1.22, 1.08]}
        materialColors={BED_COLORS}
        roughness={0.86}
        castShadow
        receiveShadow
      />

      {/* Corner bedside shelf above headboard */}
      <group name="bed-corner-shelf" position={[0.31, 0.88, 0.72]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.032, 0.42]} />
          <meshStandardMaterial color="#593221" roughness={0.82} />
        </mesh>
        <mesh position={[-0.08, 0.09, -0.05]}>
          <cylinderGeometry args={[0.045, 0.055, 0.14, 12]} />
          <meshStandardMaterial color="#b58338" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[-0.08, 0.09, -0.05]}>
          <cylinderGeometry args={[0.03, 0.03, 0.07, 10]} />
          <meshStandardMaterial color="#ffe5a3" emissive="#ff9f43" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.08, 0.032, 0.06]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.16, 0.03, 0.12]} />
          <meshStandardMaterial color="#2b5954" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}
