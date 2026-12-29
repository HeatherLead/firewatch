import { useEffect, useMemo } from 'react'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { buildRidgeGeometry, hiddenBehind, RIDGE_RANGES, WOODED_HILLS } from '@/scene/outdoors/ridges'
import { underMeadow } from '@/scene/outdoors/meadowField'
import { buildValleyGeometry } from '@/scene/outdoors/valley'
import { keepTriangles, keepVisible, splitRing } from '@/scene/outdoors/visibility'
import { createMountainMaterial } from '@/shaders/mountainShader'

/** A range without the slopes that nearer hills, the meadow or the cabin walls always hide. */
function buildVisibleRidge(index: number) {
  const range = RIDGE_RANGES[index]
  const hidden = hiddenBehind(RIDGE_RANGES.slice(0, index))
  const geo = keepTriangles(buildRidgeGeometry(range), (a, b, c) => {
    if (range === WOODED_HILLS && underMeadow(a) && underMeadow(b) && underMeadow(c)) return false
    return !(hidden(a) && hidden(b) && hidden(c))
  })
  return keepVisible(geo)
}

/** Valley floor around the tower plus the five haze-stepped ranges defined in ridges.ts. */
export function MountainLayers() {
  const layers = useMemo(
    () => [
      {
        sectors: splitRing(keepVisible(buildValleyGeometry())),
        material: createMountainMaterial({ depth: 0.14, treeline: 60, rockiness: 0, mist: [-10, -4] }),
      },
      ...RIDGE_RANGES.map((range, i) => ({
        sectors: splitRing(buildVisibleRidge(i)),
        material: createMountainMaterial(range.material),
      })),
    ],
    [],
  )

  useEffect(() => {
    return () => {
      for (const { sectors, material } of layers) {
        for (const sector of sectors) sector.dispose()
        material.dispose()
      }
    }
  }, [layers])

  return (
    <group name="mountain-layers">
      {layers.map(({ sectors, material }, idx) =>
        sectors.map((sector, i) => (
          <mesh
            key={`${idx}-${i}`}
            geometry={sector}
            material={material}
            renderOrder={DRAW_ORDER.ridges + idx}
            raycast={() => undefined}
          />
        )),
      )}
    </group>
  )
}
