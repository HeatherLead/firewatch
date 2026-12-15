import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'
import {
  createMountainShaderMaterial,
  updateMountainShaderUniforms,
} from '@/shaders/mountainShader'

interface WaterfallProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

interface MountainRockProps {
  url: string
  material: THREE.ShaderMaterial
  position: [number, number, number]
  rotation?: [number, number, number]
  scale: number | [number, number, number]
}

function MountainMatchedRock({
  url,
  material,
  position,
  rotation = [0, 0, 0],
  scale,
}: MountainRockProps) {
  const gltf = useGLTF(url)

  const cloned = useMemo(() => {
    const copy = gltf.scene.clone(true)
    copy.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material
        child.raycast = () => undefined
      }
    })
    return copy
  }, [gltf.scene, material])

  return <primitive object={cloned} position={position} rotation={rotation} scale={scale} />
}

function createWaterfallSheetAlphaTexture(): THREE.CanvasTexture {
  const width = 128
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Soft feathered cascade boundaries so water blends naturally out of the rock cleft
    const gradX = ctx.createLinearGradient(0, 0, width, 0)
    gradX.addColorStop(0, 'rgba(0,0,0,0)')
    gradX.addColorStop(0.18, 'rgba(255,255,255,0.85)')
    gradX.addColorStop(0.5, 'rgba(255,255,255,1)')
    gradX.addColorStop(0.82, 'rgba(255,255,255,0.85)')
    gradX.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradX
    ctx.fillRect(0, 0, width, height)

    ctx.globalCompositeOperation = 'destination-in'
    const gradY = ctx.createLinearGradient(0, 0, 0, height)
    gradY.addColorStop(0, 'rgba(0,0,0,0.25)')
    gradY.addColorStop(0.12, 'rgba(255,255,255,1)')
    gradY.addColorStop(0.85, 'rgba(255,255,255,0.95)')
    gradY.addColorStop(1, 'rgba(0,0,0,0.35)')
    ctx.fillStyle = gradY
    ctx.fillRect(0, 0, width, height)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

const WATER_STREAKS = [
  { x: -0.36, phase: 0.0, speed: 0.72, w: 0.22 },
  { x: 0.04, phase: 0.33, speed: 0.85, w: 0.32 },
  { x: 0.38, phase: 0.66, speed: 0.76, w: 0.2 },
  { x: -0.14, phase: 0.5, speed: 0.9, w: 0.18 },
]

const MIST_PUFFS = [
  { x: -0.75, z: 0.4, phase: 0.0, scale: 0.9 },
  { x: 0.0, z: 0.65, phase: 0.35, scale: 1.15 },
  { x: 0.75, z: 0.35, phase: 0.7, scale: 0.95 },
]

const BASE_WATER_TINT = new THREE.Color('#7ca8ba')
const BASE_POOL_TINT = new THREE.Color('#86b0c0')
const BASE_STREAK_TINT = new THREE.Color('#e6f3f8')

/**
 * Waterfall embedded directly into the front-right Layer 1 mountain slope at [19.4, -3.0, -47.0].
 * Uses mountainShader on its flanking canyon cliffs so stone shoulders share exact shadow,
 * horizon mist, and depth haze with the surrounding peak, feeding down into the valley stream.
 */
export function Waterfall({ snapshotRef }: WaterfallProps) {
  const streaksRef = useRef<THREE.Group>(null)
  const mistRef = useRef<THREE.Group>(null)
  const waterMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const poolMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const mistMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([])
  const streakMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([])

  const cliffMat = useMemo(() => createMountainShaderMaterial(0.02, 0.75), [])
  const sheetAlphaTex = useMemo(() => createWaterfallSheetAlphaTexture(), [])

  useEffect(() => {
    return () => {
      cliffMat.dispose()
      sheetAlphaTex.dispose()
    }
  }, [cliffMat, sheetAlphaTex])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const snap = snapshotRef.current
    updateMountainShaderUniforms(cliffMat, 0.08, snap)

    // Softly reflect sky horizon warmth into waterfall & spray so it sits naturally in the canyon
    if (waterMatRef.current) {
      waterMatRef.current.color.copy(BASE_WATER_TINT).lerp(snap.skyHorizon, 0.38).lerp(snap.fogColor, 0.2)
    }
    if (poolMatRef.current) {
      poolMatRef.current.color.copy(BASE_POOL_TINT).lerp(snap.skyHorizon, 0.42).lerp(snap.fogColor, 0.25)
    }
    for (const mat of streakMatRefs.current) {
      if (mat) mat.color.copy(BASE_STREAK_TINT).lerp(snap.skyHorizon, 0.28)
    }
    for (const mat of mistMatRefs.current) {
      if (mat) mat.color.copy(snap.skyHorizon).lerp(BASE_STREAK_TINT, 0.55)
    }

    if (streaksRef.current) {
      for (let i = 0; i < WATER_STREAKS.length; i++) {
        const mesh = streaksRef.current.children[i]
        const spec = WATER_STREAKS[i]
        if (!mesh || !spec) continue
        const fall = (t * spec.speed + spec.phase) % 1
        mesh.position.y = THREE.MathUtils.lerp(3.2, -4.4, fall)
        mesh.scale.y = 0.7 + Math.sin(fall * Math.PI) * 0.65
      }
    }

    if (mistRef.current) {
      for (let i = 0; i < MIST_PUFFS.length; i++) {
        const puff = mistRef.current.children[i]
        const spec = MIST_PUFFS[i]
        if (!puff || !spec) continue
        const life = (t * 0.4 + spec.phase) % 1
        puff.position.y = -4.5 + life * 1.45
        puff.scale.setScalar(spec.scale * (0.75 + Math.sin(life * Math.PI) * 0.5))
      }
    }
  })

  return (
    <group name="valley-waterfall" position={OUTDOOR_POSITIONS.waterfall} rotation={[0, -0.39, 0]}>
      {/* Recessed mountain cleft backing angled back into the Layer 1 slope */}
      <MountainMatchedRock
        url="/models/nature/cliff_waterfallTop_rock.glb"
        material={cliffMat}
        position={[0, -4.4, -1.6]}
        rotation={[-0.22, 0, 0]}
        scale={[5.2, 8.2, 3.6]}
      />
      {/* Left & right canyon rock shoulders seamlessly blended into mountain slope */}
      <MountainMatchedRock
        url="/models/nature/rock_tallA.glb"
        material={cliffMat}
        position={[-2.9, -4.9, -0.8]}
        rotation={[0.06, 0.35, 0.14]}
        scale={[3.8, 7.6, 3.4]}
      />
      <MountainMatchedRock
        url="/models/nature/rock_tallA.glb"
        material={cliffMat}
        position={[2.9, -4.9, -0.8]}
        rotation={[0.04, -0.42, -0.12]}
        scale={[3.8, 7.2, 3.4]}
      />
      <MountainMatchedRock
        url="/models/nature/q_rock_cluster.glb"
        material={cliffMat}
        position={[-1.9, -4.85, 1.4]}
        rotation={[0, 0.7, 0]}
        scale={9.0}
      />
      <MountainMatchedRock
        url="/models/nature/q_rock_cluster.glb"
        material={cliffMat}
        position={[2.1, -4.85, 1.5]}
        rotation={[0, 2.0, 0]}
        scale={8.5}
      />

      {/* Angled cascading water column emerging out of the mountain cleft down to the stream basin */}
      <mesh position={[0, -0.6, 0.65]} rotation={[-0.22, 0, 0]}>
        <planeGeometry args={[1.65, 8.6]} />
        <meshBasicMaterial
          ref={waterMatRef}
          color="#8ab3c2"
          alphaMap={sheetAlphaTex}
          transparent
          opacity={0.78}
        />
      </mesh>

      <group ref={streaksRef} position={[0, 0, 0.74]} rotation={[-0.22, 0, 0]}>
        {WATER_STREAKS.map((s, idx) => (
          <mesh key={idx} position={[s.x, 0, 0]}>
            <planeGeometry args={[s.w, 1.65]} />
            <meshBasicMaterial
              ref={(el) => {
                streakMatRefs.current[idx] = el
              }}
              color="#eaf5fa"
              transparent
              opacity={0.68}
            />
          </mesh>
        ))}
      </group>

      {/* Gorge plunge pool seamlessly joining riverGeo at Y ≈ -7.85 */}
      <mesh position={[0, -4.82, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 16]} />
        <meshBasicMaterial ref={poolMatRef} color="#92bccb" transparent opacity={0.58} />
      </mesh>

      <group ref={mistRef} position={[0, 0, 1.8]}>
        {MIST_PUFFS.map((p, idx) => (
          <mesh key={idx} position={[p.x, -4.3, p.z]}>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshBasicMaterial
              ref={(el) => {
                mistMatRefs.current[idx] = el
              }}
              color="#eddcc9"
              transparent
              opacity={0.34}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}
