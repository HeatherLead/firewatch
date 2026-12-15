import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'

interface SmallTreesProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

type TreeStyle = 'spruce' | 'alpine-fir' | 'cedar' | 'snag'

function drawSpruce(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  w: number,
) {
  const tiers = 5
  const topY = baseY - h
  ctx.beginPath()
  ctx.moveTo(cx, topY)
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers
    const y = THREE.MathUtils.lerp(topY, baseY - h * 0.12, t)
    ctx.lineTo(cx + w * (0.14 + t * 0.42), y)
    if (i < tiers) ctx.lineTo(cx + w * (0.06 + t * 0.18), y - h * 0.03)
  }
  ctx.lineTo(cx + w * 0.08, baseY)
  ctx.lineTo(cx - w * 0.08, baseY)
  for (let i = tiers; i >= 1; i--) {
    const t = i / tiers
    const y = THREE.MathUtils.lerp(topY, baseY - h * 0.12, t)
    if (i < tiers) ctx.lineTo(cx - w * (0.06 + t * 0.18), y - h * 0.03)
    ctx.lineTo(cx - w * (0.14 + t * 0.42), y)
  }
  ctx.closePath()
  ctx.fill()
}

function drawAlpineFir(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  w: number,
  seed: number,
) {
  // Central narrow spire
  ctx.beginPath()
  ctx.moveTo(cx, baseY - h)
  ctx.lineTo(cx + w * 0.14, baseY)
  ctx.lineTo(cx - w * 0.14, baseY)
  ctx.closePath()
  ctx.fill()

  const boughs = 7
  for (let i = 0; i < boughs; i++) {
    const t = i / (boughs - 1)
    const y = baseY - h * (0.9 - t * 0.68)
    const spanR = w * (0.13 + t * 0.28) * (0.85 + seededRandom(seed + i) * 0.3)
    const spanL = w * (0.13 + t * 0.28) * (0.85 + seededRandom(seed + i + 10) * 0.3)
    ctx.beginPath()
    ctx.moveTo(cx, y - h * 0.045)
    ctx.lineTo(cx + spanR, y + h * 0.045)
    ctx.lineTo(cx, y + h * 0.015)
    ctx.lineTo(cx - spanL, y + h * 0.045)
    ctx.closePath()
    ctx.fill()
  }
}

function drawCedar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  w: number,
) {
  const tiers = 4
  const topY = baseY - h
  ctx.beginPath()
  ctx.moveTo(cx, topY)
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers
    const y = THREE.MathUtils.lerp(topY, baseY - h * 0.15, t)
    ctx.lineTo(cx + w * (0.24 + t * 0.4), y)
    if (i < tiers) ctx.lineTo(cx + w * (0.16 + t * 0.22), y - h * 0.04)
  }
  ctx.lineTo(cx + w * 0.12, baseY)
  ctx.lineTo(cx - w * 0.12, baseY)
  for (let i = tiers; i >= 1; i--) {
    const t = i / tiers
    const y = THREE.MathUtils.lerp(topY, baseY - h * 0.15, t)
    if (i < tiers) ctx.lineTo(cx - w * (0.16 + t * 0.22), y - h * 0.04)
    ctx.lineTo(cx - w * (0.24 + t * 0.4), y)
  }
  ctx.closePath()
  ctx.fill()
}

function drawSnag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  w: number,
  flip: number,
) {
  ctx.lineWidth = Math.max(2, w * 0.12)
  ctx.lineCap = 'round'
  ctx.strokeStyle = ctx.fillStyle
  ctx.beginPath()
  ctx.moveTo(cx, baseY)
  ctx.lineTo(cx + flip * w * 0.08, baseY - h * 0.55)
  ctx.lineTo(cx - flip * w * 0.04, baseY - h)
  ctx.moveTo(cx + flip * w * 0.05, baseY - h * 0.52)
  ctx.lineTo(cx + flip * w * 0.3, baseY - h * 0.68)
  ctx.moveTo(cx, baseY - h * 0.72)
  ctx.lineTo(cx - flip * w * 0.24, baseY - h * 0.85)
  ctx.stroke()
}

function drawTreeByStyle(
  ctx: CanvasRenderingContext2D,
  style: TreeStyle,
  cx: number,
  baseY: number,
  h: number,
  w: number,
  seed: number,
) {
  if (style === 'spruce') drawSpruce(ctx, cx, baseY, h, w)
  else if (style === 'alpine-fir') drawAlpineFir(ctx, cx, baseY, h, w, seed)
  else if (style === 'cedar') drawCedar(ctx, cx, baseY, h, w)
  else drawSnag(ctx, cx, baseY, h, w, seededRandom(seed + 9) > 0.5 ? 1 : -1)
}

/** Aspect-matched 4:1 texture (1024x256) for crisp unstretched mid-distance pine silhouettes. */
function createMidTreelineTexture(): THREE.CanvasTexture {
  const width = 1024
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.clearRect(0, 0, width, height)
    const canopyGrad = ctx.createLinearGradient(0, height * 0.14, 0, height)
    canopyGrad.addColorStop(0, '#f4fff0')
    canopyGrad.addColorStop(0.55, '#badbbe')
    canopyGrad.addColorStop(1, '#689375')
    ctx.fillStyle = canopyGrad
    ctx.fillRect(0, height * 0.88, width, height * 0.12)

    const styles: TreeStyle[] = [
      'spruce',
      'alpine-fir',
      'alpine-fir',
      'cedar',
      'spruce',
      'cedar',
      'alpine-fir',
      'snag',
    ]
    const count = 68
    for (let i = 0; i < count; i++) {
      const cx = (i / count) * width + (seededRandom(i * 3 + 1) - 0.5) * 14
      const style = styles[Math.floor(seededRandom(i * 7 + 5) * styles.length)]
      const treeH = height * (0.32 + seededRandom(i * 3 + 2) * 0.52)
      const treeW = treeH * (style === 'alpine-fir' ? 0.28 : 0.36)
      const baseY = height * 0.91

      drawTreeByStyle(ctx, style, cx, baseY, treeH, treeW, i * 17)
      if (cx < treeW) drawTreeByStyle(ctx, style, cx + width, baseY, treeH, treeW, i * 17)
      if (cx > width - treeW) drawTreeByStyle(ctx, style, cx - width, baseY, treeH, treeW, i * 17)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(6, 1)
  tex.needsUpdate = true
  return tex
}

/** Fine jagged zig-zag conifer ridge silhouette for the far mountain foothill line. */
function createFarZigZagTexture(): THREE.CanvasTexture {
  const width = 1024
  const height = 192
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.clearRect(0, 0, width, height)
    const ridgeGrad = ctx.createLinearGradient(0, height * 0.2, 0, height)
    ridgeGrad.addColorStop(0, '#eefaf3')
    ridgeGrad.addColorStop(1, '#7ea696')
    ctx.fillStyle = ridgeGrad

    const spikes = 160
    const step = width / spikes
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let i = 0; i <= spikes; i++) {
      const x = i * step
      const ridgeWave = Math.sin((i / spikes) * Math.PI * 6) * 0.14
      const tipY = height * (0.36 + ridgeWave + seededRandom(i * 11 + 3) * 0.24)
      const notchY = tipY + height * (0.12 + seededRandom(i * 11 + 7) * 0.1)
      ctx.lineTo(x, tipY)
      ctx.lineTo(x + step * 0.5, notchY)
    }
    ctx.lineTo(width, height)
    ctx.closePath()
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(9, 1)
  tex.needsUpdate = true
  return tex
}

const NEAR_SILHOUETTE_PINE = new THREE.Color('#20332b')
const FAR_SILHOUETTE_TEAL = new THREE.Color('#2c4340')
const NIGHT_SKY_DARK = new THREE.Color('#0f1922')
const SCRATCH_NEAR_TINT = new THREE.Color()
const SCRATCH_FAR_TINT = new THREE.Color()
const SCRATCH_LEAF_TINT = new THREE.Color()
const INSTANCE_DUMMY = new THREE.Object3D()

interface TreePlacement {
  pos: [number, number, number]
  rotY: number
  scale: number
}

const TALL_A_PLACEMENTS: TreePlacement[] = [
  { pos: [-10.8, -5.2, -16.5], rotY: 0.4, scale: 6.4 },
  { pos: [-15.2, -5.4, -22.0], rotY: 2.1, scale: 6.8 },
  { pos: [17.8, -5.2, -14.0], rotY: 1.5, scale: 6.2 },
  { pos: [21.5, -5.5, -24.5], rotY: 3.8, scale: 6.6 },
  { pos: [-19.0, -5.5, 4.5], rotY: 0.9, scale: 6.0 },
  { pos: [19.5, -5.4, 8.5], rotY: 4.4, scale: 6.3 },
  { pos: [-11.5, -5.4, 19.0], rotY: 2.6, scale: 5.9 },
  { pos: [9.5, -5.3, -11.5], rotY: 5.1, scale: 5.6 },
]

const TALL_B_PLACEMENTS: TreePlacement[] = [
  { pos: [-13.5, -5.4, -18.5], rotY: 1.2, scale: 5.6 },
  { pos: [-21.0, -5.6, -12.0], rotY: 3.4, scale: 6.0 },
  { pos: [15.5, -5.4, -17.5], rotY: 0.7, scale: 5.5 },
  { pos: [23.0, -5.6, -4.5], rotY: 2.9, scale: 5.8 },
  { pos: [-20.5, -5.6, -2.5], rotY: 4.8, scale: 5.9 },
  { pos: [17.0, -5.5, 16.5], rotY: 1.9, scale: 5.4 },
  { pos: [-16.0, -5.5, 14.5], rotY: 5.5, scale: 5.7 },
  { pos: [-7.5, -5.6, -22.5], rotY: 2.2, scale: 5.4 },
]

const DEFAULT_A_PLACEMENTS: TreePlacement[] = [
  { pos: [-17.5, -5.6, -26.0], rotY: 0.8, scale: 5.8 },
  { pos: [-8.8, -5.5, -14.0], rotY: 2.4, scale: 5.4 },
  { pos: [20.0, -5.6, -19.5], rotY: 3.9, scale: 5.7 },
  { pos: [22.0, -5.7, 2.5], rotY: 1.1, scale: 5.5 },
  { pos: [-22.5, -5.8, -20.0], rotY: 4.6, scale: 6.1 },
  { pos: [7.8, -5.7, -20.5], rotY: 5.3, scale: 5.2 },
]

const Q_PINE_PLACEMENTS: TreePlacement[] = [
  { pos: [-12.5, -5.8, -24.5], rotY: 0.6, scale: 1.05 },
  { pos: [-23.0, -6.0, -8.5], rotY: 2.2, scale: 1.12 },
  { pos: [18.5, -5.8, -9.5], rotY: 3.5, scale: 1.02 },
  { pos: [24.0, -6.0, -16.0], rotY: 4.9, scale: 1.08 },
  { pos: [-14.0, -5.8, 12.0], rotY: 1.4, scale: 1.0 },
]

const LEAF_MAT_NAMES = new Set(['Leaves_Pine', 'leafsDark'])

interface InstancedTreeBatchProps {
  url: string
  placements: TreePlacement[]
  leafColor: string
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

function InstancedTreeBatch({
  url,
  placements,
  leafColor,
  snapshotRef,
}: InstancedTreeBatchProps) {
  const gltf = useGLTF(url)
  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([])
  const baseLeaf = useMemo(() => new THREE.Color(leafColor), [leafColor])

  const parts = useMemo(() => {
    gltf.scene.updateMatrixWorld(true)
    const extracted: Array<{
      geometry: THREE.BufferGeometry
      material: THREE.MeshLambertMaterial
      isLeaf: boolean
    }> = []

    gltf.scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.geometry) return
      const geometry = obj.geometry.clone()
      geometry.applyMatrix4(obj.matrixWorld)
      const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material
      const matName = srcMat?.name ?? ''
      const isLeaf = LEAF_MAT_NAMES.has(matName)
      const material = new THREE.MeshLambertMaterial({
        color: isLeaf ? leafColor : '#3a2218',
        flatShading: true,
      })
      extracted.push({ geometry, material, isLeaf })
    })

    return extracted
  }, [gltf.scene, leafColor])

  useEffect(() => {
    return () => {
      for (const p of parts) {
        p.geometry.dispose()
        p.material.dispose()
      }
    }
  }, [parts])

  useLayoutEffect(() => {
    for (let mIdx = 0; mIdx < parts.length; mIdx++) {
      const im = meshRefs.current[mIdx]
      if (!im) continue
      for (let i = 0; i < placements.length; i++) {
        const p = placements[i]
        INSTANCE_DUMMY.position.set(p.pos[0], p.pos[1], p.pos[2])
        INSTANCE_DUMMY.rotation.set(0, p.rotY, 0)
        INSTANCE_DUMMY.scale.setScalar(p.scale)
        INSTANCE_DUMMY.updateMatrix()
        im.setMatrixAt(i, INSTANCE_DUMMY.matrix)
      }
      im.instanceMatrix.needsUpdate = true
    }
  }, [parts, placements])

  useFrame(() => {
    const snap = snapshotRef.current
    const nightMix = THREE.MathUtils.clamp(snap.starsOpacity * 0.72, 0, 0.65)
    const sunWarmth = THREE.MathUtils.clamp(snap.sunIntensity / 2.35, 0, 1) * 0.16
    SCRATCH_LEAF_TINT.copy(baseLeaf)
      .lerp(NIGHT_SKY_DARK, nightMix)
      .lerp(snap.fogColor, 0.22)
      .lerp(snap.sunColor, sunWarmth)
    for (const part of parts) {
      if (part.isLeaf) part.material.color.copy(SCRATCH_LEAF_TINT)
    }
  })

  return (
    <>
      {parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el
          }}
          args={[part.geometry, part.material, placements.length]}
          frustumCulled={false}
          raycast={() => undefined}
        />
      ))}
    </>
  )
}

/**
 * Crisp 2-layer Firewatch treeline (~192 tris total, 2 draw calls) using aspect-matched
 * procedural silhouettes tinted by the centralized day/night atmosphere.
 */
export function SmallTrees({ snapshotRef }: SmallTreesProps) {
  const midTex = useMemo(() => createMidTreelineTexture(), [])
  const farZigZagTex = useMemo(() => createFarZigZagTexture(), [])
  const nearMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const farMatRef = useRef<THREE.MeshBasicMaterial>(null)

  useEffect(() => {
    return () => {
      midTex.dispose()
      farZigZagTex.dispose()
    }
  }, [midTex, farZigZagTex])

  useFrame(() => {
    const snap = snapshotRef.current
    const nightMix = THREE.MathUtils.clamp(snap.starsOpacity * 0.75, 0, 0.65)
    const sunWarmth = THREE.MathUtils.clamp(snap.sunIntensity / 2.35, 0, 1) * 0.12
    if (nearMatRef.current) {
      SCRATCH_NEAR_TINT.copy(NEAR_SILHOUETTE_PINE)
        .lerp(NIGHT_SKY_DARK, nightMix)
        .lerp(snap.fogColor, 0.36)
        .lerp(snap.sunColor, sunWarmth)
      nearMatRef.current.color.copy(SCRATCH_NEAR_TINT)
    }
    if (farMatRef.current) {
      SCRATCH_FAR_TINT.copy(FAR_SILHOUETTE_TEAL)
        .lerp(NIGHT_SKY_DARK, nightMix)
        .lerp(snap.fogColor, 0.54)
      farMatRef.current.color.copy(SCRATCH_FAR_TINT)
    }
  })

  return (
    <group name="small-trees-silhouette">
      <InstancedTreeBatch
        url="/models/nature/tree_pineTallA_detailed.glb"
        placements={TALL_A_PLACEMENTS}
        leafColor="#1d3227"
        snapshotRef={snapshotRef}
      />
      <InstancedTreeBatch
        url="/models/nature/tree_pineTallB_detailed.glb"
        placements={TALL_B_PLACEMENTS}
        leafColor="#22382b"
        snapshotRef={snapshotRef}
      />
      <InstancedTreeBatch
        url="/models/nature/tree_pineDefaultA.glb"
        placements={DEFAULT_A_PLACEMENTS}
        leafColor="#1a2c22"
        snapshotRef={snapshotRef}
      />
      <InstancedTreeBatch
        url="/models/nature/q_pine.glb"
        placements={Q_PINE_PLACEMENTS}
        leafColor="#20352a"
        snapshotRef={snapshotRef}
      />

      {/* Hazy distant forest carpet sitting low along mountain foothills (R = 46m) */}
      <mesh position={[0, -2.5, 0]}>
        <cylinderGeometry args={[46, 46, 4.6, 48, 1, true]} />
        <meshBasicMaterial
          ref={nearMatRef}
          map={midTex}
          color="#20332b"
          alphaTest={0.45}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Far mountain-skirt zig-zag conifer ridge between Layer 1 & Layer 2 mountains (R = 68m) */}
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[68, 68, 5.8, 48, 1, true]} />
        <meshBasicMaterial
          ref={farMatRef}
          map={farZigZagTex}
          color="#2c4340"
          alphaTest={0.45}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  )
}
