import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { Clouds } from '@/scene/outdoors/Clouds'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { createSkyShaderMaterial } from '@/shaders/skyShader'

interface SkySystemProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/**
 * Sky dome (gradient, clouds, sun and moon all live in skyShader.ts) plus the starfield.
 */
export function SkySystem({ snapshotRef }: SkySystemProps) {
  const skyMaterial = useMemo(() => createSkyShaderMaterial(), [])

  const starsRef = useRef<THREE.Points>(null)
  const starsMatRef = useRef<THREE.PointsMaterial>(null)

  const starGeometry = useMemo(() => {
    const count = 480
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const c = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const theta = seededRandom(i * 3 + 1) * Math.PI * 2
      const phi = Math.acos(0.06 + seededRandom(i * 3 + 2) * 0.94)
      const r = 172

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      const tint = seededRandom(i * 3 + 3)
      c.setHSL(0.58 - tint * 0.45, 0.28, 0.82 + tint * 0.18)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    const snap = snapshotRef.current
    if (starsRef.current && starsMatRef.current) {
      starsRef.current.rotation.y += delta * 0.0035
      starsRef.current.visible = snap.starsOpacity > 0.01
      // Squared so stars stay hidden until the sunset has properly faded
      starsMatRef.current.opacity = snap.starsOpacity * snap.starsOpacity
    }
  })

  return (
    <group name="sky-system">
      <mesh material={skyMaterial} renderOrder={DRAW_ORDER.sky}>
        {/* Shaded per pixel by direction, so a coarse shell looks identical */}
        <icosahedronGeometry args={[205, 1]} />
      </mesh>

      <Clouds />

      <points ref={starsRef} geometry={starGeometry} renderOrder={-10}>
        <pointsMaterial
          ref={starsMatRef}
          size={0.72}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0}
          fog={false}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
