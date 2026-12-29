import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { fallsClearing } from '@/scene/outdoors/fallsCliff'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { buildRiverGeometry } from '@/scene/outdoors/river'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import type { PinePlacement } from '@/scene/outdoors/PineBatch'
import { NEAR_RIDGE, sampleRidgeSurface, WOODED_HILLS, type RidgeRange } from '@/scene/outdoors/ridges'
import { TreeCards } from '@/scene/outdoors/TreeCards'
import { buildTreelineGeometry } from '@/scene/outdoors/treelines'
import { splitRing, uprightVisible } from '@/scene/outdoors/visibility'
import { createRiverMaterial } from '@/shaders/riverShader'
import { createTreelineTexture } from '@/shaders/treeArt'
import { createTreelineMaterial } from '@/shaders/treeCardShader'

/** Individual pines scattered between the rows right of the river, so it grows wild and dense. */
function scatterJungle(range: RidgeRange, count: number, heights: [number, number], seed: number): PinePlacement[] {
  const p = new THREE.Vector3()
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => seededRandom(seed + i * 7 + n)
    sampleRidgeSurface(range, THREE.MathUtils.degToRad(-1 + r(0) * 45), 0.15 + r(1) * 0.85, p)
    const height = THREE.MathUtils.lerp(heights[0], heights[1], Math.pow(r(2), 1.7))
    return { x: p.x, y: p.y - 0.3, z: p.z, height, radius: height * 0.2, rotY: Math.atan2(-p.x, -p.z) }
  }).filter(
    (tree) =>
      fallsClearing(Math.atan2(tree.x, -tree.z), Math.hypot(tree.x, tree.z)) < 0.1 &&
      uprightVisible(tree.x, tree.y, tree.z, tree.height, tree.height * 0.25),
  )
}

const JUNGLE_NEAR = scatterJungle(NEAR_RIDGE, 260, [4, 9], 6100)
const JUNGLE_FAR = scatterJungle(WOODED_HILLS, 420, [2.8, 6.5], 8300)

/** Distant forest drawn as overlapping 2D treelines, with the river winding between them. */
export function SmallTrees() {
  const forest = useMemo(() => {
    const texture = createTreelineTexture()
    return {
      texture,
      material: createTreelineMaterial(texture),
      rows: [NEAR_RIDGE, WOODED_HILLS].map((range) => splitRing(buildTreelineGeometry(range))),
    }
  }, [])
  const river = useMemo(() => ({ geometry: buildRiverGeometry(), material: createRiverMaterial() }), [])

  useEffect(() => {
    return () => {
      forest.texture.dispose()
      forest.material.dispose()
      for (const sector of forest.rows.flat()) sector.dispose()
      river.geometry.dispose()
      river.material.dispose()
    }
  }, [forest, river])

  return (
    <group name="ridge-forests">
      {forest.rows.map((sectors, i) =>
        sectors.map((sector, j) => (
          <mesh
            key={`${i}-${j}`}
            geometry={sector}
            material={forest.material}
            renderOrder={DRAW_ORDER.ridges + i}
            raycast={() => undefined}
          />
        )),
      )}
      <TreeCards placements={JUNGLE_NEAR} depthRange={[0.1, 0.25]} distRange={[42, 60]} renderOrder={DRAW_ORDER.ridges} />
      <TreeCards placements={JUNGLE_FAR} depthRange={[0.28, 0.47]} distRange={[65, 84]} renderOrder={DRAW_ORDER.ridges} />
      <mesh
        geometry={river.geometry}
        material={river.material}
        renderOrder={DRAW_ORDER.ridges + 1}
        raycast={() => undefined}
      />
    </group>
  )
}
