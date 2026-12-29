import { useEffect, useMemo } from 'react'
import { CABIN_DIMS, CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { BoardPanel } from '@/scene/room/BoardPanel'
import { CasementWindow } from '@/scene/room/CasementWindow'
import { CabinDoor } from '@/scene/room/CabinDoor'
import { ExteriorBalcony } from '@/scene/room/ExteriorBalcony'
import { mergeBoxes } from '@/scene/room/mergeBoxes'
import { WindowOpening, WoodLegs } from '@/scene/room/primitives'

/** Wall bands beside and above the window openings follow the window height. */
const PIER_Y = (CABIN_DIMS.windowBottomY + CABIN_DIMS.windowTopY) / 2
const PIER_H = CABIN_DIMS.windowHeight
const UPPER_H = CABIN_DIMS.height - CABIN_DIMS.windowTopY
const UPPER_Y = CABIN_DIMS.windowTopY + UPPER_H / 2
const LOWER_H = CABIN_DIMS.windowBottomY
const LOWER_Y = LOWER_H / 2
const T = CABIN_DIMS.wallT

type Vec3 = [number, number, number]
interface Panel {
  position: Vec3
  size: Vec3
}

/** Cedar wainscot below the windows */
const CEDAR_PANELS: Panel[] = [
  { position: [-2.74, LOWER_Y, 0], size: [T, LOWER_H, 4.58] },
  { position: [0, LOWER_Y, -2.29], size: [5.56, LOWER_H, T] },
  { position: [2.74, LOWER_Y, -2.13], size: [T, LOWER_H, 0.32] },
  { position: [2.74, LOWER_Y, 0.59], size: [T, LOWER_H, 3.4] },
  { position: [0, LOWER_Y, 2.29], size: [5.56, LOWER_H, T] },
]

/** Blue painted boards beside and above the windows */
const BLUE_PANELS: Panel[] = [
  { position: [-2.74, UPPER_Y, 0], size: [T, UPPER_H, 4.58] },
  { position: [-2.74, PIER_Y, -1.37], size: [T, PIER_H, 1.84] },
  { position: [-2.74, PIER_Y, 1.72], size: [T, PIER_H, 1.14] },
  { position: [0, UPPER_Y, -2.29], size: [5.56, UPPER_H, T] },
  { position: [-2.65, PIER_Y, -2.29], size: [0.26, PIER_H, T] },
  { position: [-0.07, PIER_Y, -2.29], size: [1.7, PIER_H, T] },
  { position: [2.53, PIER_Y, -2.29], size: [0.5, PIER_H, T] },
  { position: [2.74, 1.88, -2.13], size: [T, 1.74, 0.32] },
  { position: [2.74, 2.415, -1.54], size: [T, 0.67, 0.86] },
  { position: [2.74, UPPER_Y, 0.59], size: [T, UPPER_H, 3.4] },
  { position: [2.74, PIER_Y, -0.985], size: [T, PIER_H, 0.25] },
  { position: [2.74, PIER_Y, 1.765], size: [T, PIER_H, 1.05] },
  { position: [0, UPPER_Y, 2.29], size: [5.56, UPPER_H, T] },
  { position: [-1.99, PIER_Y, 2.29], size: [1.58, PIER_H, T] },
  { position: [1.99, PIER_Y, 2.29], size: [1.58, PIER_H, T] },
]

/** Baseboards, chair rail, cornice and corner posts: x, y, z, width, height, depth */
const TRIM: Array<[number, number, number, number, number, number]> = [
  [0, 0.055, -2.238, 5.4, 0.11, 0.028],
  [0, 0.055, 2.238, 5.4, 0.11, 0.028],
  [-2.688, 0.055, 0, 0.028, 0.11, 4.5],
  [2.688, 0.055, 0.59, 0.028, 0.11, 3.36],
  [0, 1.005, -2.24, 5.4, 0.05, 0.036],
  [0, 1.005, 2.24, 5.4, 0.05, 0.036],
  [-2.69, 1.005, 0, 0.036, 0.05, 4.5],
  [2.69, 1.005, -2.12, 0.036, 0.05, 0.3],
  [2.69, 1.005, 0.59, 0.036, 0.05, 3.36],
  [0, 2.7, -2.235, 5.4, 0.1, 0.045],
  [0, 2.7, 2.235, 5.4, 0.1, 0.045],
  [-2.685, 2.7, 0, 0.045, 0.1, 4.5],
  [2.685, 2.7, 0, 0.045, 0.1, 4.5],
  [-2.67, 1.375, -2.22, 0.07, 2.75, 0.07],
  [2.67, 1.375, -2.22, 0.07, 2.75, 0.07],
  [-2.67, 1.375, 2.22, 0.07, 2.75, 0.07],
  [2.67, 1.375, 2.22, 0.07, 2.75, 0.07],
]

const RUG_COLORS = {
  DarkRed: '#7d3b27',
  LightOrange: '#d48d46',
}

/**
 * Lookout cabin architectural shell: board floor, two-tone slate-blue & cedar walls, trim,
 * ceiling & exposed rafters, windows and door, exterior catwalk, corner desk & chair base.
 * Walls and ceiling cast shadows, so the sun only enters through the window openings.
 */
export function CabinShell() {
  const trim = useMemo(() => mergeBoxes(TRIM), [])
  useEffect(() => () => trim.dispose(), [trim])

  return (
    <group name="cabin-shell">
      <BoardPanel kind="floor" position={[0, -0.04, 0]} size={[5.6, 0.08, 4.7]} roughness={0.82} />
      <BoardPanel kind="cedar" position={[0, 2.79, 0]} size={[5.6, 0.08, 4.7]} color="#b08a74" run="z" />
      {CEDAR_PANELS.map((panel, i) => (
        <BoardPanel key={i} kind="cedar" {...panel} />
      ))}
      {BLUE_PANELS.map((panel, i) => (
        <BoardPanel key={i} kind="blue" {...panel} />
      ))}
      <mesh geometry={trim} castShadow receiveShadow>
        <meshStandardMaterial color="#6b3f28" roughness={0.72} />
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

      {[-1.5, 0, 1.5].map((z) => (
        <BoardPanel key={z} kind="desk" position={[0, 2.68, z]} size={[5.38, 0.14, 0.12]} color="#a98672" />
      ))}

      <WindowOpening width={1.6} position={[-2.74, 0, 0.35]} rotation={[0, Math.PI / 2, 0]} castShadow />
      <CasementWindow width={1.6} position={[-1.72, 0, -2.29]} openAngles={[74, 98]} />
      <WindowOpening width={1.5} position={[1.53, 0, -2.29]} castShadow />
      <WindowOpening width={2.1} position={[2.74, 0, 0.19]} rotation={[0, -Math.PI / 2, 0]} castShadow />
      <WindowOpening width={2.4} position={[0, 0, 2.29]} rotation={[0, Math.PI, 0]} castShadow />
      <CabinDoor position={[2.72, 0, -1.54]} />

      <ExteriorBalcony />

      {/* Lookout Desk — anchored flush in Left-Front corner */}
      <group name="cabin-desk" position={STATION_POSITIONS.desk}>
        <BoardPanel kind="desk" position={[0, 0.71, 0]} size={[1.68, 0.036, 0.62]} roughness={0.7} />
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
