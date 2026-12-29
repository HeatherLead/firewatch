import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { button, useControls } from 'leva'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { BEAM_UNIFORMS } from '@/shaders/cabinLighting'
import { updateAtmosphere } from '@/shaders/atmosphere'
import { dayClockState, sampleDayNightState, setDayProgress } from '@/systems/dayNightClock'

const SHADOW_INTERVAL = 3

interface SceneLightingProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/**
 * Advances the centralized 240s day/night clock once per frame and syncs
 * background, fog, daylight at the windows (cabinLighting.ts), sun & its beams, and the lantern
 * directly through refs (zero React re-renders per frame).
 */
export function SceneLighting({ snapshotRef }: SceneLightingProps) {
  const bgRef = useRef<THREE.Color>(null)
  const fogRef = useRef<THREE.Fog>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)
  const sunRef = useRef<THREE.DirectionalLight>(null)
  const interiorRef = useRef<THREE.PointLight>(null)
  const frameRef = useRef(0)
  const setLevaRef = useRef<((values: { timeOfDay: number }) => void) | null>(null)

  const [, setLeva] = useControls(
    'Day / Night Cycle',
    () => ({
      paused: {
        value: dayClockState.paused,
        onChange: (v: boolean) => {
          dayClockState.paused = v
        },
      },
      timeOfDay: {
        value: dayClockState.progress,
        min: 0,
        max: 0.999,
        step: 0.005,
        onChange: (v: number) => {
          setDayProgress(v)
        },
      },
      cycleSeconds: {
        value: dayClockState.cycleSeconds,
        min: 20,
        max: 480,
        step: 10,
        onChange: (v: number) => {
          dayClockState.cycleSeconds = v
        },
      },
      Morning: button(() => {
        setDayProgress(0.0)
        setLevaRef.current?.({ timeOfDay: 0.0 })
      }),
      Afternoon: button(() => {
        setDayProgress(0.25)
        setLevaRef.current?.({ timeOfDay: 0.25 })
      }),
      Evening: button(() => {
        setDayProgress(0.5)
        setLevaRef.current?.({ timeOfDay: 0.5 })
      }),
      Night: button(() => {
        setDayProgress(0.75)
        setLevaRef.current?.({ timeOfDay: 0.75 })
      }),
    }),
    { collapsed: false },
  )

  useEffect(() => {
    setLevaRef.current = setLeva
  }, [setLeva])

  useFrame(({ clock, gl }, delta) => {
    // The sun crosses the sky in minutes, so redrawing its shadows every third frame is invisible
    gl.shadowMap.autoUpdate = false
    if (frameRef.current++ % SHADOW_INTERVAL === 0) gl.shadowMap.needsUpdate = true

    if (!dayClockState.paused) {
      const clampedDelta = Math.min(delta, 0.1)
      setDayProgress(dayClockState.progress + clampedDelta / dayClockState.cycleSeconds)
    }

    const snap = sampleDayNightState(dayClockState.progress, snapshotRef.current)
    updateAtmosphere(snap, clock.elapsedTime)

    if (bgRef.current) {
      bgRef.current.copy(snap.fogColor)
    }

    if (fogRef.current) {
      fogRef.current.color.copy(snap.fogColor)
      fogRef.current.near = snap.fogNear
      fogRef.current.far = snap.fogFar
    }

    if (hemiRef.current) {
      hemiRef.current.color.copy(snap.hemiSky)
      hemiRef.current.groundColor.copy(snap.hemiGround)
      hemiRef.current.intensity = snap.hemiIntensity
    }

    if (sunRef.current) {
      // Keep directional shadow source above horizon so shadows never invert upward
      const posY = Math.max(snap.activeLightDir.y, 0.14) * 18
      sunRef.current.position.set(
        snap.activeLightDir.x * 18,
        posY,
        snap.activeLightDir.z * 18,
      )
      sunRef.current.color.copy(snap.activeLightColor)
      sunRef.current.intensity = snap.activeLightIntensity
    }

    if (interiorRef.current) {
      // The table lantern carries the room once daylight fades
      const dusk = 1 - THREE.MathUtils.smoothstep(snap.sunIntensity, 0.2, 1.8)
      const flicker = 1 + Math.sin(clock.elapsedTime * 7.3) * 0.02 + Math.sin(clock.elapsedTime * 11.9) * 0.015
      interiorRef.current.intensity = THREE.MathUtils.lerp(0.3, 3.4, dusk) * flicker
    }

    BEAM_UNIFORMS.uBeamTime.value = clock.elapsedTime
    BEAM_UNIFORMS.uBeamDir.value.copy(snap.activeLightDir)
    BEAM_UNIFORMS.uBeamColor.value.copy(snap.activeLightColor).multiplyScalar(snap.activeLightIntensity)
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#df7d49']} />
      <fog ref={fogRef} attach="fog" args={['#df7d49', 15, 95]} />

      <hemisphereLight ref={hemiRef} args={['#ffc88c', '#4a263a', 1.05]} />

      <directionalLight
        ref={sunRef}
        position={[8, 6, -12]}
        intensity={2.0}
        color="#ff9d52"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={3.8}
        shadow-camera-bottom={-3.8}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />

      <pointLight
        ref={interiorRef}
        position={[0.24, 0.72, 0.17]}
        intensity={0.35}
        distance={7}
        decay={1.6}
        color="#ffba7c"
      />
    </>
  )
}
