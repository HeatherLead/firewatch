import { useEffect, useMemo } from 'react'
import { buildGrassGeometry, buildMeadowGeometry, buildStonesGeometry } from '@/scene/outdoors/meadowField'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { createGrassMaterial, createMeadowMaterial } from '@/shaders/meadowShader'
import { createMountainMaterial } from '@/shaders/mountainShader'

/** Treeless grassy hillside left of the river, where the deer and rabbits come to drink. */
export function MeadowSlope() {
  const layers = useMemo(
    () => [
      { geometry: buildGrassGeometry(), material: createGrassMaterial() },
      {
        geometry: buildStonesGeometry(),
        material: createMountainMaterial({ depth: 0.7, treeline: -60, rockiness: 1, mist: [-40, -30] }),
      },
      { geometry: buildMeadowGeometry(), material: createMeadowMaterial() },
    ],
    [],
  )

  useEffect(
    () => () => {
      for (const { geometry, material } of layers) {
        geometry.dispose()
        material.dispose()
      }
    },
    [layers],
  )

  return (
    <group name="meadow">
      {layers.map(({ geometry, material }, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={material}
          renderOrder={DRAW_ORDER.ridges + 1}
          frustumCulled={false}
          raycast={() => undefined}
        />
      ))}
    </group>
  )
}
