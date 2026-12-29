import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { buildCliffGeometry, buildFallGeometry, cliffFaceZ, FALLS_YAW, rimHeight } from '@/scene/outdoors/fallsCliff'
import { DRAW_ORDER, OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import type { PinePlacement } from '@/scene/outdoors/PineBatch'
import { TreeCards } from '@/scene/outdoors/TreeCards'
import { createMountainMaterial } from '@/shaders/mountainShader'
import { createFallMaterial, createMistMaterial } from '@/shaders/waterfallShader'

/** Pines along the bluff top, then a stand at its foot that hides where the water lands. */
const BLUFF_PINES: PinePlacement[] = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => seededRandom(700 + i * 9 + n)
  const onRim = i < 18
  const x = onRim ? 1.1 + r(0) * 10 : 1.5 + r(0) * 9
  const height = onRim ? 1.6 + r(1) * 2 : 2.2 + r(1) * 1.4
  return {
    x,
    y: onRim ? rimHeight(x) - 0.3 : -3.4,
    z: onRim ? cliffFaceZ(x, rimHeight(x)) - 0.4 - r(2) * 2.5 : 2.4 + r(2) * 2,
    height,
    radius: height * 0.2,
    rotY: 0,
  }
})

/** Small stream slipping off the corner of a dark bluff at the right edge of the front window. */
export function Waterfall() {
  const parts = useMemo(
    () => ({
      cliff: {
        geometry: buildCliffGeometry(),
        material: createMountainMaterial({ depth: 0.2, treeline: -20, rockiness: 0.2, mist: [-7, -1.5] }),
      },
      fall: { geometry: buildFallGeometry(), material: createFallMaterial(0.17, 0.1) },
      mist: { geometry: new THREE.PlaneGeometry(5, 2.8), material: createMistMaterial(0.2, 0.45) },
    }),
    [],
  )

  useEffect(() => {
    return () => {
      for (const { geometry, material } of Object.values(parts)) {
        geometry.dispose()
        material.dispose()
      }
    }
  }, [parts])

  const { cliff, fall, mist } = parts
  return (
    <group name="valley-waterfall" position={OUTDOOR_POSITIONS.waterfall} rotation={[0, FALLS_YAW, 0]}>
      <mesh
        geometry={cliff.geometry}
        material={cliff.material}
        renderOrder={DRAW_ORDER.falls}
        raycast={() => undefined}
      />
      <TreeCards placements={BLUFF_PINES} depthRange={[0.14, 0.14]} renderOrder={DRAW_ORDER.falls} />
      <mesh geometry={fall.geometry} material={fall.material} renderOrder={-2} raycast={() => undefined} />
      <mesh
        geometry={mist.geometry}
        material={mist.material}
        position={[-0.4, -0.8, 2]}
        renderOrder={-1}
        raycast={() => undefined}
      />
    </group>
  )
}
