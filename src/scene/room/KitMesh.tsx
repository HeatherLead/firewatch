import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { applySurfaceDetail } from '@/scene/materials/surfaceDetail'
import { join } from '@/scene/room/kit'

const SURFACES = {
  wood: { name: 'wood', roughness: 0.8, metalness: 0 },
  cloth: { name: 'carpet', roughness: 0.95, metalness: 0 },
  enamel: { name: 'enamel', roughness: 0.42, metalness: 0.05 },
  matte: { name: 'matte', roughness: 0.85, metalness: 0 },
  metal: { name: 'metal', roughness: 0.4, metalness: 0.55 },
}

interface KitMeshProps {
  /** Builds the shapes once; must be a stable reference */
  build: () => THREE.BufferGeometry[]
  surface: keyof typeof SURFACES
  castShadow?: boolean
}

/** Draws a group of `kit` shapes sharing one surface in a single call. */
export function KitMesh({ build, surface, castShadow = true }: KitMeshProps) {
  const geometry = useMemo(() => join(build()), [build])
  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ ...SURFACES[surface], vertexColors: true })
    applySurfaceDetail(mat)
    return mat
  }, [surface])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )
  return <mesh geometry={geometry} material={material} castShadow={castShadow} receiveShadow />
}
