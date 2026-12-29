import * as THREE from 'three'

const cache = new Map<string, THREE.CanvasTexture>()

/** `meters` is the real-world size of one repeat; pair with UVs measured in meters. */
function fabric(key: string, w: number, h: number, meters: [number, number], draw: (ctx: CanvasRenderingContext2D) => void) {
  const existing = cache.get(key)
  if (existing) return existing
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1 / meters[0], 1 / meters[1])
  tex.anisotropy = 8
  cache.set(key, tex)
  return tex
}

/** Fine over-under threads on top of any pattern */
function weave(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const over = ((x + y) / 4) % 2 === 0
      ctx.fillStyle = over ? `rgba(255,240,215,${strength})` : `rgba(40,12,6,${strength})`
      ctx.fillRect(x, y, 4, over ? 2 : 4)
    }
  }
}

/** Red and cream buffalo check, as on the lookout's bed. */
export const getPlaidTexture = () =>
  fabric('plaid', 256, 256, [0.15, 0.15], (ctx) => {
    ctx.fillStyle = '#eddcbc'
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = 'rgba(186, 48, 34, 0.62)'
    ctx.fillRect(0, 0, 128, 256)
    ctx.fillRect(0, 0, 256, 128)
    weave(ctx, 256, 256, 0.09)
  })

/** Dark flannel for the visitor's sleeve. */
export const getFlannelTexture = () =>
  fabric('flannel', 256, 256, [1, 1], (ctx) => {
    ctx.fillStyle = '#a63c29'
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = 'rgba(52, 20, 22, 0.5)'
    ctx.fillRect(0, 0, 104, 256)
    ctx.fillRect(0, 0, 256, 104)
    ctx.fillStyle = 'rgba(240, 190, 110, 0.75)'
    ctx.fillRect(176, 0, 9, 256)
    ctx.fillRect(0, 176, 256, 9)
    weave(ctx, 256, 256, 0.07)
  })

/** Striped camp rug, one full rug per repeat, stripes across its length. */
export const getStripedRugTexture = () =>
  fabric('striped-rug', 512, 256, [1, 1], (ctx) => {
    const bands = ['#7d3328', '#d99a52', '#53302c', '#e6cf9f', '#a8432f', '#3f5f5a', '#d99a52', '#7d3328', '#e6cf9f', '#53302c', '#c9663a']
    let x = 0
    let i = 0
    while (x < 512) {
      const width = [26, 10, 16, 8, 30, 14][i % 6]
      ctx.fillStyle = bands[i % bands.length]
      ctx.fillRect(x, 0, width, 256)
      x += width
      i++
    }
    weave(ctx, 512, 256, 0.1)
  })
