// Sculpts the visitor's right hand (palm down, fingers along -Z, thumb on -X, meters) from a
// signed distance field and writes public/models/furniture/visitor_hand_v4.glb.
// Run: node scripts/build-visitor-hand.mjs
import fs from 'node:fs'
import { MeshoptSimplifier } from 'meshoptimizer'

const OUT = new URL('../public/models/furniture/visitor_hand_v4.glb', import.meta.url)
const TARGET_TRIANGLES = 2400

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const clamp = (x, a, b) => Math.min(Math.max(x, a), b)
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

/** Capsule whose radius changes from ra to rb; `flat` < 1 squashes it vertically. */
function bone(a, b, ra, rb, flat = 1) {
  const s = (p) => [p[0], p[1] / flat, p[2]]
  const A = s(a)
  const ab = sub(s(b), A)
  const len2 = dot(ab, ab)
  return (p) => {
    const ap = sub(s(p), A)
    const t = clamp(dot(ap, ab) / len2, 0, 1)
    return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) - (ra + (rb - ra) * t)
  }
}

const rad = Math.PI / 180
/** Knuckle, segment lengths, downward pitch of each segment, sideways splay, radii at each joint */
const FINGERS = [
  { at: [-0.0315, 0.001, -0.092], len: [0.043, 0.026, 0.019], pitch: [3, 15, 24], yaw: -5, r: [0.0112, 0.0101, 0.0092, 0.0078] },
  { at: [-0.0098, 0.003, -0.097], len: [0.046, 0.029, 0.02], pitch: [15, 36, 50], yaw: -1, r: [0.0115, 0.0103, 0.0094, 0.0079] },
  { at: [0.0122, 0.001, -0.092], len: [0.043, 0.027, 0.019], pitch: [21, 47, 63], yaw: 3, r: [0.011, 0.0099, 0.009, 0.0076] },
  { at: [0.0325, -0.003, -0.082], len: [0.034, 0.02, 0.017], pitch: [25, 51, 67], yaw: 9, r: [0.0099, 0.0088, 0.008, 0.0068] },
]

function chain({ at, len, pitch, yaw }) {
  const points = [at]
  const frames = []
  for (let i = 0; i < 3; i++) {
    const p = pitch[i] * rad
    const y = yaw * rad
    const dir = [Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)]
    frames.push({ dir, up: [Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)] })
    const q = points[i]
    points.push([q[0] + dir[0] * len[i], q[1] + dir[1] * len[i], q[2] + dir[2] * len[i]])
  }
  return { points, frames }
}

const fingers = FINGERS.map((f) => {
  const c = chain(f)
  return { ...c, r: f.r, bones: [0, 1, 2].map((i) => bone(c.points[i], c.points[i + 1], f.r[i], f.r[i + 1], 0.94)) }
})
const THUMB = [
  [-0.021, -0.012, -0.022],
  [-0.0465, -0.015, -0.053],
  [-0.0585, -0.0165, -0.083],
  [-0.0565, -0.019, -0.108],
]
const thumbR = [0.0165, 0.0128, 0.0116, 0.0092]
const thumb = [0, 1, 2].map((i) => bone(THUMB[i], THUMB[i + 1], thumbR[i], thumbR[i + 1], 0.95))

const palm = [
  bone([-0.013, -0.006, -0.012], [-0.031, -0.004, -0.088], 0.0165, 0.0128, 0.92),
  bone([-0.004, -0.004, -0.012], [-0.0098, -0.002, -0.092], 0.0175, 0.0135, 0.92),
  bone([0.006, -0.004, -0.012], [0.0122, -0.004, -0.087], 0.0175, 0.013, 0.92),
  bone([0.014, -0.006, -0.012], [0.0318, -0.008, -0.077], 0.0165, 0.0118, 0.92),
  bone([0.021, -0.012, -0.02], [0.029, -0.013, -0.056], 0.012, 0.0115),
]
const wrist = [
  bone([-0.012, -0.004, -0.008], [-0.013, -0.004, 0.05], 0.0195, 0.0215, 0.9),
  bone([0.012, -0.004, -0.008], [0.013, -0.004, 0.05], 0.019, 0.0215, 0.9),
  bone([-0.012, -0.004, 0.05], [-0.015, -0.004, 0.17], 0.0225, 0.031, 0.95),
  bone([0.013, -0.004, 0.05], [0.015, -0.004, 0.17], 0.0225, 0.031, 0.95),
]

function field(p) {
  let digits = 1
  for (const f of fingers) {
    let d = 1
    f.bones.forEach((b) => (d = smin(d, b(p), 0.003)))
    // Knuckle folds: soft pads over each joint, a shallow crease across it
    for (let i = 1; i < 3; i++) {
      const j = f.points[i]
      const up = f.frames[i].up
      const q = [j[0] + up[0] * f.r[i] * 0.5, j[1] + up[1] * f.r[i] * 0.5, j[2] + up[2] * f.r[i] * 0.5]
      d = smin(d, Math.hypot(...sub(p, q)) - f.r[i] * 0.66, 0.004)
    }
    digits = smin(digits, d, 0.0012)
  }
  let body = 1
  for (const b of palm) body = smin(body, b(p), 0.012)
  for (const b of wrist) body = smin(body, b(p), 0.014)
  // Knuckles and the tendons running back from them
  for (const f of fingers) {
    const k = f.points[0]
    body = smin(body, Math.hypot(p[0] - k[0], p[1] - k[1] - 0.0015, p[2] - k[2]) - f.r[0] * 1.02, 0.009)
  }
  let t = 1
  thumb.forEach((b) => (t = smin(t, b(p), 0.004)))
  // Web between thumb and index
  t = smin(t, bone([-0.03, -0.01, -0.045], [-0.038, -0.01, -0.062], 0.0125, 0.0085)(p), 0.012)
  return smin(smin(body, digits, 0.007), t, 0.011)
}

/** Naive surface nets over a regular grid */
function polygonise(min, max, h) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h) + 1)
  const at = (x, y, z) => (z * n[1] + y) * n[0] + x
  const values = new Float32Array(n[0] * n[1] * n[2])
  for (let z = 0; z < n[2]; z++)
    for (let y = 0; y < n[1]; y++)
      for (let x = 0; x < n[0]; x++) values[at(x, y, z)] = field([min[0] + x * h, min[1] + y * h, min[2] + z * h])
  const cell = new Int32Array(values.length).fill(-1)
  const positions = []
  for (let z = 0; z < n[2] - 1; z++)
    for (let y = 0; y < n[1] - 1; y++)
      for (let x = 0; x < n[0] - 1; x++) {
        const sum = [0, 0, 0]
        let count = 0
        const edge = (a, b) => {
          const va = values[at(x + a[0], y + a[1], z + a[2])]
          const vb = values[at(x + b[0], y + b[1], z + b[2])]
          if (va < 0 === vb < 0) return
          const t = va / (va - vb)
          for (let i = 0; i < 3; i++) sum[i] += a[i] + (b[i] - a[i]) * t
          count++
        }
        for (let u = 0; u < 2; u++)
          for (let v = 0; v < 2; v++) {
            edge([0, u, v], [1, u, v])
            edge([u, 0, v], [u, 1, v])
            edge([u, v, 0], [u, v, 1])
          }
        if (!count) continue
        cell[at(x, y, z)] = positions.length / 3
        positions.push(min[0] + (x + sum[0] / count) * h, min[1] + (y + sum[1] / count) * h, min[2] + (z + sum[2] / count) * h)
      }
  const indices = []
  const quad = (a, b, c, d, flip) => {
    if ([a, b, c, d].some((i) => i < 0)) return
    if (flip) indices.push(a, c, b, a, d, c)
    else indices.push(a, b, c, a, c, d)
  }
  for (let z = 1; z < n[2] - 1; z++)
    for (let y = 1; y < n[1] - 1; y++)
      for (let x = 1; x < n[0] - 1; x++) {
        const inside = values[at(x, y, z)] < 0
        if (inside !== values[at(x + 1, y, z)] < 0)
          quad(cell[at(x, y - 1, z - 1)], cell[at(x, y, z - 1)], cell[at(x, y, z)], cell[at(x, y - 1, z)], !inside)
        if (inside !== values[at(x, y + 1, z)] < 0)
          quad(cell[at(x - 1, y, z - 1)], cell[at(x - 1, y, z)], cell[at(x, y, z)], cell[at(x, y, z - 1)], !inside)
        if (inside !== values[at(x, y, z + 1)] < 0)
          quad(cell[at(x - 1, y - 1, z)], cell[at(x, y - 1, z)], cell[at(x, y, z)], cell[at(x - 1, y, z)], !inside)
      }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) }
}

function normalAt(p) {
  const e = 0.0006
  const g = [0, 1, 2].map((i) => {
    const a = [...p]
    const b = [...p]
    a[i] += e
    b[i] -= e
    return field(a) - field(b)
  })
  const l = Math.hypot(...g) || 1
  return g.map((v) => v / l)
}

/** Fingernails: shallow domes set into the last segment, tilted with it */
function nails() {
  const positions = []
  const normals = []
  const indices = []
  const add = (center, dir, up, half, len) => {
    const side = [dir[1] * up[2] - dir[2] * up[1], dir[2] * up[0] - dir[0] * up[2], dir[0] * up[1] - dir[1] * up[0]]
    const base = positions.length / 3
    const N = 4
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * 2 - 1
        const v = (j / N) * 2 - 1
        // Rounded-square outline, curved across the finger
        const x = u * Math.sqrt(1 - v * v * 0.38) * half
        const z = v * Math.sqrt(1 - u * u * 0.32) * len
        const y = -(x * x) / (half * 2.3) - (j === 0 || i === 0 || i === N || j === N ? 0.0008 : 0)
        for (let k = 0; k < 3; k++) positions.push(center[k] + side[k] * x + dir[k] * z + up[k] * y)
        const nx = (2 * x) / (half * 2.3)
        const l = Math.hypot(nx, 1)
        for (let k = 0; k < 3; k++) normals.push((side[k] * nx + up[k]) / l)
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = base + j * (N + 1) + i
        indices.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1)
      }
  }
  for (const f of fingers) {
    const { dir, up } = f.frames[2]
    const tip = f.points[3]
    const r = f.r[3]
    add([0, 1, 2].map((k) => tip[k] - dir[k] * 0.0045 + up[k] * r * 1.0), dir, up, r * 0.74, r * 0.92)
  }
  const dir = sub(THUMB[3], THUMB[2])
  const l = Math.hypot(...dir)
  const d = dir.map((v) => v / l)
  const raw = [-0.45, 0.89, 0]
  const along = dot(raw, d)
  const up = raw.map((v, k) => v - d[k] * along)
  const ul = Math.hypot(...up)
  const u = up.map((v) => v / ul)
  add([0, 1, 2].map((k) => THUMB[3][k] - d[k] * 0.005 + u[k] * thumbR[3] * 0.98), d, u, 0.0071, 0.0086)
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices) }
}

await MeshoptSimplifier.ready
const raw = polygonise([-0.085, -0.095, -0.215], [0.065, 0.045, 0.2], 0.0016)
const [simple] = MeshoptSimplifier.simplify(raw.indices, raw.positions, 3, TARGET_TRIANGLES * 3, 0.02)
const remap = new Map()
const positions = []
const skinIndices = Uint32Array.from(simple, (i) => {
  if (!remap.has(i)) {
    remap.set(i, remap.size)
    positions.push(...raw.positions.subarray(i * 3, i * 3 + 3))
  }
  return remap.get(i)
})
const normals = []
for (let i = 0; i < positions.length; i += 3) normals.push(...normalAt(positions.slice(i, i + 3)))
const skin = { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: skinIndices }

const chunks = []
const bufferViews = []
const accessors = []
let offset = 0
const view = (array, target, accessor) => {
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  const pad = (4 - (bytes.length % 4)) % 4
  bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target })
  chunks.push(bytes, Buffer.alloc(pad))
  offset += bytes.length + pad
  accessors.push({ bufferView: bufferViews.length - 1, ...accessor })
  return accessors.length - 1
}
const primitive = (mesh, material) => {
  const min = [0, 1, 2].map((k) => Math.min(...mesh.positions.filter((_, i) => i % 3 === k)))
  const max = [0, 1, 2].map((k) => Math.max(...mesh.positions.filter((_, i) => i % 3 === k)))
  const count = mesh.positions.length / 3
  return {
    attributes: {
      POSITION: view(mesh.positions, 34962, { componentType: 5126, count, type: 'VEC3', min, max }),
      NORMAL: view(mesh.normals, 34962, { componentType: 5126, count, type: 'VEC3' }),
    },
    indices: view(new Uint16Array(mesh.indices), 34963, { componentType: 5123, count: mesh.indices.length, type: 'SCALAR' }),
    material,
  }
}
const nail = nails()
const primitives = [primitive(skin, 0), primitive(nail, 1)]
const json = {
  asset: { version: '2.0', generator: 'scripts/build-visitor-hand.mjs' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: 'visitorHand', mesh: 0 }],
  meshes: [{ name: 'visitorHand', primitives }],
  materials: ['skin', 'nail'].map((name) => ({ name, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.7 } })),
  buffers: [{ byteLength: offset }],
  bufferViews,
  accessors,
}
const text = Buffer.from(JSON.stringify(json))
const jsonChunk = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)])
const bin = Buffer.concat(chunks)
const header = (length, type) => {
  const b = Buffer.alloc(8)
  b.writeUInt32LE(length, 0)
  b.writeUInt32LE(type, 4)
  return b
}
const magic = Buffer.alloc(12)
magic.writeUInt32LE(0x46546c67, 0)
magic.writeUInt32LE(2, 4)
magic.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + bin.length, 8)
fs.writeFileSync(OUT, Buffer.concat([magic, header(jsonChunk.length, 0x4e4f534a), jsonChunk, header(bin.length, 0x004e4942), bin]))
console.log(`skin ${skin.indices.length / 3} tris, nails ${nail.indices.length / 3} tris, ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`)
