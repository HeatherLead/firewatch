import { useMemo } from 'react'
import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { CabinDoor } from '@/scene/room/CabinDoor'
import { ExteriorBalcony } from '@/scene/room/ExteriorBalcony'
import { WindowOpening, WoodLegs } from '@/scene/room/primitives'

/**
 * Lookout cabin architectural shell:
 * - Timber floor, woven center rug, ceiling & exposed rafters
 * - 4 walls with 2-pane windows and front-right doorway
 * - Wrap-around exterior catwalk
 * - Corner desk & seated chair base
 */
export function CabinShell() {
  const plankOffsets = useMemo(
    () => [-2.25, -1.8, -1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35, 1.8, 2.25],
    [],
  )

  return (
    <group name="cabin-shell">
      {/* Floor + plank trim strips */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial color={CABIN_PALETTE.floorWood} roughness={0.88} />
      </mesh>
      {plankOffsets.map((x) => (
        <mesh key={x} position={[x, 0.0015, 0]}>
          <boxGeometry args={[0.015, 0.003, 4.5]} />
          <meshStandardMaterial color={CABIN_PALETTE.plankSeam} roughness={0.95} />
        </mesh>
      ))}

      {/* Woven Cabin Rug centered beneath the center table */}
      <mesh position={[0, 0.006, 0.05]} receiveShadow>
        <boxGeometry args={[2.0, 0.012, 1.45]} />
        <meshStandardMaterial color={CABIN_PALETTE.rugRust} roughness={0.96} />
      </mesh>

      {/* Ceiling & exposed timber rafters */}
      <mesh position={[0, 2.79, 0]}>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial color={CABIN_PALETTE.ceilingWood} roughness={0.9} />
      </mesh>
      {[-1.5, 0, 1.5].map((z) => (
        <mesh key={z} position={[0, 2.68, z]}>
          <boxGeometry args={[5.38, 0.14, 0.12]} />
          <meshStandardMaterial color={CABIN_PALETTE.rafterWood} roughness={0.88} />
        </mesh>
      ))}

      {/* Left Wall (X = -2.74): Pinboard pier + 2-pane window */}
      <group name="left-window-wall">
        <mesh position={[-2.74, 0.505, 0]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 4.58]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 2.455, 0]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 4.58]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 1.585, -1.37]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.84]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 1.585, 1.72]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.14]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <WindowOpening width={1.6} position={[-2.74, 0, 0.35]} rotation={[0, Math.PI / 2, 0]} />
      </group>

      {/* Front Wall (Z = -2.29): 2-pane window + Experience Map pier + right window */}
      <group name="front-window-wall">
        <mesh position={[0, 0.505, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.455, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[-2.65, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.26, 1.15, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <mesh position={[-0.07, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[1.7, 1.15, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <mesh position={[2.53, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.5, 1.15, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <WindowOpening width={1.6} position={[-1.72, 0, -2.29]} castShadow />
        <WindowOpening width={1.5} position={[1.53, 0, -2.29]} />
      </group>

      {/* Right Wall (X = +2.74): Door near front-right corner + 2-pane window */}
      <group name="right-wall">
        <mesh position={[2.74, 1.375, -2.13]} receiveShadow>
          <boxGeometry args={[0.08, 2.75, 0.32]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 2.415, -1.54]} receiveShadow>
          <boxGeometry args={[0.08, 0.67, 0.86]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 0.505, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 3.4]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 2.455, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 3.4]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWood} roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 1.585, -0.985]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 0.25]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <mesh position={[2.74, 1.585, 1.765]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.05]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallWoodAlt} roughness={0.86} />
        </mesh>
        <WindowOpening width={2.1} position={[2.74, 0, 0.19]} rotation={[0, -Math.PI / 2, 0]} />
        <CabinDoor position={[2.72, 0, -1.54]} />
      </group>

      {/* Back Wall (Z = +2.29): 2-pane window */}
      <group name="back-window-wall">
        <mesh position={[0, 0.505, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallBackWood} roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.455, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial color={CABIN_PALETTE.wallBackWood} roughness={0.88} />
        </mesh>
        <mesh position={[-1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial color="#623725" roughness={0.88} />
        </mesh>
        <mesh position={[1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial color="#623725" roughness={0.88} />
        </mesh>
        <WindowOpening width={2.4} position={[0, 0, 2.29]} rotation={[0, Math.PI, 0]} />
      </group>

      <ExteriorBalcony />

      {/* Lookout Desk — anchored flush in Left-Front corner */}
      <group name="cabin-desk" position={STATION_POSITIONS.desk}>
        <mesh position={[0, 0.71, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.036, 0.62]} />
          <meshStandardMaterial color={CABIN_PALETTE.deskTop} roughness={0.78} />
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
      </group>

      {/* Seated Chair Silhouette */}
      <group name="visitor-chair" position={STATION_POSITIONS.chair}>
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
