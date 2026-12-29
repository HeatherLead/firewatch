import { useMemo } from 'react'
import {
  CABIN_DIMS,
  CABIN_PALETTE,
  STATION_POSITIONS,
  computeSegment2D,
} from '@/scene/cabinConfig'
import { getTopoMapTexture } from '@/scene/materials/cabinTextures'
import { InstancedPushpins } from '@/scene/objects/InstancedPushpins'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'

const MAP_PINS: Array<[number, number]> = [
  [-0.32, -0.18],
  [-0.12, -0.04],
  [0.1, 0.12],
  [0.3, 0.2],
]

const MAP_PIN_INSTANCES = MAP_PINS.map(([x, y]) => ({
  position: [x, y, 0.036] as [number, number, number],
  color: '#d9482b',
}))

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
            rotation={[0, 0, seg.angle]}
          >
            <boxGeometry args={[seg.length, 0.007, 0.005]} />
            <meshStandardMaterial color="#b93822" roughness={0.7} />
          </mesh>
        ))}

        <InstancedPushpins pins={MAP_PIN_INSTANCES} scale={0.14} />
      </InteractiveWrapper>
    </group>
  )
}
