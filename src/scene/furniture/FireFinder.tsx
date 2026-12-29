import { useMemo } from 'react'
import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { getFireFinderMapTexture, getPineBadgeTexture } from '@/scene/materials/paperTextures'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { ball, box, cylinder, ring, rod, turned } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

const GREEN = '#86a083'
const GREEN_DARK = '#6b8670'
const TOP = '#8a5232'
const BRASS = '#d6a650'
const TOP_Y = 0.83
const DISC: [number, number, number] = [0, TOP_Y, 0.02]

/** Open-fronted stand: the shelves face the visitor's chair (-X), the badge faces the couch (-Z). */
const buildStand = () => [
  box(GREEN, [0.6, 0.72, 0.024], [0, 0.42, -0.27]),
  box(GREEN, [0.6, 0.72, 0.024], [0, 0.42, 0.27]),
  box(GREEN, [0.024, 0.72, 0.56], [0.29, 0.42, 0]),
  box(GREEN_DARK, [0.58, 0.024, 0.54], [0, 0.09, 0]),
  box(GREEN_DARK, [0.58, 0.024, 0.54], [0, 0.44, 0]),
  ...[-0.285, 0.285].flatMap((x) => [-0.268, 0.268].map((z) => box(GREEN_DARK, [0.05, 0.8, 0.05], [x, 0.4, z]))),
  box(TOP, [0.84, 0.04, 0.74], [0, 0.81, 0]),
  box(TOP, [0.7, 0.05, 0.6], [0, 0.765, 0]),
]
const buildBooks = () => [
  box('#a83c2c', [0.17, 0.25, 0.036], [-0.16, 0.227, -0.2]),
  box('#e0b357', [0.17, 0.23, 0.028], [-0.16, 0.217, -0.166]),
  box('#3f6f78', [0.17, 0.26, 0.04], [-0.16, 0.232, -0.13]),
  box('#e9dcc0', [0.17, 0.22, 0.024], [-0.16, 0.212, -0.096]),
  box('#4a7a52', [0.17, 0.25, 0.035], [-0.16, 0.225, -0.05], [0.16, 0, 0]),
  box('#efe3c8', [0.2, 0.05, 0.27], [-0.14, 0.478, -0.08]),
  box('#cf6a3c', [0.18, 0.03, 0.24], [-0.14, 0.518, -0.075], [0, 0.12, 0]),
  box('#c99a62', [0.22, 0.16, 0.18], [-0.12, 0.183, 0.13]),
]
const buildMetal = () => [
  ring('#aeb3a6', 0.272, 0.013, [DISC[0], DISC[1] + 0.034, DISC[2]], [Math.PI / 2, 0, 0]),
  cylinder('#8b9087', 0.27, 0.28, 0.034, [DISC[0], DISC[1] + 0.017, DISC[2]], undefined, 40),
  // Sighting bar across the map with its two uprights
  box(BRASS, [0.5, 0.006, 0.018], [DISC[0], DISC[1] + 0.046, DISC[2]], [0, 0.5, 0]),
  box(BRASS, [0.006, 0.12, 0.024], [DISC[0] - 0.215, DISC[1] + 0.1, DISC[2] + 0.117], [0, 0.5, 0]),
  box(BRASS, [0.006, 0.16, 0.024], [DISC[0] + 0.215, DISC[1] + 0.12, DISC[2] - 0.117], [0, 0.5, 0]),
  ball(BRASS, 0.012, [DISC[0], DISC[1] + 0.053, DISC[2]]),
]

const LANTERN: [number, number, number] = [0.33, TOP_Y, -0.27]
const buildLantern = () => [
  turned('#b9402c', [[0, 0], [0.056, 0], [0.058, 0.012], [0.05, 0.036], [0.03, 0.046], [0, 0.046]], LANTERN),
  turned('#b9402c', [[0.034, 0.142], [0.04, 0.148], [0.03, 0.172], [0.016, 0.19], [0, 0.192]], LANTERN),
  ...[-1, 1].map((s) => rod('#b9402c', [LANTERN[0] + s * 0.05, TOP_Y + 0.03, LANTERN[2]], [LANTERN[0] + s * 0.034, TOP_Y + 0.17, LANTERN[2]], 0.0045)),
  ring('#4b3b33', 0.05, 0.003, [LANTERN[0], TOP_Y + 0.17, LANTERN[2]], undefined, Math.PI),
]

/** Osborne-style fire finder, the lookout's work table: a sighting ring over a round map. */
export function FireFinder() {
  const map = useMemo(() => getFireFinderMapTexture(), [])
  const badge = useMemo(() => getPineBadgeTexture(), [])

  return (
    <group name="fire-finder" position={STATION_POSITIONS.centerTable}>
      <ContactShadowDecal position={[0, 0.015, 0]} scale={[1.05, 0.95]} opacity={0.5} />
      <KitMesh build={buildStand} surface="matte" />
      <KitMesh build={buildBooks} surface="matte" />
      <KitMesh build={buildMetal} surface="metal" />
      <KitMesh build={buildLantern} surface="enamel" />
      <mesh position={[DISC[0], DISC[1] + 0.036, DISC[2]]} rotation={[-Math.PI / 2, 0, 0.5]} receiveShadow>
        <circleGeometry args={[0.262, 40]} />
        <meshStandardMaterial map={map} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.45, -0.284]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.24, 0.3]} />
        <meshStandardMaterial map={badge} roughness={0.7} />
      </mesh>
      <mesh position={[LANTERN[0], TOP_Y + 0.094, LANTERN[2]]}>
        <cylinderGeometry args={[0.03, 0.034, 0.096, 14]} />
        <meshStandardMaterial color="#ffd89a" emissive="#ff9c3f" emissiveIntensity={1.1} roughness={0.25} />
      </mesh>
      <group position={[-0.34, TOP_Y, -0.29]} rotation={[0, 2.2, 0]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.14, 0.14]} opacity={0.42} />
        <RecoloredModel url="/models/furniture/coffee_cup.glb" scale={1.15} roughness={0.42} castShadow />
      </group>
    </group>
  )
}
