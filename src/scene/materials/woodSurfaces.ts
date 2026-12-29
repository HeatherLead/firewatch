import * as THREE from 'three'

/** One tile of boards covers this many meters: u along the grain, v across the boards. */
export const BOARD_TILE: [along: number, across: number] = [2.4, 1.2]

const W = 1024
const H = 512
const BOARDS = 8
const BOARD_H = H / BOARDS

const RANDOM = (() => {
  const table = new Float32Array(4096)
  let s = 1234567
  for (let i = 0; i < table.length; i++) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff
    table[i] = s / 0x7fffffff
  }
  return table
})()

const random = (i: number, j: number) => RANDOM[(i * 73 + j * 179 + ((i * j) & 63) * 11) & 4095]
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1)
const step = (a: number, b: number, x: number) => smooth(clamp01((x - a) / (b - a)))

/** Value noise that repeats every `period` cells in x. */
function noise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = smooth(x - xi)
  const v = smooth(y - yi)
  const x0 = (((xi % period) + period) % period) + seed * 131
  const x1 = ((((xi + 1) % period) + period) % period) + seed * 131
  const a = random(x0, yi & 1023)
  const b = random(x1, yi & 1023)
  const c = random(x0, (yi + 1) & 1023)
  const d = random(x1, (yi + 1) & 1023)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

interface BoardField {
  /** 0 pale early wood .. 1 dark grain line */
  grain: Float32Array
  /** Random shade per board, 0..1 */
  board: Float32Array
  /** Relief for the normal map */
  height: Float32Array
  /** 1 inside the gaps between boards */
  gap: Float32Array
  /** 1 along worn edges and scuffed patches */
  wear: Float32Array
}

let field: BoardField | null = null

/** Sawn boards with staggered joints, growth rings, knots, eased edges and nails. */
function boardField(): BoardField {
  if (field) return field
  const make = () => new Float32Array(W * H)
  const f: BoardField = { grain: make(), board: make(), height: make(), gap: make(), wear: make() }
  for (let b = 0; b < BOARDS; b++) {
    const joints = [random(b, 7) * 0.5, 0.5 + random(b, 8) * 0.42].map((j) => j * W)
    const knots = [0, 1].map((k) => ({ x: random(b, 20 + k) * W, y: (0.25 + random(b, 30 + k) * 0.5) * BOARD_H, r: 5 + random(b, 40 + k) * 6 }))
    for (let row = 0; row < BOARD_H; row++) {
      for (let x = 0; x < W; x++) {
        const i = (b * BOARD_H + row) * W + x
        const piece = x < joints[0] || x >= joints[1] ? 0 : 1
        const id = b * 2 + piece + 1
        // Rings run along the board, bowed by a slow warp and squeezed around knots
        let ring = row * 0.11 + noise((x / W) * 5, row * 0.02 + id * 9.3, 5, 1) * 4.2 + id * 3.7
        let knot = 0
        for (const k of knots) {
          const dx = Math.abs(x - k.x)
          const kx = Math.min(dx, W - dx) / (k.r * 3)
          const ky = (row - k.y) / k.r
          const d = Math.exp(-(kx * kx + ky * ky) * 0.5)
          ring += d * 2.6
          knot = Math.max(knot, step(0.72, 0.97, d))
        }
        const line = Math.pow(1 - Math.abs((ring % 1) * 2 - 1), 1.6)
        const fibre = noise((x / W) * 40, row * 0.9 + id * 17, 40, 2)
        const grain = clamp01(line * 0.26 + fibre * 0.34 + knot * 0.4 + 0.08)

        const edge = Math.min(row, BOARD_H - 1 - row)
        const toJoint = Math.min(...joints.map((j) => Math.abs(x - j)))
        const gap = Math.max(1 - step(0, 1.3, edge), 1 - step(0.2, 1.2, toJoint))
        let nail = 0
        for (const ny of [0.22, 0.78]) {
          nail = Math.max(nail, 1 - step(1.6, 2.8, Math.hypot(toJoint - 9, row - ny * BOARD_H)))
        }
        const scuff = noise((x / W) * 9, (b * BOARD_H + row) * 0.03, 9, 4) * 0.6 + noise((x / W) * 60, row * 0.4 + id * 5, 60, 5) * 0.4
        f.grain[i] = clamp01(grain + nail * 0.45)
        f.board[i] = random(id, 3)
        f.gap[i] = gap
        f.height[i] = Math.min(step(0, 6, edge), step(0, 5, toJoint)) * 3.2 - grain * 0.55 - nail * 1.2 + random(id, 5) * 0.8
        f.wear[i] = step(0.68, 0.86, scuff + (1 - step(1, 7, Math.min(edge, toJoint))) * 0.24)
      }
    }
  }
  field = f
  return f
}

function toTexture(data: Uint8Array, srgb: boolean, width = W, height = H): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

interface BoardFinish {
  light: string
  dark: string
  /** How much the shade varies from board to board */
  variation: number
  /** Paint over the wood, rubbed off where it is worn */
  paint?: string
}

function boardColor({ light, dark, variation, paint }: BoardFinish): THREE.DataTexture {
  const f = boardField()
  const data = new Uint8Array(W * H * 4)
  const a = rgb(light)
  const b = rgb(dark)
  const p = paint ? rgb(paint) : null
  for (let i = 0; i < W * H; i++) {
    const shade = 1 + (f.board[i] - 0.5) * variation
    const seam = 1 - f.gap[i] * 0.6
    for (let c = 0; c < 3; c++) {
      let v = a[c] + (b[c] - a[c]) * f.grain[i]
      if (p) v = p[c] * (1.03 - f.grain[i] * 0.14) * (1 - f.wear[i] * 0.55) + v * f.wear[i] * 0.55
      data[i * 4 + c] = Math.min(v * shade * seam, 255)
    }
    data[i * 4 + 3] = 255
  }
  return toTexture(data, true)
}

const cache = new Map<string, THREE.DataTexture>()
function cached(key: string, build: () => THREE.DataTexture): THREE.DataTexture {
  let tex = cache.get(key)
  if (!tex) {
    tex = build()
    cache.set(key, tex)
  }
  return tex
}

export type BoardKind = 'cedar' | 'blue' | 'cream' | 'floor' | 'desk'

const FINISHES: Record<BoardKind, BoardFinish> = {
  cedar: { light: '#b9794c', dark: '#814b2c', variation: 0.22 },
  blue: { light: '#a8764f', dark: '#6d4429', variation: 0.12, paint: '#7ba3aa' },
  cream: { light: '#b98a5c', dark: '#80563a', variation: 0.1, paint: '#cdc7a8' },
  floor: { light: '#cda272', dark: '#94663f', variation: 0.24 },
  desk: { light: '#a4683f', dark: '#64371f', variation: 0.16 },
}

export const getBoardColor = (kind: BoardKind) => cached(kind, () => boardColor(FINISHES[kind]))

export const getBoardNormal = () =>
  cached('normal', () => {
    const { height } = boardField()
    const data = new Uint8Array(W * H * 4)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x
        const dx = height[y * W + ((x + 1) % W)] - height[y * W + ((x + W - 1) % W)]
        const dy = height[((y + 1) % H) * W + x] - height[((y + H - 1) % H) * W + x]
        const inv = 1 / Math.hypot(dx, dy, 2.4)
        data.set([(-dx * inv * 0.5 + 0.5) * 255, (-dy * inv * 0.5 + 0.5) * 255, (2.4 * inv * 0.5 + 0.5) * 255, 255], i * 4)
      }
    }
    return toTexture(data, false)
  })

/** Green channel, as three expects: grain lines and gaps are duller than the polished wood. */
export const getBoardRoughness = () =>
  cached('roughness', () => {
    const f = boardField()
    const data = new Uint8Array(W * H * 4)
    for (let i = 0; i < W * H; i++) {
      data.set([0, clamp01(0.62 + f.grain[i] * 0.22 + f.gap[i] * 0.3 + f.wear[i] * 0.12) * 255, 0, 255], i * 4)
    }
    return toTexture(data, false)
  })

/** Seamless furniture detail: R = wood grain, G = woven cloth. Both average 0.5. */
export const getDetailTexture = () =>
  cached('detail', () => {
    const size = 256
    const data = new Uint8Array(size * size * 4)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size
        const warp = noise(u * 4, (y / size) * 3, 4, 6) * 2.4
        const line = 1 - Math.abs((((y / size) * 9 + warp) % 1) * 2 - 1)
        const fibre = noise(u * 24, y * 0.8, 24, 7)
        const over = ((x >> 2) + (y >> 2)) & 1
        const thread = Math.sin(((over ? x : y) & 3) * 0.785 + 0.39)
        const fuzz = noise(u * 32, y * 0.12, 32, 8)
        data.set([clamp01(line * 0.5 + fibre * 0.5) * 255, clamp01(0.2 + thread * 0.42 + (fuzz - 0.5) * 0.5 + over * 0.06) * 255, 0, 255], (y * size + x) * 4)
      }
    }
    return toTexture(data, false, size, size)
  })
