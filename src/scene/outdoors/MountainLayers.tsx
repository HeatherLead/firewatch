import { useEffect, useMemo } from 'react'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { buildRidgeGeometry, RIDGE_RANGES } from '@/scene/outdoors/ridges'
import { buildValleyGeometry } from '@/scene/outdoors/valley'
import { createMountainMaterial } from '@/shaders/mountainShader'

const TOWER_LEGS: Array<[number, number]> = [
  [-3.0, -2.5],
  [3.0, -2.5],
  [-3.0, 2.5],
  [3.0, 2.5],
]

/** Valley floor under the tower plus the five haze-stepped ranges defined in ridges.ts. */
export function MountainLayers() {
  const layers = useMemo(
    () => [
      {
        geometry: buildValleyGeometry(),
        material: createMountainMaterial({ depth: 0.14, treeline: 60, rockiness: 0, mist: [-10, -4] }),
      },
      ...RIDGE_RANGES.map((range) => ({
        geometry: buildRidgeGeometry(range),
        material: createMountainMaterial(range.material),
      })),
    ],
    [],
  )

  useEffect(() => {
    return () => {
      for (const { geometry, material } of layers) {
        geometry.dispose()
        material.dispose()
      }
    }
  }, [layers])

  return (
    <group name="mountain-layers">
      {TOWER_LEGS.map(([x, z], idx) => (
        <mesh key={idx} position={[x, -3.8, z]}>
          <boxGeometry args={[0.24, 7.6, 0.24]} />
          <meshLambertMaterial color="#361e14" />
        </mesh>
      ))}
      {layers.map(({ geometry, material }, idx) => (
        <mesh
          key={idx}
          geometry={geometry}
          material={material}
          renderOrder={DRAW_ORDER.ridges + idx}
          raycast={() => undefined}
        />
      ))}
    </group>
  )
}
