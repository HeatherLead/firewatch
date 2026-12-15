import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import {
  sampleStreamCenterX,
  sampleValleyHeight,
  seededRandom,
} from '@/scene/outdoors/outdoorUtils'
import {
  buildCrossedPineGeometry,
  createFeatheredPineTexture,
  createFoliageShaderMaterial,
  updateFoliageUniforms,
} from '@/shaders/foliageShader'

interface SmallTreesProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

interface PineInstanceSpec {
  x: number
  y: number
  z: number
  rotY: number
  width: number
  height: number
}

function generateForestPlacements(
  count: number,
  seedOffset: number,
  minR: number,
  maxR: number,
  minH: number,
  maxH: number,
): PineInstanceSpec[] {
  const result: PineInstanceSpec[] = []
  const wf = OUTDOOR_POSITIONS.waterfall
  const wfLenSq = wf[0] * wf[0] + wf[2] * wf[2]

  let attempt = 0
  while (result.length < count && attempt < count * 8) {
    attempt++
    const s = seedOffset + attempt * 17
    const angle = seededRandom(s + 1) * Math.PI * 2
    const r = THREE.MathUtils.lerp(minR, maxR, Math.pow(seededRandom(s + 2), 0.78))
    const x = Math.sin(angle) * r
    const z = Math.cos(angle) * r

    if (z < -10) {
      const streamX = sampleStreamCenterX(z)
      if (Math.abs(x - streamX) < 6.4) continue

      const proj = THREE.MathUtils.clamp((x * wf[0] + z * wf[2]) / wfLenSq, 0, 1.1)
      const distToWfRay = Math.hypot(x - wf[0] * proj, z - wf[2] * proj)
      if (distToWfRay < 5.2 && proj > 0.25) continue
    }

    if (Math.hypot(x - OUTDOOR_POSITIONS.wildfire[0], z - OUTDOOR_POSITIONS.wildfire[2]) < 7.5) {
      continue
    }

    const groundY = sampleValleyHeight(x, z)
    const height = THREE.MathUtils.lerp(minH, maxH, seededRandom(s + 3))
    const width = height * THREE.MathUtils.lerp(0.46, 0.62, seededRandom(s + 4))

    result.push({
      x,
      y: groundY - 0.35,
      z,
      rotY: seededRandom(s + 5) * Math.PI * 2,
      width,
      height,
    })
  }

  return result
}

const INSTANCE_DUMMY = new THREE.Object3D()

interface PineCardBatchProps {
  specs: PineInstanceSpec[]
  texture: THREE.CanvasTexture
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

function PineCardBatch({ specs, texture, snapshotRef }: PineCardBatchProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => buildCrossedPineGeometry(), [])
  const material = useMemo(() => createFoliageShaderMaterial(texture), [texture])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useLayoutEffect(() => {
    const im = meshRef.current
    if (!im) return
    for (let i = 0; i < specs.length; i++) {
      const p = specs[i]
      INSTANCE_DUMMY.position.set(p.x, p.y, p.z)
      INSTANCE_DUMMY.rotation.set(0, p.rotY, 0)
      INSTANCE_DUMMY.scale.set(p.width, p.height, p.width)
      INSTANCE_DUMMY.updateMatrix()
      im.setMatrixAt(i, INSTANCE_DUMMY.matrix)
    }
    im.instanceMatrix.needsUpdate = true
  }, [specs])

  useFrame(({ clock }) => {
    updateFoliageUniforms(material, clock.elapsedTime, snapshotRef.current)
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, specs.length]}
      frustumCulled={false}
      raycast={() => undefined}
    />
  )
}

/**
 * Feathered alpha-card Ponderosa & Alpine Spire groves (~102 trees across 2 draw calls,
 * ~612 tris total) grounded on the continuous valley heightfield and depth-graded via foliageShader.ts.
 */
export function SmallTrees({ snapshotRef }: SmallTreesProps) {
  const spireTex = useMemo(() => createFeatheredPineTexture(101, 'spire'), [])
  const ponderosaTex = useMemo(() => createFeatheredPineTexture(207, 'ponderosa'), [])

  const spireSpecs = useMemo(() => {
    const heroSentinels: PineInstanceSpec[] = [
      { x: -11.2, y: sampleValleyHeight(-11.2, -16.5) - 0.35, z: -16.5, rotY: 0.4, width: 5.8, height: 11.4 },
      { x: -15.4, y: sampleValleyHeight(-15.4, -21.0) - 0.35, z: -21.0, rotY: 1.5, width: 6.4, height: 12.6 },
      { x: 16.0, y: sampleValleyHeight(16.0, -14.5) - 0.35, z: -14.5, rotY: 2.2, width: 5.6, height: 11.0 },
      { x: -18.5, y: sampleValleyHeight(-18.5, 4.0) - 0.35, z: 4.0, rotY: 0.9, width: 6.0, height: 11.8 },
    ]
    return [...heroSentinels, ...generateForestPlacements(48, 300, 14, 46, 7.8, 12.5)]
  }, [])

  const ponderosaSpecs = useMemo(
    () => generateForestPlacements(50, 900, 15, 46, 7.2, 11.4),
    [],
  )

  useEffect(() => {
    return () => {
      spireTex.dispose()
      ponderosaTex.dispose()
    }
  }, [spireTex, ponderosaTex])

  return (
    <group name="feathered-pine-forest">
      <PineCardBatch specs={spireSpecs} texture={spireTex} snapshotRef={snapshotRef} />
      <PineCardBatch specs={ponderosaSpecs} texture={ponderosaTex} snapshotRef={snapshotRef} />
    </group>
  )
}
