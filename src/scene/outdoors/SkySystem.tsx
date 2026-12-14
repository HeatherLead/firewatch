import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { createSkyShaderMaterial } from '@/shaders/skyShader'

interface SkySystemProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

const SUN_CORE_COLOR = new THREE.Color('#fff5db')
const MOON_CORE_COLOR = new THREE.Color('#f0f4ff')

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Procedural sky dome, time-driven Sun & Moon whose apparent sizes vary naturally
 * with horizon elevation (larger near sunrise/sunset/moonrise, crisper high in sky),
 * and upper-hemisphere starfield.
 */
export function SkySystem({ snapshotRef }: SkySystemProps) {
  const skyMaterial = useMemo(() => createSkyShaderMaterial(), [])

  const sunGroupRef = useRef<THREE.Group>(null)
  const sunCoreMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const sunHaloMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const moonGroupRef = useRef<THREE.Group>(null)
  const moonCoreMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const moonHaloMatRef = useRef<THREE.MeshBasicMaterial>(null)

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
    const u = skyMaterial.uniforms
    u.uZenithColor.value.copy(snap.skyZenith)
    u.uMidColor.value.copy(snap.skyMid)
    u.uHorizonColor.value.copy(snap.skyHorizon)
    u.uSunColor.value.copy(snap.sunColor)
    u.uSunDir.value.copy(snap.sunDir)

    if (sunGroupRef.current && sunCoreMatRef.current && sunHaloMatRef.current) {
      sunGroupRef.current.position.copy(snap.sunDir).multiplyScalar(160)
      sunGroupRef.current.lookAt(0, 1.2, 0)
      // Apparent solar size grows larger near the horizon (sunrise/sunset) and tighter at noon
      const horizonProximity = 1 - THREE.MathUtils.clamp(snap.sunDir.y / 0.72, 0, 1)
      const sunScale = 0.78 + horizonProximity * 0.65
      sunGroupRef.current.scale.setScalar(sunScale)

      const sunAlpha = THREE.MathUtils.smoothstep(snap.sunDir.y, -0.04, 0.08)
      const intensityScale = THREE.MathUtils.clamp(snap.sunIntensity / 2.2, 0.35, 1)
      sunCoreMatRef.current.color.copy(snap.sunColor).lerp(SUN_CORE_COLOR, 0.55)
      sunCoreMatRef.current.opacity = sunAlpha * 0.96
      sunHaloMatRef.current.color.copy(snap.sunColor)
      sunHaloMatRef.current.opacity = sunAlpha * 0.3 * intensityScale
      sunGroupRef.current.visible = sunAlpha > 0.01
    }

    if (moonGroupRef.current && moonCoreMatRef.current && moonHaloMatRef.current) {
      moonGroupRef.current.position.copy(snap.moonDir).multiplyScalar(158)
      moonGroupRef.current.lookAt(0, 1.2, 0)
      // Moon also appears larger near horizon rise/set (supermoon horizon illusion)
      const moonHorizon = 1 - THREE.MathUtils.clamp(snap.moonDir.y / 0.58, 0, 1)
      moonGroupRef.current.scale.setScalar(0.85 + moonHorizon * 0.6)

      const moonAlpha = snap.moonOpacity
      moonCoreMatRef.current.color.copy(snap.moonColor).lerp(MOON_CORE_COLOR, 0.72)
      moonCoreMatRef.current.opacity = moonAlpha * 0.94
      moonHaloMatRef.current.color.copy(snap.moonColor)
      moonHaloMatRef.current.opacity = moonAlpha * 0.24
      moonGroupRef.current.visible = moonAlpha > 0.01
    }

    if (starsRef.current && starsMatRef.current) {
      starsRef.current.rotation.y += delta * 0.0035
      starsRef.current.visible = snap.starsOpacity > 0.01
      starsMatRef.current.opacity = snap.starsOpacity
    }
  })

  return (
    <group name="sky-system">
      <mesh material={skyMaterial} renderOrder={-10}>
        <sphereGeometry args={[190, 32, 20]} />
      </mesh>

      <group ref={sunGroupRef}>
        <mesh>
          <circleGeometry args={[5.8, 28]} />
          <meshBasicMaterial ref={sunCoreMatRef} color="#fff2cc" transparent fog={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, -0.5]}>
          <circleGeometry args={[14.5, 28]} />
          <meshBasicMaterial ref={sunHaloMatRef} color="#ffaa5c" transparent fog={false} depthWrite={false} />
        </mesh>
      </group>

      <group ref={moonGroupRef}>
        <mesh>
          <circleGeometry args={[4.2, 24]} />
          <meshBasicMaterial ref={moonCoreMatRef} color="#eef2ff" transparent fog={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, -0.5]}>
          <circleGeometry args={[9.2, 24]} />
          <meshBasicMaterial ref={moonHaloMatRef} color="#8da2f2" transparent fog={false} depthWrite={false} />
        </mesh>
      </group>

      <points ref={starsRef} geometry={starGeometry}>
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
