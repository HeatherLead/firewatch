import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { seatFrame, seatUpholstery } from '@/scene/furniture/seating'
import { getPlaidTexture } from '@/scene/materials/fabricTextures'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { cushion, drape } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

const COUCH = { width: 1.72, seats: 2, fabric: '#6f9070', shade: '#5a7a60' }

const buildFrame = () => seatFrame(COUCH)
const buildUpholstery = () => [
  ...seatUpholstery(COUCH),
  cushion('#d9713a', [0.36, 0.34, 0.15], [-0.5, 0.62, 0.03], [-0.3, 0.3, 0.12], 2.8),
  cushion('#e0a838', [0.34, 0.32, 0.14], [0.5, 0.61, 0.04], [-0.32, -0.2, -0.16], 2.8),
]

/** Over the backrest: front hem on the seat, up and over the top, down behind. */
const THROW_PATH: [number, number][] = [
  [0.476, 0.27],
  [0.482, 0.06],
  [0.52, -0.012],
  [0.64, -0.042],
  [0.77, -0.082],
  [0.845, -0.17],
  [0.83, -0.3],
  [0.6, -0.362],
]

/** Moss-green two-seat couch with loose cushions and a red checked throw over the back. */
export function Couch() {
  const throwGeometry = useMemo(() => drape(0.36, THROW_PATH, [-0.12, 0, 0]), [])
  useEffect(() => () => throwGeometry.dispose(), [throwGeometry])

  return (
    <group name="cabin-couch" position={STATION_POSITIONS.couch}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[1.95, 0.92]} opacity={0.48} />
      <KitMesh build={buildFrame} surface="wood" />
      <KitMesh build={buildUpholstery} surface="cloth" />
      <mesh geometry={throwGeometry} castShadow receiveShadow>
        <meshStandardMaterial map={getPlaidTexture()} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
