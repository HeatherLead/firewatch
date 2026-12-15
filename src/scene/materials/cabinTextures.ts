import * as THREE from 'three'

const cache = new Map<string, THREE.CanvasTexture>()

function makeTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const existing = cache.get(key)
  if (existing) return existing

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx, width, height)

  const tex = new THREE.CanvasTexture(canvas)
  if (options?.srgb !== false) {
    tex.colorSpace = THREE.SRGBColorSpace
  }
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1)
  }
  tex.anisotropy = 4
  tex.needsUpdate = true
  cache.set(key, tex)
  return tex
}

/** Deterministic pseudo-random helper so procedural textures never flicker across reloads. */
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function drawWoodPlanks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  plankCount: number,
  horizontal: boolean,
) {
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, w, h)

  const step = (horizontal ? h : w) / plankCount
  for (let i = 0; i < plankCount; i++) {
    const toneShift = (hash(i + 1) - 0.5) * 18
    ctx.fillStyle = `rgba(${toneShift > 0 ? 255 : 20}, ${toneShift > 0 ? 195 : 10}, ${
      toneShift > 0 ? 140 : 6
    }, ${Math.abs(toneShift) / 140})`
    if (horizontal) {
      ctx.fillRect(0, i * step, w, step)
    } else {
      ctx.fillRect(i * step, 0, step, h)
    }

    // Fine wood grain fibers
    for (let g = 0; g < 16; g++) {
      const seed = i * 31 + g
      ctx.strokeStyle =
        g % 2 === 0 ? 'rgba(35, 16, 8, 0.14)' : 'rgba(225, 165, 110, 0.08)'
      ctx.lineWidth = 1 + hash(seed) * 1.5
      ctx.beginPath()
      if (horizontal) {
        const y0 = i * step + hash(seed + 2) * step
        ctx.moveTo(0, y0)
        ctx.bezierCurveTo(
          w * 0.33,
          y0 + (hash(seed + 3) - 0.5) * 6,
          w * 0.66,
          y0 + (hash(seed + 4) - 0.5) * 6,
          w,
          y0,
        )
      } else {
        const x0 = i * step + hash(seed + 2) * step
        ctx.moveTo(x0, 0)
        ctx.bezierCurveTo(
          x0 + (hash(seed + 3) - 0.5) * 6,
          h * 0.33,
          x0 + (hash(seed + 4) - 0.5) * 6,
          h * 0.66,
          x0,
          h,
        )
      }
      ctx.stroke()
    }

    // Plank seam line
    ctx.fillStyle = 'rgba(34, 17, 10, 0.45)'
    if (horizontal) {
      ctx.fillRect(0, i * step, w, 2)
    } else {
      ctx.fillRect(i * step, 0, 2, h)
    }
  }
}

export function getFloorPlankTexture(): THREE.CanvasTexture {
  return makeTexture(
    'floor-planks',
    512,
    512,
    (ctx, w, h) => drawWoodPlanks(ctx, w, h, '#643a27', 8, false),
    { repeatX: 2, repeatY: 2 },
  )
}

export function getWallWoodTexture(): THREE.CanvasTexture {
  return makeTexture(
    'wall-wood',
    512,
    512,
    (ctx, w, h) => drawWoodPlanks(ctx, w, h, '#8c5339', 10, true),
    { repeatX: 2, repeatY: 1 },
  )
}

export function getBlueWallWoodTexture(): THREE.CanvasTexture {
  return makeTexture(
    'wall-blue-wood',
    512,
    512,
    (ctx, w, h) => {
      drawWoodPlanks(ctx, w, h, '#48687d', 10, true)
      ctx.fillStyle = 'rgba(28, 48, 64, 0.14)'
      ctx.fillRect(0, 0, w, h)
    },
    { repeatX: 2, repeatY: 1 },
  )
}

export function getDispatchPaperTexture(): THREE.CanvasTexture {
  return makeTexture('dispatch-paper', 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f5e7cc'
    ctx.fillRect(0, 0, w, h)

    // Subtle paper grain border
    ctx.strokeStyle = 'rgba(130, 90, 52, 0.25)'
    ctx.lineWidth = 3
    ctx.strokeRect(10, 10, w - 20, h - 20)

    // Header bar
    ctx.fillStyle = '#8b3724'
    ctx.font = 'bold 13px Georgia, serif'
    ctx.fillText('SHOSHONE LOOKOUT', 22, 34)
    ctx.fillStyle = '#6f482b'
    ctx.font = '10px Georgia, serif'
    ctx.fillText('SECTOR 4 · FIELD DISPATCH', 22, 49)

    ctx.strokeStyle = 'rgba(145, 70, 42, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(20, 58)
    ctx.lineTo(w - 20, 58)
    ctx.stroke()

    // Ruled writing lines
    ctx.strokeStyle = 'rgba(125, 102, 74, 0.3)'
    ctx.lineWidth = 1
    for (let y = 84; y <= h - 34; y += 22) {
      ctx.beginPath()
      ctx.moveTo(22, y)
      ctx.lineTo(w - 22, y)
      ctx.stroke()
    }
  })
}

export function getEnvelopeTexture(): THREE.CanvasTexture {
  return makeTexture('envelope-paper', 256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ebd9b9'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(120, 86, 52, 0.35)'
    ctx.lineWidth = 2
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.beginPath()
    ctx.moveTo(4, 4)
    ctx.lineTo(w / 2, h * 0.56)
    ctx.lineTo(w - 4, 4)
    ctx.stroke()
  })
}

export function getDeskWoodTexture(): THREE.CanvasTexture {
  return makeTexture('desk-wood', 512, 256, (ctx, w, h) =>
    drawWoodPlanks(ctx, w, h, '#78462c', 4, true),
  )
}

export function getWovenRugTexture(): THREE.CanvasTexture {
  return makeTexture('woven-rug', 512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#7d3b27'
    ctx.fillRect(0, 0, w, h)

    // Outer border bands
    ctx.fillStyle = '#d48d46'
    ctx.fillRect(18, 18, w - 36, 16)
    ctx.fillRect(18, h - 34, w - 36, 16)
    ctx.fillStyle = '#e7d2af'
    ctx.fillRect(18, 42, w - 36, 8)
    ctx.fillRect(18, h - 50, w - 36, 8)

    // Side pine bands
    ctx.fillStyle = '#2d473b'
    ctx.fillRect(18, 58, 22, h - 116)
    ctx.fillRect(w - 40, 58, 22, h - 116)

    // Center geometric Firewatch diamond motif
    ctx.strokeStyle = '#e8d4b0'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(w / 2, 74)
    ctx.lineTo(w - 92, h / 2)
    ctx.lineTo(w / 2, h - 74)
    ctx.lineTo(92, h / 2)
    ctx.closePath()
    ctx.stroke()

    ctx.fillStyle = '#c95c2d'
    ctx.beginPath()
    ctx.moveTo(w / 2, 118)
    ctx.lineTo(w - 156, h / 2)
    ctx.lineTo(w / 2, h - 118)
    ctx.lineTo(156, h / 2)
    ctx.closePath()
    ctx.fill()

    // Subtle woven textile cross-hatch
    ctx.fillStyle = 'rgba(20, 10, 6, 0.08)'
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2)
    }
  })
}

export function getCorkTexture(): THREE.CanvasTexture {
  return makeTexture('cork-surface', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b98350'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 650; i++) {
      const x = hash(i * 3) * w
      const y = hash(i * 3 + 1) * h
      const r = 1 + hash(i * 3 + 2) * 2.5
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 54, 24, 0.22)' : 'rgba(235, 194, 138, 0.2)'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}

export function getTopoMapTexture(): THREE.CanvasTexture {
  return makeTexture('topo-map', 512, 360, (ctx, w, h) => {
    ctx.fillStyle = '#ead8b6'
    ctx.fillRect(0, 0, w, h)

    // Ranger grid lines
    ctx.strokeStyle = 'rgba(130, 102, 68, 0.2)'
    ctx.lineWidth = 1
    for (let x = 64; x < w; x += 64) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 60; y < h; y += 60) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    // Topographic contour lines
    ctx.strokeStyle = 'rgba(116, 138, 98, 0.65)'
    ctx.lineWidth = 2
    for (let ring = 0; ring < 4; ring++) {
      ctx.beginPath()
      ctx.ellipse(370, 96, 35 + ring * 26, 22 + ring * 16, -0.2, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath()
      ctx.ellipse(155, 235, 36 + ring * 28, 24 + ring * 18, 0.3, 0, Math.PI * 2)
      ctx.stroke()
    }

    // River / creek line
    ctx.strokeStyle = 'rgba(98, 142, 138, 0.65)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(28, 102)
    ctx.quadraticCurveTo(155, 142, 260, 108)
    ctx.quadraticCurveTo(340, 82, 412, 34)
    ctx.stroke()

    // Sector header stamp
    ctx.fillStyle = '#6f3a22'
    ctx.font = 'bold 16px Georgia, serif'
    ctx.fillText('SHOSHONE LOOKOUT SECTOR', 22, 34)
  })
}

export function getContactShadowTexture(): THREE.CanvasTexture {
  return makeTexture(
    'contact-shadow',
    128,
    128,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2)
      grad.addColorStop(0, 'rgba(16, 8, 5, 0.55)')
      grad.addColorStop(0.55, 'rgba(16, 8, 5, 0.22)')
      grad.addColorStop(1, 'rgba(16, 8, 5, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
    },
    { srgb: false },
  )
}
