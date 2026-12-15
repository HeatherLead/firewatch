import { useMemo } from 'react'
import {
  CABIN_DIMS,
  CABIN_PALETTE,
  STATION_POSITIONS,
  computeSegment2D,
} from '@/scene/cabinConfig'
import { getTopoMapTexture } from '@/scene/materials/cabinTextures'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const MAP_PINS: Array<[number, number]> = [
  [-0.32, -0.18],
  [-0.12, -0.04],
  [0.1, 0.12],
  [0.3, 0.2],
]

const MAP_PIN_COLORS = {
  mat14: '#d9482b',
  mat16: '#b0bcc4',
}

/** Front-wall topographic career trail map with 3D pushpin waypoints. */
export function ExperienceMap() {
  const mapTex = useMemo(() => getTopoMapTexture(), [])
  const mapSegments = useMemo(
    () =>
      MAP_PINS.slice(0, -1).map((pin, idx) => computeSegment2D(pin, MAP_PINS[idx + 1])),
    [],
  )

  return (
    <group
      name="station-experience-map"
      position={STATION_POSITIONS.experienceMap}
      scale={CABIN_DIMS.propScale}
    >
      <InteractiveWrapper target="map" label="Experience Map · Career Trail">
        <mesh castShadow>
          <boxGeometry args={[1.18, 0.84, 0.04]} />
          <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0.015]} receiveShadow>
          <boxGeometry args={[1.08, 0.74, 0.02]} />
          <meshStandardMaterial map={mapTex} roughness={0.9} />
        </mesh>

        {mapSegments.map((seg, idx) => (
          <mesh
            key={`map-seg-${idx}`}
            position={[seg.mx, seg.my, 0.034]}
            rotation={[0, 0, seg.angle + Math.PI / 2]}
          >
            <cylinderGeometry args={[0.004, 0.004, seg.length, 6]} />
            <meshStandardMaterial color="#b93822" roughness={0.7} />
          </mesh>
        ))}

        {MAP_PINS.map(([x, y], idx) => (
          <RecoloredModel
            key={idx}
            url="/models/furniture/pushpin.glb"
            position={[x, y, 0.036]}
            scale={0.14}
            materialColors={MAP_PIN_COLORS}
            roughness={0.42}
            metalness={0.2}
          />
        ))}
      </InteractiveWrapper>
    </group>
  )
}
