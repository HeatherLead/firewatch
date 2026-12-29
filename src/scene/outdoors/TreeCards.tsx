import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createStaticInstances } from '@/scene/outdoors/instancing'
import type { PinePlacement } from '@/scene/outdoors/PineBatch'
import { createPineAtlas } from '@/shaders/treeArt'
import { createTreeCardMaterial } from '@/shaders/treeCardShader'

interface TreeCardsProps {
  placements: PinePlacement[]
  depthRange: [number, number]
  distRange?: [number, number]
  renderOrder: number
}

/** Drawn pine silhouettes (2 triangles each) facing the tower, in one draw call. */
export function TreeCards({ placements, depthRange, distRange = [0, 1], renderOrder }: TreeCardsProps) {
  const [depthNear, depthFar] = depthRange
  const [distNear, distFar] = distRange
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), [])
  const atlas = useMemo(() => createPineAtlas(), [])
  const material = useMemo(
    () => createTreeCardMaterial(atlas, [depthNear, depthFar], [distNear, distFar]),
    [atlas, depthNear, depthFar, distNear, distFar],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      atlas.dispose()
    },
    [geometry, atlas],
  )
  useEffect(() => () => material.dispose(), [material])

  const mesh = useMemo(
    () =>
      createStaticInstances(geometry, material, placements.length, (dummy, i) => {
        const p = placements[i]
        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.y = p.rotY
        // Atlas cells are twice as tall as wide
        dummy.scale.set(p.height * 0.5, p.height, 1)
      }),
    [geometry, material, placements],
  )

  return <primitive object={mesh} renderOrder={renderOrder} />
}
