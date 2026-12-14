import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'

interface SmallTreesProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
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
    const spanR = w * (0.13 + t * 0.28) * (0.85 + seeded(seed + i) * 0.3)
    const spanL = w * (0.13 + t * 0.28) * (0.85 + seeded(seed + i + 10) * 0.3)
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
  ctx.strokeStyle = '#ffffff'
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
  else drawSnag(ctx, cx, baseY, h, w, seeded(seed + 9) > 0.5 ? 1 : -1)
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
    ctx.fillStyle = '#ffffff'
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
      const cx = (i / count) * width + (seeded(i * 3 + 1) - 0.5) * 14
      const style = styles[Math.floor(seeded(i * 7 + 5) * styles.length)]
      const treeH = height * (0.32 + seeded(i * 3 + 2) * 0.52)
      const treeW = treeH * (style === 'alpine-fir' ? 0.28 : 0.36)
      const baseY = height * 0.91

      drawTreeByStyle(ctx, style, cx, baseY, treeH, treeW, i * 17)
      if (cx < treeW) drawTreeByStyle(ctx, style, cx + width, baseY, treeH, treeW, i * 17)
      if (cx > width - treeW) drawTreeByStyle(ctx, style, cx - width, baseY, treeH, treeW, i * 17)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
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
    ctx.fillStyle = '#ffffff'

    const spikes = 160
    const step = width / spikes
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let i = 0; i <= spikes; i++) {
      const x = i * step
      const ridgeWave = Math.sin((i / spikes) * Math.PI * 6) * 0.14
      const tipY = height * (0.36 + ridgeWave + seeded(i * 11 + 3) * 0.24)
      const notchY = tipY + height * (0.12 + seeded(i * 11 + 7) * 0.1)
      ctx.lineTo(x, tipY)
      ctx.lineTo(x + step * 0.5, notchY)
    }
    ctx.lineTo(width, height)
    ctx.closePath()
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(9, 1)
  tex.needsUpdate = true
  return tex
}

const BASE_PINE_COLOR = new THREE.Color('#1a3029')
const SCRATCH_NEAR_TINT = new THREE.Color()
const SCRATCH_FAR_TINT = new THREE.Color()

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
    if (nearMatRef.current) {
      SCRATCH_NEAR_TINT.copy(BASE_PINE_COLOR)
        .lerp(snap.hemiGround, 0.45)
        .lerp(snap.fogColor, 0.18)
      nearMatRef.current.color.copy(SCRATCH_NEAR_TINT)
    }
    if (farMatRef.current) {
      SCRATCH_FAR_TINT.copy(BASE_PINE_COLOR)
        .lerp(snap.hemiGround, 0.35)
        .lerp(snap.fogColor, 0.46)
      farMatRef.current.color.copy(SCRATCH_FAR_TINT)
    }
  })

  return (
    <group name="small-trees-silhouette">
      {/* Mid-distance varied conifer forest (R = 30m, tree tops reach Y ≈ +3.0m in window sightline) */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[30, 30, 7.2, 48, 1, true]} />
        <meshBasicMaterial
          ref={nearMatRef}
          map={midTex}
          color="#1f312c"
          alphaTest={0.45}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Far foothill fine zig-zag conifer ridge strictly in front of Layer 1 mountains (R = 45m) */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[45, 45, 6.2, 48, 1, true]} />
        <meshBasicMaterial
          ref={farMatRef}
          map={farZigZagTex}
          color="#383e46"
          alphaTest={0.45}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  )
}
