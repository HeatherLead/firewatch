import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { sampleValleyHeight } from '@/scene/outdoors/outdoorUtils'
import {
  buildCrossedPineGeometry,
  createFeatheredPineTexture,
  createFoliageShaderMaterial,
  updateFoliageUniforms,
} from '@/shaders/foliageShader'

interface BigTreesProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

interface HeroPineSpec {
  x: number
  z: number
  rotY: number
  width: number
  height: number
}

const HERO_PINES: HeroPineSpec[] = [
  { x: 14.5, z: -3.2, rotY: 0.3, width: 6.4, height: 12.2 },
  { x: 11.8, z: 10.6, rotY: 1.1, width: 5.8, height: 11.4 },
  { x: -9.8, z: 13.8, rotY: 0.6, width: 6.2, height: 11.8 },
]

/**
 * 3 close hero Ponderosa/Spire pines framing the right and back windows with feathery
 * backlit foliage cards so sky glow filters organically through close-up branches.
 */
export function BigTrees({ snapshotRef }: BigTreesProps) {
  const starGeo = useMemo(() => buildCrossedPineGeometry(), [])
  const heroTex = useMemo(() => createFeatheredPineTexture(409, 'ponderosa'), [])
  const heroMat = useMemo(() => createFoliageShaderMaterial(heroTex), [heroTex])
  const groupRef = useRef<THREE.Group>(null)

  useEffect(() => {
    return () => {
      starGeo.dispose()
      heroTex.dispose()
      heroMat.dispose()
    }
  }, [starGeo, heroTex, heroMat])

  useFrame(({ clock }) => {
    updateFoliageUniforms(heroMat, clock.elapsedTime, snapshotRef.current)
  })

  return (
    <group ref={groupRef} name="big-trees">
      {HERO_PINES.map((pine, idx) => {
        const groundY = sampleValleyHeight(pine.x, pine.z)
        return (
          <mesh
            key={idx}
            geometry={starGeo}
            material={heroMat}
            position={[pine.x, groundY - 0.35, pine.z]}
            rotation={[0, pine.rotY, 0]}
            scale={[pine.width, pine.height, pine.width]}
            raycast={() => undefined}
          />
        )
      })}
    </group>
  )
}
