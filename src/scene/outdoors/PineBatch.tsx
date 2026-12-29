import { useEffect, useMemo } from 'react'
import { createStaticInstances } from '@/scene/outdoors/instancing'
import { buildPineGeometry, createFoliageMaterial, type PineShape } from '@/shaders/foliageShader'

export interface PinePlacement {
  x: number
  y: number
  z: number
  height: number
  /** Radius of the lowest boughs */
  radius: number
  rotY: number
}

interface PineBatchProps {
  placements: PinePlacement[]
  shape: PineShape
  /** Position on the atmosphere depth ramp at the near & far ends of distRange */
  depthRange: [number, number]
  distRange?: [number, number]
  renderOrder: number
}

/** One draw call of wind-swayed conifers. `shape` and the ranges must be stable references. */
export function PineBatch({ placements, shape, depthRange, distRange = [0, 1], renderOrder }: PineBatchProps) {
  const geometry = useMemo(() => buildPineGeometry(shape), [shape])
  const [depthNear, depthFar] = depthRange
  const [distNear, distFar] = distRange
  const material = useMemo(
    () => createFoliageMaterial([depthNear, depthFar], [distNear, distFar]),
    [depthNear, depthFar, distNear, distFar],
  )

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  const mesh = useMemo(
    () =>
      createStaticInstances(geometry, material, placements.length, (dummy, i) => {
        const p = placements[i]
        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.y = p.rotY
        dummy.scale.set(p.radius, p.height, p.radius)
      }),
    [geometry, material, placements],
  )

  return <primitive object={mesh} renderOrder={renderOrder} />
}
