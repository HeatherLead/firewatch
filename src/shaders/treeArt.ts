import * as THREE from 'three'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'

export const TREE_VARIANTS = 4
/** Fraction of the treeline strip, from the bottom, that is solid undergrowth */
export const TREELINE_FILL = 0.3

/** Inks one conifer silhouette: thin trunk, drooping ragged boughs, uneven gaps. */
function drawPine(ctx: CanvasRenderingContext2D, cx: number, baseY: number, height: number, slender: number, seed: number) {
  const rand = (n: number) => seededRandom(seed * 3.7 + n)
  const topY = baseY - height
  const reach = height * slender

  ctx.beginPath()
  ctx.moveTo(cx - height * 0.014, baseY)
  ctx.lineTo(cx, topY)
  ctx.lineTo(cx + height * 0.014, baseY)
  ctx.fill()

  const tiers = 19
  for (let i = 0; i < tiers; i++) {
    const t = (i + 0.4) / tiers
    const y = topY + height * (0.03 + t * 0.86)
    for (const side of [-1, 1]) {
      const n = i * 7 + (side + 1) * 211
      if (t > 0.45 && rand(n) < 0.1) continue
      const length = reach * (0.1 + 0.9 * Math.pow(t, 0.8)) * (0.62 + rand(n + 1) * 0.5)
      const droop = height * (0.018 + t * 0.045) * (0.6 + rand(n + 2) * 0.8)
      const thick = height * (0.034 + t * 0.026)
      const start = y + (rand(n + 3) - 0.5) * height * 0.018

      ctx.beginPath()
      ctx.moveTo(cx, start - thick * 0.6)
      ctx.quadraticCurveTo(cx + side * length * 0.5, start, cx + side * length, start + droop)
      // Ragged needles hanging along the underside
      for (let k = 1; k <= 4; k++) {
        const back = 1 - k / 4.6
        ctx.lineTo(cx + side * length * (back + 0.07), start + droop * back + thick * (0.25 + rand(n + k + 4) * 0.2))
        ctx.lineTo(cx + side * length * back, start + droop * back + thick * (0.75 + rand(n + k + 9) * 0.55))
      }
      ctx.lineTo(cx, start + thick)
      ctx.fill()
    }
  }
}

function toAlphaTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  return tex
}

/** Atlas of TREE_VARIANTS single pines side by side, for individually placed tree cards. */
export function createPineAtlas(): THREE.CanvasTexture {
  const cell = 256
  const height = 512
  const canvas = document.createElement('canvas')
  canvas.width = cell * TREE_VARIANTS
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#fff'
    const slenderness = [0.2, 0.15, 0.23, 0.17]
    slenderness.forEach((s, i) => drawPine(ctx, cell * (i + 0.5), height, height * 0.97, s, 11 + i * 17))
  }
  return toAlphaTexture(canvas)
}

/** Horizontally tiling drawing of a dense forest edge: one strip stands in for ~90 trees. */
export function createTreelineTexture(): THREE.CanvasTexture {
  const width = 2048
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#fff'
    const floor = height * (1 - TREELINE_FILL)
    ctx.fillRect(0, floor, width, height - floor)
    const count = 92
    for (let i = 0; i < count; i++) {
      const x = ((i + seededRandom(i * 5 + 2) * 1.4) / count) * width
      // Slow swell groups the trees into stands with a few tall leaders
      const swell = 0.5 + 0.5 * Math.sin((x / width) * Math.PI * 6 + 1)
      const leader = seededRandom(i * 5 + 3) > 0.86 ? 0.25 : 0
      const h = floor * Math.min(0.24 + swell * 0.22 + seededRandom(i * 5 + 4) * 0.36 + leader, 0.97)
      for (const wrap of [-width, 0, width]) {
        if (x + wrap > -90 && x + wrap < width + 90) {
          drawPine(ctx, x + wrap, floor + 8, h, 0.17 + seededRandom(i * 5 + 5) * 0.08, 200 + i * 9)
        }
      }
    }
  }
  const tex = toAlphaTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  return tex
}
