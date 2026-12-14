import { useMemo } from 'react'
import {
  CABIN_DIMS,
  CABIN_PALETTE,
  STATION_POSITIONS,
  computeSegment2D,
} from '@/scene/cabinConfig'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'

const MAP_PINS: Array<[number, number]> = [
  [-0.32, -0.18],
  [-0.12, -0.04],
  [0.1, 0.12],
  [0.3, 0.2],
]

/** Front-wall topographic career trail map placed between the two front windows. */
export function ExperienceMap() {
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
      <InteractiveWrapper target="map" label="Experience Map · Career Trail" hintPosition={[0, 0.52, 0.05]}>
        <mesh castShadow>
          <boxGeometry args={[1.18, 0.84, 0.04]} />
          <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0.015]} receiveShadow>
          <boxGeometry args={[1.08, 0.74, 0.02]} />
          <meshStandardMaterial color={CABIN_PALETTE.mapPaper} roughness={0.92} />
        </mesh>
        <mesh position={[-0.14, 0.04, 0.028]}>
          <boxGeometry args={[0.5, 0.36, 0.004]} />
          <meshStandardMaterial color={CABIN_PALETTE.mapContour} roughness={0.9} />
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
          <mesh key={idx} position={[x, y, 0.038]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.016, 12]} />
            <meshStandardMaterial color="#d9482b" roughness={0.5} />
          </mesh>
        ))}
      </InteractiveWrapper>
    </group>
  )
}
