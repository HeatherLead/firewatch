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

export function getPinboardPhotoTexture(): THREE.CanvasTexture {
  return makeTexture('pinboard-photo', 240, 280, (ctx, w, h) => {
    ctx.fillStyle = '#f6ecd9'
    ctx.fillRect(0, 0, w, h)

    // Twilight Firewatch sky frame inside Polaroid
    const grad = ctx.createLinearGradient(16, 16, 16, h - 66)
    grad.addColorStop(0, '#382552')
    grad.addColorStop(0.55, '#b54a42')
    grad.addColorStop(1, '#f2994a')
    ctx.fillStyle = grad
    ctx.fillRect(16, 16, w - 32, h - 82)

    // Distant ridge silhouette & lookout silhouette
    ctx.fillStyle = '#2b192d'
    ctx.beginPath()
    ctx.moveTo(16, h - 66)
    ctx.lineTo(75, 130)
    ctx.lineTo(135, 155)
    ctx.lineTo(190, 118)
    ctx.lineTo(w - 16, 145)
    ctx.lineTo(w - 16, h - 66)
    ctx.closePath()
    ctx.fill()

    // Initials badge
    ctx.fillStyle = '#fde68a'
    ctx.font = 'bold 34px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('AB', w / 2, 102)

    // Handwritten Polaroid caption
    ctx.fillStyle = '#2d1b12'
    ctx.font = 'bold 17px Georgia, serif'
    ctx.fillText('TWO FORKS · DEV', w / 2, h - 32)
  })
}

export function getStickyNoteTexture(
  key: string,
  bgHex: string,
  title: string,
  line1: string,
  line2: string,
): THREE.CanvasTexture {
  return makeTexture(`sticky-${key}`, 220, 180, (ctx, w, h) => {
    ctx.fillStyle = bgHex
    ctx.fillRect(0, 0, w, h)

    // Slight top tape/shadow strip
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)'
    ctx.fillRect(0, 0, w, 24)

    ctx.fillStyle = '#5c2618'
    ctx.font = 'bold 18px Georgia, serif'
    ctx.fillText(title, 16, 48)

    ctx.strokeStyle = 'rgba(90, 50, 30, 0.25)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(16, 60)
    ctx.lineTo(w - 16, 60)
    ctx.stroke()

    ctx.fillStyle = '#2d1c13'
    ctx.font = '15px sans-serif'
    ctx.fillText(line1, 16, 94)
    ctx.fillText(line2, 16, 124)
  })
}

export function getTopoMapTexture(): THREE.CanvasTexture {
  return makeTexture('topo-map', 512, 360, (ctx, w, h) => {
    ctx.fillStyle = '#ead8b6'
    ctx.fillRect(0, 0, w, h)

    // Ranger grid lines
    ctx.strokeStyle = 'rgba(130, 102, 68, 0.22)'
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
    ctx.strokeStyle = 'rgba(116, 138, 98, 0.7)'
    ctx.lineWidth = 2
    for (let ring = 0; ring < 5; ring++) {
      ctx.beginPath()
      ctx.ellipse(382, 102, 28 + ring * 24, 18 + ring * 15, -0.22, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (let ring = 0; ring < 4; ring++) {
      ctx.beginPath()
      ctx.ellipse(148, 240, 30 + ring * 25, 20 + ring * 16, 0.3, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath()
      ctx.ellipse(275, 168, 24 + ring * 20, 16 + ring * 14, -0.1, 0, Math.PI * 2)
      ctx.stroke()
    }

    // River / creek line
    ctx.strokeStyle = 'rgba(84, 132, 130, 0.7)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(28, 108)
    ctx.quadraticCurveTo(155, 148, 260, 112)
    ctx.quadraticCurveTo(340, 82, 424, 34)
    ctx.stroke()

    // Compass rose
    ctx.strokeStyle = '#6f3a22'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(54, 62, 18, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#b93822'
    ctx.beginPath()
    ctx.moveTo(54, 46)
    ctx.lineTo(58, 62)
    ctx.lineTo(54, 78)
    ctx.lineTo(50, 62)
    ctx.closePath()
    ctx.fill()

    // Sector header stamp & legend box
    ctx.fillStyle = '#6f3a22'
    ctx.font = 'bold 16px Georgia, serif'
    ctx.fillText('SHOSHONE CAREER TRAIL', 90, 34)

    ctx.fillStyle = 'rgba(235, 214, 174, 0.9)'
    ctx.fillRect(326, 286, 166, 56)
    ctx.strokeStyle = 'rgba(110, 65, 36, 0.45)'
    ctx.strokeRect(326, 286, 166, 56)
    ctx.fillStyle = '#4e2c1d'
    ctx.font = 'bold 11px Georgia, serif'
    ctx.fillText('SECTOR 4 · CAREER MAP', 338, 306)
    ctx.font = '10px sans-serif'
    ctx.fillText('Click pins to inspect stops', 338, 326)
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
