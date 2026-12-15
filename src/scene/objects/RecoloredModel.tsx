import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const NO_RAYCAST = () => null

interface RecoloredModelProps {
  url: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  /** Optional map of material name -> hex color override for unified Firewatch palette cohesion. */
  materialColors?: Record<string, string>
  /** Optional map of material name -> opacity (enables transparency + depthWrite: false). */
  materialOpacity?: Record<string, number>
  roughness?: number
  metalness?: number
  flatShading?: boolean
  castShadow?: boolean
  receiveShadow?: boolean
  noRaycast?: boolean
  onReady?: (root: THREE.Group) => void
}

/**
 * Loads a GLTF/GLB asset, clones its scene graph and materials per instance,
 * and applies unified Firewatch color/roughness overrides.
 */
export function RecoloredModel({
  url,
  position,
  rotation,
  scale = 1,
  materialColors,
  materialOpacity,
  roughness = 0.84,
  metalness = 0.06,
  flatShading = false,
  castShadow = false,
  receiveShadow = false,
  noRaycast = false,
  onReady,
}: RecoloredModelProps) {
  const { scene } = useGLTF(url)

  const cloned = useMemo(() => {
    const root = scene.clone(true)
    const needsMatRemap = Boolean(materialColors || materialOpacity || flatShading)

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      obj.castShadow = castShadow
      obj.receiveShadow = receiveShadow
      if (noRaycast) {
        obj.raycast = NO_RAYCAST
      }
      if (!needsMatRemap) return

      const remap = (mat: THREE.Material) => {
        const next = mat.clone()
        if (
          next instanceof THREE.MeshStandardMaterial ||
          next instanceof THREE.MeshLambertMaterial ||
          next instanceof THREE.MeshPhongMaterial
        ) {
          const override = materialColors?.[mat.name]
          if (override) {
            next.color.set(override)
          }
          const opacityOverride = materialOpacity?.[mat.name]
          if (opacityOverride !== undefined) {
            next.transparent = opacityOverride < 1
            next.opacity = opacityOverride
            next.depthWrite = opacityOverride >= 1
          }
          if (next instanceof THREE.MeshStandardMaterial) {
            next.roughness = roughness
            next.metalness = metalness
          }
          next.flatShading = flatShading
          next.needsUpdate = true
        }
        return next
      }

      obj.material = Array.isArray(obj.material)
        ? obj.material.map(remap)
        : remap(obj.material)
    })
    return root
  }, [scene, materialColors, materialOpacity, roughness, metalness, flatShading, castShadow, receiveShadow, noRaycast])

  useEffect(() => {
    onReady?.(cloned)
  }, [cloned, onReady])

  return <primitive object={cloned} position={position} rotation={rotation} scale={scale} />
}
