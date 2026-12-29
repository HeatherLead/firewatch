import * as THREE from 'three'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void
const cache = new Map<string, THREE.CanvasTexture>()

function paper(key: string, w: number, h: number, draw: Draw): THREE.CanvasTexture {
  const existing = cache.get(key)
  if (existing) return existing
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  cache.set(key, tex)
  return tex
}

const random = (n: number) => {
  const x = Math.sin(n * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

/** Aged stock: base tone, fibers, darkened edges */
function stock(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(120, 84, 44, 0.07)' : 'rgba(255, 250, 232, 0.12)'
    ctx.fillRect(random(i) * w, random(i + 0.5) * h, 2 + random(i + 0.2) * 14, 1.5)
  }
  const edge = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56)
  edge.addColorStop(0, 'rgba(150, 96, 44, 0)')
  edge.addColorStop(1, 'rgba(150, 96, 44, 0.3)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, w, h)
}

function pine(ctx: CanvasRenderingContext2D, x: number, base: number, height: number) {
  ctx.fillRect(x - height * 0.03, base - height * 0.16, height * 0.06, height * 0.16)
  for (let i = 0; i < 4; i++) {
    const top = base - height + i * height * 0.19
    const half = height * (0.12 + i * 0.065)
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x + half, top + height * 0.29)
    ctx.lineTo(x - half, top + height * 0.29)
    ctx.fill()
  }
}

function shield(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath()
  ctx.moveTo(x - size * 0.42, y - size * 0.42)
  ctx.quadraticCurveTo(x, y - size * 0.58, x + size * 0.42, y - size * 0.42)
  ctx.quadraticCurveTo(x + size * 0.5, y + size * 0.2, x, y + size * 0.55)
  ctx.quadraticCurveTo(x - size * 0.5, y + size * 0.2, x - size * 0.42, y - size * 0.42)
  ctx.closePath()
}

/** Loose handwriting: word-length runs of small loops along a baseline */
function handwriting(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, seed: number) {
  ctx.beginPath()
  let px = x
  let i = 0
  while (px < x + width) {
    const word = Math.min(px + 18 + random(seed + i) * 46, x + width)
    ctx.moveTo(px, y)
    while (px < word) {
      const tall = random(seed + i * 1.7) > 0.72 ? 15 : 6
      ctx.quadraticCurveTo(px + 1, y - tall, px + 4, y - 1 + random(seed + i) * 2)
      px += 6
      i++
    }
    px = word + 9
    i++
  }
  ctx.stroke()
}

/** Lookout letterhead with a few handwritten lines, a folded crease and a coffee ring. */
export const getLetterTexture = () =>
  paper('letter', 512, 640, (ctx, w, h) => {
    stock(ctx, w, h, '#f7ebd2')
    ctx.fillStyle = '#2f5a4a'
    shield(ctx, 66, 66, 62)
    ctx.fill()
    ctx.fillStyle = '#f7ebd2'
    pine(ctx, 66, 86, 44)
    ctx.fillStyle = '#a8371f'
    ctx.font = 'bold 30px Georgia, serif'
    ctx.fillText('SHOSHONE LOOKOUT', 116, 62)
    ctx.fillStyle = '#6f482b'
    ctx.font = '17px Georgia, serif'
    ctx.fillText('Sector 4  ·  Field Dispatch', 117, 88)
    ctx.fillStyle = '#a8371f'
    ctx.fillRect(34, 116, w - 68, 3)
    ctx.fillRect(34, 122, w - 68, 1)

    ctx.strokeStyle = 'rgba(70, 104, 120, 0.32)'
    ctx.lineWidth = 1.5
    for (let y = 168; y < h - 40; y += 36) {
      ctx.beginPath()
      ctx.moveTo(34, y)
      ctx.lineTo(w - 34, y)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(34, 42, 74, 0.78)'
    ctx.lineWidth = 2
    handwriting(ctx, 40, 166, 150, 3)
    ;[404, 430, 380, 418].forEach((width, i) => handwriting(ctx, 40, 238 + i * 36, width, 20 + i * 9))

    // Two folds across the sheet
    for (const y of [h / 3, (h * 2) / 3]) {
      const fold = ctx.createLinearGradient(0, y - 9, 0, y + 9)
      fold.addColorStop(0, 'rgba(110, 72, 36, 0)')
      fold.addColorStop(0.48, 'rgba(110, 72, 36, 0.24)')
      fold.addColorStop(0.52, 'rgba(255, 250, 236, 0.6)')
      fold.addColorStop(1, 'rgba(255, 250, 236, 0)')
      ctx.fillStyle = fold
      ctx.fillRect(0, y - 9, w, 18)
    }
    ctx.strokeStyle = 'rgba(122, 70, 30, 0.26)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(w - 92, h - 92, 50, 0.4, 5.9)
    ctx.stroke()
  })

function airmailEdge(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const t = 15
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.rect(t, t, w - t * 2, h - t * 2)
  ctx.clip('evenodd')
  for (let i = -2; i < (w + h) / 24; i++) {
    ctx.fillStyle = i % 2 ? '#b93b26' : '#2f5f73'
    ctx.beginPath()
    const x = i * 48
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 24, 0)
    ctx.lineTo(x + 24 - h, h)
    ctx.lineTo(x - h, h)
    ctx.fill()
  }
  ctx.restore()
}

/** Front of the envelope: airmail border, address, stamp and postmark. */
export const getEnvelopeFrontTexture = () =>
  paper('envelope-front', 512, 280, (ctx, w, h) => {
    stock(ctx, w, h, '#f1e0c0')
    airmailEdge(ctx, w, h)
    ctx.strokeStyle = 'rgba(34, 42, 74, 0.8)'
    ctx.lineWidth = 2.4
    ;[150, 190, 120].forEach((width, i) => handwriting(ctx, 170, 142 + i * 34, width, 60 + i * 7))
    ctx.fillStyle = '#e06a35'
    ctx.fillRect(w - 104, 30, 68, 82)
    ctx.fillStyle = '#3a2533'
    pine(ctx, w - 70, 104, 62)
    ctx.strokeStyle = '#f7ebd2'
    ctx.lineWidth = 4
    ctx.setLineDash([5, 4])
    ctx.strokeRect(w - 104, 30, 68, 82)
    ctx.setLineDash([])
    ctx.strokeStyle = 'rgba(52, 40, 44, 0.55)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(w - 128, 78, 32, 0, Math.PI * 2)
    ctx.stroke()
  })

/** Back of the envelope: border and the two side seams. */
export const getEnvelopeBackTexture = () =>
  paper('envelope-back', 512, 280, (ctx, w, h) => {
    stock(ctx, w, h, '#f1e0c0')
    airmailEdge(ctx, w, h)
    ctx.strokeStyle = 'rgba(120, 84, 48, 0.55)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(12, h - 12)
    ctx.lineTo(w / 2, h * 0.5)
    ctx.lineTo(w - 12, h - 12)
    ctx.stroke()
  })

/** Plain flap paper */
export const getEnvelopePaperTexture = () => paper('envelope-paper', 256, 160, (ctx, w, h) => stock(ctx, w, h, '#ecd9b6'))

/** Round survey map under the fire finder ring, with a degree scale. */
export const getFireFinderMapTexture = () =>
  paper('fire-finder', 512, 512, (ctx, w) => {
    stock(ctx, w, w, '#e8e0b8')
    const c = w / 2
    ctx.strokeStyle = 'rgba(96, 116, 70, 0.6)'
    ctx.lineWidth = 2
    for (const [x, y, size, seed] of [[180, 190, 100, 1], [330, 300, 120, 4], [330, 140, 60, 8], [170, 360, 70, 12]]) {
      for (let r = size; r > 8; r -= 15) {
        ctx.beginPath()
        for (let a = 0; a <= 40; a++) {
          const t = (a / 40) * Math.PI * 2
          const d = r * (1 + 0.16 * Math.sin(t * 3 + seed) + 0.08 * Math.sin(t * 5 + seed * 2))
          ctx.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d * 0.8)
        }
        ctx.stroke()
      }
    }
    ctx.strokeStyle = '#5b93a0'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(40, 300)
    ctx.bezierCurveTo(170, 230, 250, 330, 270, 250)
    ctx.bezierCurveTo(290, 180, 420, 240, 480, 170)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(70, 50, 34, 0.9)'
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2
      const inner = i % 6 === 0 ? 216 : 230
      ctx.lineWidth = i % 6 === 0 ? 3.5 : 1.5
      ctx.beginPath()
      ctx.moveTo(c + Math.cos(t) * inner, c + Math.sin(t) * inner)
      ctx.lineTo(c + Math.cos(t) * 244, c + Math.sin(t) * 244)
      ctx.stroke()
    }
    ctx.fillStyle = '#c23a26'
    ctx.beginPath()
    ctx.arc(c, c, 8, 0, Math.PI * 2)
    ctx.fill()
  })

/** Yellow board with a pine badge on the fire finder stand. */
export const getPineBadgeTexture = () =>
  paper('pine-badge', 256, 320, (ctx, w, h) => {
    stock(ctx, w, h, '#eeb23f')
    ctx.fillStyle = '#33271f'
    shield(ctx, w / 2, h / 2 - 6, 200)
    ctx.fill()
    ctx.fillStyle = '#eeb23f'
    shield(ctx, w / 2, h / 2 - 6, 176)
    ctx.fill()
    ctx.fillStyle = '#33271f'
    pine(ctx, w / 2, h / 2 + 62, 138)
  })

/** Sunset ridge poster. */
export const getPosterTexture = () =>
  paper('poster', 384, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75)
    sky.addColorStop(0, '#c9402b')
    sky.addColorStop(1, '#f6b24e')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fbe3a6'
    ctx.beginPath()
    ctx.arc(w * 0.62, h * 0.36, 48, 0, Math.PI * 2)
    ctx.fill()
    ;[['#a8413a', 0.5, 58], ['#6f2f3b', 0.6, 44], ['#3c2130', 0.72, 26]].forEach(([color, y, size], i) => {
      ctx.fillStyle = color as string
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 12) {
        const ridge = Math.sin(x * 0.018 + i * 2.1) + Math.sin(x * 0.041 + i) * 0.5
        ctx.lineTo(x, h * (y as number) - ridge * (size as number))
      }
      ctx.lineTo(w, h)
      ctx.fill()
    })
    for (let i = 0; i < 9; i++) pine(ctx, 18 + i * 44, h * 0.84, 60 + random(i) * 66)
    ctx.fillRect(0, h * 0.82, w, h * 0.18)
    ctx.fillStyle = '#f7dfae'
    ctx.textAlign = 'center'
    ctx.font = 'bold 40px Georgia, serif'
    ctx.fillText('KEEP WATCH', w / 2, h * 0.93)
    ctx.strokeStyle = '#f7dfae'
    ctx.lineWidth = 12
    ctx.strokeRect(6, 6, w - 12, h - 12)
  })

/** Felt pennant; drawn on a triangle, so the text shrinks toward the tip. */
export const getPennantTexture = () =>
  paper('pennant', 512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#c8492b'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#f3d79a'
    ctx.fillRect(0, 0, 26, h)
    shield(ctx, 82, h / 2, 84)
    ctx.fill()
    ctx.fillStyle = '#c8492b'
    pine(ctx, 82, h / 2 + 28, 60)
    ctx.fillStyle = '#f3d79a'
    let x = 134
    for (const [i, letter] of [...'SHOSHONE'].entries()) {
      ctx.font = `bold ${72 - i * 5.5}px Georgia, serif`
      ctx.textBaseline = 'middle'
      ctx.fillText(letter, x, h / 2 + 2)
      x += ctx.measureText(letter).width + 1
    }
  })

export const getClockFaceTexture = () =>
  paper('clock-face', 256, 256, (ctx, w) => {
    const c = w / 2
    ctx.fillStyle = '#f5ead0'
    ctx.fillRect(0, 0, w, w)
    ctx.strokeStyle = '#2c2422'
    ctx.lineCap = 'round'
    const mark = (turn: number, from: number, to: number, width: number) => {
      const a = turn * Math.PI * 2 - Math.PI / 2
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(c + Math.cos(a) * from, c + Math.sin(a) * from)
      ctx.lineTo(c + Math.cos(a) * to, c + Math.sin(a) * to)
      ctx.stroke()
    }
    for (let i = 0; i < 12; i++) mark(i / 12, i % 3 ? 98 : 88, 108, i % 3 ? 5 : 9)
    mark(0.61, -14, 58, 10)
    mark(0.32, -14, 84, 7)
    ctx.strokeStyle = '#c23a26'
    mark(0.86, -20, 90, 3)
  })
