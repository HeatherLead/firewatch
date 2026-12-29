import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createStaticInstances } from '@/scene/outdoors/instancing'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { createCloudMaterial } from '@/shaders/cloudShader'

/** Beyond the last mountain range, inside the star field */
const RADIUS = 164
const DRIFT_RADIANS_PER_SECOND = 0.0016

interface CloudSpec {
  bearing: number
  elevation: number
  width: number
}

/** Streak bundles are this much flatter than they are wide */
const FLATNESS = 0.095

/** Long thin streaks: a low layer just above the ranges, then sparser and wider ones overhead. */
const CLOUDS: CloudSpec[] = [
  ...ring(24, [9.5, 15], [55, 95], 60),
  ...ring(22, [15.5, 23], [80, 130], 160),
  ...ring(10, [26, 36], [110, 150], 260),
]

function ring(count: number, elevation: [number, number], width: [number, number], seed: number): CloudSpec[] {
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => seededRandom(seed + i * 3 + n)
    return {
      bearing: ((i + r(0) * 0.7) / count) * 360,
      elevation: THREE.MathUtils.lerp(elevation[0], elevation[1], r(1)),
      width: THREE.MathUtils.lerp(width[0], width[1], r(2)),
    }
  })
}

/** Thin painted cloud streaks drifting slowly around the horizon in a single draw call. */
export function Clouds() {
  const groupRef = useRef<THREE.Group>(null)
  const material = useMemo(() => createCloudMaterial(), [])
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1)
    const seeds = Float32Array.from(CLOUDS, (_, i) => seededRandom(i + 400))
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    return geo
  }, [])

  useEffect(
    () => () => {
      material.dispose()
      geometry.dispose()
    },
    [material, geometry],
  )

  const mesh = useMemo(() => {
    const clouds = createStaticInstances(geometry, material, CLOUDS.length, (dummy, i) => {
      const cloud = CLOUDS[i]
      const bearing = THREE.MathUtils.degToRad(cloud.bearing)
      const elevation = THREE.MathUtils.degToRad(cloud.elevation)
      const ground = Math.cos(elevation) * RADIUS
      dummy.position.set(Math.sin(bearing) * ground, Math.sin(elevation) * RADIUS, -Math.cos(bearing) * ground)
      dummy.lookAt(0, 0, 0)
      dummy.scale.set(cloud.width, cloud.width * FLATNESS * (0.75 + seededRandom(i + 7) * 0.5), 1)
    })
    clouds.frustumCulled = false
    clouds.renderOrder = -8
    return clouds
  }, [geometry, material])

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y -= Math.min(delta, 0.1) * DRIFT_RADIANS_PER_SECOND
  })

  return (
    <group ref={groupRef} name="clouds">
      <primitive object={mesh} />
    </group>
  )
}
