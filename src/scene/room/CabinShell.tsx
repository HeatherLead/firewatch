import { useMemo } from 'react'
import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import {
  getBlueWallWoodTexture,
  getDeskWoodTexture,
  getFloorPlankTexture,
  getWallWoodTexture,
} from '@/scene/materials/cabinTextures'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { CabinDoor } from '@/scene/room/CabinDoor'
import { ExteriorBalcony } from '@/scene/room/ExteriorBalcony'
import { WindowOpening, WoodLegs } from '@/scene/room/primitives'

const RUG_COLORS = {
  DarkRed: '#7d3b27',
  LightOrange: '#d48d46',
}

/**
 * Lookout cabin architectural shell:
 * - Poly Haven 1K CC0 PBR timber plank floor + cedar baseboards + Quaternius CC0 cabin rug
 * - Two-tone Firewatch slate-blue & cedar wood walls, ceiling & exposed rafters
 * - Multi-pane framed windows and exact-fit solid wood doorway
 * - Wrap-around exterior catwalk, corner desk & seated chair base
 */
export function CabinShell() {
  const floorTex = useMemo(() => getFloorPlankTexture(), [])
  const wallTex = useMemo(() => getWallWoodTexture(), [])
  const blueWallTex = useMemo(() => getBlueWallWoodTexture(), [])
  const deskTex = useMemo(() => getDeskWoodTexture(), [])

  return (
    <group name="cabin-shell">
      {/* Soft Stylized Firewatch Honey-Pine Plank Floor */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial map={floorTex} roughness={0.88} />
      </mesh>

      {/* Solid Cedar Floor Baseboards */}
      <mesh position={[0, 0.045, -2.24]}>
        <boxGeometry args={[5.48, 0.09, 0.03]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.045, 2.24]}>
        <boxGeometry args={[5.48, 0.09, 0.03]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>
      <mesh position={[-2.69, 0.045, 0]}>
        <boxGeometry args={[0.03, 0.09, 4.5]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>
      <mesh position={[2.69, 0.045, 0.59]}>
        <boxGeometry args={[0.03, 0.09, 3.36]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.85} />
      </mesh>

      {/* Sculpted CC0 Cabin Rug centered beneath the coffee table */}
      <RecoloredModel
        url="/models/furniture/rug_cabin.glb"
        position={[0, 0.002, 0.05]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[0.56, 0.72, 0.7]}
        materialColors={RUG_COLORS}
        roughness={0.94}
        receiveShadow
      />

      {/* Ceiling & exposed timber rafters */}
      <mesh position={[0, 2.79, 0]}>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial map={wallTex} color="#8c5a44" roughness={0.9} />
      </mesh>
      {[-1.5, 0, 1.5].map((z) => (
        <mesh key={z} position={[0, 2.68, z]}>
          <boxGeometry args={[5.38, 0.14, 0.12]} />
          <meshStandardMaterial color={CABIN_PALETTE.rafterWood} roughness={0.88} />
        </mesh>
      ))}

      {/* Left Wall (X = -2.74): Wood wainscot + Blue painted upper wall + Pinboard pier + window */}
      <group name="left-window-wall">
        <mesh position={[-2.74, 0.505, 0]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 4.58]} />
          <meshStandardMaterial map={wallTex} color="#edd3be" roughness={0.86} />
        </mesh>
        <mesh position={[-2.695, 1.005, 0]}>
          <boxGeometry args={[0.025, 0.045, 4.58]} />
          <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.82} />
        </mesh>
        <mesh position={[-2.74, 2.455, 0]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 4.58]} />
          <meshStandardMaterial map={blueWallTex} color="#dce8f0" roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 1.585, -1.37]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.84]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 1.585, 1.72]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.14]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <WindowOpening width={1.6} position={[-2.74, 0, 0.35]} rotation={[0, Math.PI / 2, 0]} />
      </group>

      {/* Front Wall (Z = -2.29): Wood wainscot + Blue upper wall + windows + Experience Map pier */}
      <group name="front-window-wall">
        <mesh position={[0, 0.505, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial map={wallTex} color="#edd3be" roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.005, -2.245]}>
          <boxGeometry args={[5.56, 0.045, 0.025]} />
          <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.455, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#dce8f0" roughness={0.86} />
        </mesh>
        <mesh position={[-2.65, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.26, 1.15, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <mesh position={[-0.07, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[1.7, 1.15, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <mesh position={[2.53, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.5, 1.15, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <WindowOpening width={1.6} position={[-1.72, 0, -2.29]} castShadow />
        <WindowOpening width={1.5} position={[1.53, 0, -2.29]} />
      </group>

      {/* Right Wall (X = +2.74): Wood wainscot + Blue upper wall + Wood Door + window */}
      <group name="right-wall">
        <mesh position={[2.74, 0.505, -2.13]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 0.32]} />
          <meshStandardMaterial map={wallTex} color="#edd3be" roughness={0.86} />
        </mesh>
        <mesh position={[2.695, 1.005, -2.13]}>
          <boxGeometry args={[0.025, 0.045, 0.32]} />
          <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.82} />
        </mesh>
        <mesh position={[2.74, 1.88, -2.13]} receiveShadow>
          <boxGeometry args={[0.08, 1.74, 0.32]} />
          <meshStandardMaterial map={blueWallTex} color="#dce8f0" roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 2.415, -1.54]} receiveShadow>
          <boxGeometry args={[0.08, 0.67, 0.86]} />
          <meshStandardMaterial map={blueWallTex} color="#dce8f0" roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 0.505, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 3.4]} />
          <meshStandardMaterial map={wallTex} color="#edd3be" roughness={0.86} />
        </mesh>
        <mesh position={[2.695, 1.005, 0.59]}>
          <boxGeometry args={[0.025, 0.045, 3.4]} />
          <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.82} />
        </mesh>
        <mesh position={[2.74, 2.455, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 3.4]} />
          <meshStandardMaterial map={blueWallTex} color="#dce8f0" roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 1.585, -0.985]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 0.25]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 1.585, 1.765]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.05]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.86} />
        </mesh>
        <WindowOpening width={2.1} position={[2.74, 0, 0.19]} rotation={[0, -Math.PI / 2, 0]} />
        <CabinDoor position={[2.72, 0, -1.54]} />
      </group>

      {/* Back Wall (Z = +2.29): Wood wainscot + Blue upper wall + window */}
      <group name="back-window-wall">
        <mesh position={[0, 0.505, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial map={wallTex} color="#e5c8b2" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.005, 2.245]}>
          <boxGeometry args={[5.56, 0.045, 0.025]} />
          <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.455, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#d4e1eb" roughness={0.88} />
        </mesh>
        <mesh position={[-1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#ccd9e4" roughness={0.88} />
        </mesh>
        <mesh position={[1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial map={blueWallTex} color="#ccd9e4" roughness={0.88} />
        </mesh>
        <WindowOpening width={2.4} position={[0, 0, 2.29]} rotation={[0, Math.PI, 0]} />
      </group>

      <ExteriorBalcony />

      {/* Lookout Desk — anchored flush in Left-Front corner */}
      <group name="cabin-desk" position={STATION_POSITIONS.desk}>
        <mesh position={[0, 0.71, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.036, 0.62]} />
          <meshStandardMaterial map={deskTex} roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[1.54, 0.065, 0.5]} />
          <meshStandardMaterial color={CABIN_PALETTE.deskApron} roughness={0.85} />
        </mesh>
        <WoodLegs
          spanX={0.76}
          spanZ={0.24}
          height={0.69}
          color={CABIN_PALETTE.darkWood}
          castShadow
        />
        <ContactShadowDecal position={[0, 0.003, 0]} scale={[1.85, 0.85]} opacity={0.45} />
      </group>

      {/* Seated Chair Silhouette */}
      <group name="visitor-chair" position={STATION_POSITIONS.chair}>
        <ContactShadowDecal position={[0, 0.003, 0]} scale={[0.72, 0.68]} opacity={0.48} />
        <mesh position={[0, 0.45, 0]} receiveShadow>
          <boxGeometry args={[0.5, 0.055, 0.46]} />
          <meshStandardMaterial color="#48281a" roughness={0.85} />
        </mesh>
        {[-0.26, 0.26].map((x) => (
          <mesh key={x} position={[x, 0.63, -0.02]}>
            <boxGeometry args={[0.05, 0.04, 0.38]} />
            <meshStandardMaterial color="#543020" roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
