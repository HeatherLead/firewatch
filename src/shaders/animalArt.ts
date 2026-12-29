import * as THREE from 'three'

/**
 * Sprite sheet of meadow animals, all facing right. Red = how much light a part catches.
 * Every species has GAIT_FRAMES of movement followed by HEAD_FRAMES that lower the head from
 * standing to the ground. Gait frame 0 and head frame 0 share one stance, so an animal that
 * stops on a whole stride never pops.
 */
export const GAIT_FRAMES = 24
export const HEAD_FRAMES = 8
export const ATLAS_COLUMNS = 8
const ROWS_PER_SPECIES = (GAIT_FRAMES + HEAD_FRAMES) / ATLAS_COLUMNS

export const STAG = 0
export const DOE = 1
export const RABBIT = 2
const SPECIES_COUNT = 3
export const ATLAS_ROWS = ROWS_PER_SPECIES * SPECIES_COUNT

/** Ground covered by one walk cycle, as a fraction of the sprite cell. Keeps hooves planted. */
export const DEER_STRIDE = 0.4

const CELL = 160
const GROUND = 0.95
type Point = [x: number, y: number]

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

/** Pen working in cell units (0..1) with a light level instead of a color. */
class Pen {
  private readonly ctx: CanvasRenderingContext2D
  /** Lifts every light level, for paler fur */
  pale = 0
  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  light(level: number) {
    const v = Math.round(mix(level, 1, this.pale) * 255)
    this.ctx.fillStyle = `rgb(${v},${v},${v})`
    this.ctx.strokeStyle = this.ctx.fillStyle
  }

  /** Tapered limb through the joints, rounded at each one */
  limb(joints: Point[], widths: number[]) {
    const { ctx } = this
    for (let i = 1; i < joints.length; i++) {
      const [ax, ay] = joints[i - 1]
      const [bx, by] = joints[i]
      const steps = 6
      for (let s = 0; s < steps; s++) {
        ctx.lineWidth = mix(widths[i - 1], widths[i], (s + 0.5) / steps) * CELL
        ctx.beginPath()
        ctx.moveTo(mix(ax, bx, s / steps) * CELL, mix(ay, by, s / steps) * CELL)
        ctx.lineTo(mix(ax, bx, (s + 1) / steps) * CELL, mix(ay, by, (s + 1) / steps) * CELL)
        ctx.stroke()
      }
    }
  }

  oval(x: number, y: number, rx: number, ry: number, tilt = 0) {
    this.ctx.beginPath()
    this.ctx.ellipse(x * CELL, y * CELL, rx * CELL, ry * CELL, tilt, 0, Math.PI * 2)
    this.ctx.fill()
  }

  /** Smooth closed outline through the points */
  outline(points: Point[]) {
    const { ctx } = this
    const at = (i: number) => points[(i + points.length) % points.length]
    ctx.beginPath()
    ctx.moveTo(((at(-1)[0] + at(0)[0]) / 2) * CELL, ((at(-1)[1] + at(0)[1]) / 2) * CELL)
    points.forEach((p, i) => {
      const n = at(i + 1)
      ctx.quadraticCurveTo(p[0] * CELL, p[1] * CELL, ((p[0] + n[0]) / 2) * CELL, ((p[1] + n[1]) / 2) * CELL)
    })
    ctx.fill()
  }
}

/** Middle joint of a two-bone leg. `bend` +1 folds toward the head, -1 toward the tail. */
function joint(top: Point, foot: Point, upper: number, lower: number, bend: 1 | -1): Point {
  const dx = foot[0] - top[0]
  const dy = foot[1] - top[1]
  const d = Math.min(Math.hypot(dx, dy), (upper + lower) * 0.999)
  const along = (upper * upper - lower * lower + d * d) / (2 * d)
  const off = Math.sqrt(Math.max(upper * upper - along * along, 0)) * bend
  return [top[0] + (dx / d) * along + (dy / d) * off, top[1] + (dy / d) * along - (dx / d) * off]
}

const STANCE = 0.66

/** Hoof offset from its resting spot: planted and carried back with the ground, then swung forward. */
function hoof(phase: number): { x: number; lift: number } {
  const p = phase - Math.floor(phase)
  const sweep = DEER_STRIDE * STANCE
  if (p < STANCE) return { x: sweep * (0.5 - p / STANCE), lift: 0 }
  const t = (p - STANCE) / (1 - STANCE)
  return { x: sweep * (ease(t) - 0.5), lift: Math.sin(Math.PI * Math.pow(t, 0.8)) }
}

/** `head` 0 = up and alert, 1 = muzzle on the ground. */
function drawDeer(pen: Pen, cycle: number, moving: boolean, head: number, stag: boolean) {
  const heft = stag ? 1.1 : 1
  const bob = moving ? Math.cos(cycle * Math.PI * 4) * 0.005 : 0
  const crouch = head * 0.022
  const hipY = 0.53 + bob
  const chestY = 0.535 - bob * 0.6 + crouch

  // Walk is a four-beat lateral sequence: hind foot, then the fore foot on the same side
  const leg = (hind: boolean, offset: number, light: number) => {
    const step = hoof(cycle + offset)
    const lift = moving ? step.lift : 0
    const spread = head * (offset === 0.75 ? 0.02 : -0.02)
    pen.light(light)
    if (hind) {
      const foot: Point = [0.235 + step.x * 0.92, GROUND - lift * 0.05]
      const stifle: Point = [0.29 + step.x * 0.28, hipY + 0.13]
      const hock = joint(stifle, foot, 0.13, 0.19, -1)
      pen.limb([[0.265, hipY - 0.01], stifle, hock, foot], [0.13 * heft, 0.072, 0.03, 0.02])
      pen.limb([foot, [foot[0] + 0.012, foot[1] + 0.004]], [0.024, 0.022])
    } else {
      const foot: Point = [0.545 + step.x * 0.92 + spread, GROUND - lift * 0.045]
      const elbow: Point = [0.545 + step.x * 0.2, chestY + 0.1]
      const knee = joint(elbow, foot, 0.155, 0.17, 1)
      pen.limb([[0.55, chestY + 0.01], elbow, knee, foot], [0.11 * heft, 0.06, 0.029, 0.019])
      pen.limb([foot, [foot[0] + 0.012, foot[1] + 0.004]], [0.023, 0.021])
    }
  }
  leg(true, 0.5, 0.18)
  leg(false, 0.25, 0.18)

  // Neck and head. Lowering the head swings the neck about the withers.
  const nod = moving ? Math.sin(cycle * Math.PI * 4 + 0.6) * 0.035 : 0
  const neckAngle = mix(1.0, -0.98, ease(head)) + nod
  const neckLength = mix(0.225, 0.31, ease(head))
  const withers: Point = [0.555, chestY - 0.055]
  const poll: Point = [withers[0] + Math.cos(neckAngle) * neckLength, withers[1] - Math.sin(neckAngle) * neckLength]
  const throat: Point = [mix(withers[0], poll[0], 0.5) + 0.012, mix(withers[1], poll[1], 0.5) + 0.012]
  const headAngle = mix(-0.32, -1.02, ease(head)) + nod * 0.6
  const local = (x: number, y: number): Point => [
    poll[0] + Math.cos(headAngle) * x + Math.sin(headAngle) * y,
    poll[1] - Math.sin(headAngle) * x + Math.cos(headAngle) * y,
  ]

  pen.light(0.5)
  pen.limb([[0.57, chestY + 0.02], throat, poll], [0.15 * heft, 0.09 * heft, 0.058])

  // Trunk: level back, deep chest, tucked flank
  pen.light(0.62)
  pen.outline([
    [0.185, hipY - 0.02], [0.215, hipY - 0.085], [0.3, hipY - 0.09], [0.42, (hipY + chestY) / 2 - 0.07],
    [0.54, chestY - 0.095], [0.625, chestY - 0.04], [0.63, chestY + 0.06], [0.55, chestY + 0.115 * heft],
    [0.42, chestY + 0.085], [0.3, hipY + 0.055], [0.21, hipY + 0.07],
  ])
  pen.light(0.74)
  pen.limb([[0.25, hipY - 0.062], [0.4, (hipY + chestY) / 2 - 0.05], [0.54, chestY - 0.066]], [0.03, 0.035, 0.03])
  // Pale rump and short tail
  pen.light(1)
  pen.limb([[0.196, hipY - 0.045], [0.172, hipY + (moving ? Math.sin(cycle * Math.PI * 2) * 0.008 : 0) + 0.02]], [0.032, 0.02])

  leg(true, 0, 0.5)
  leg(false, 0.75, 0.5)

  // Head: wedge-shaped with a soft muzzle
  pen.light(0.58)
  pen.outline([local(-0.02, -0.024), local(0.03, -0.034), local(0.1, -0.012), local(0.128, 0.004), local(0.122, 0.026), local(0.06, 0.03), local(-0.01, 0.034)])
  pen.light(0.42)
  for (const lean of [0.012, -0.012]) {
    pen.limb([local(-0.004 + lean, -0.02), local(-0.036 + lean * 1.6, -0.05), local(-0.062 + lean * 2, -0.066)], [0.02, 0.028, 0.006])
  }
  if (stag) {
    pen.light(0.8)
    for (const [lean, thick] of [[0.02, 1], [-0.012, 0.85]]) {
      const beam: Point[] = [local(0.012, -0.03), local(-0.03 + lean, -0.09), local(-0.02 + lean * 1.8, -0.15), local(0.035 + lean * 1.8, -0.185)]
      pen.limb(beam, [0.014 * thick, 0.012 * thick, 0.01 * thick, 0.006])
      pen.limb([local(-0.018 + lean, -0.07), local(0.035 + lean, -0.1)], [0.01, 0.006])
      pen.limb([local(-0.026 + lean * 1.6, -0.125), local(0.012 + lean * 2, -0.165)], [0.009, 0.005])
    }
  }
}

/** `hop` 0..1 is one bound: crouch, push off, stretch, land on the forefeet, gather. Height is added by the scene. */
function drawRabbit(pen: Pen, hop: number, moving: boolean, head: number) {
  const air = moving ? Math.sin(Math.PI * hop) : 0
  const stretch = air * 0.075
  // Nose up leaving the ground, nose down coming back to it
  const pitch = moving ? Math.sin(hop * Math.PI * 2) * 0.2 : 0
  const upright = moving ? 0 : (1 - head) * 0.05
  const cx = 0.47
  const cy = 0.79 - air * 0.03
  const turn = (x: number, y: number): Point => [
    cx + Math.cos(pitch) * x + Math.sin(pitch) * y,
    cy - Math.sin(pitch) * x + Math.cos(pitch) * y,
  ]
  const kick = moving ? Math.sin(Math.min(hop / 0.75, 1) * Math.PI) : 0
  const reach = moving ? Math.sin(Math.max((hop - 0.15) / 0.85, 0) * Math.PI) : 0

  const legs = (shift: number, light: number) => {
    pen.light(light)
    // Long hind foot: flat on the ground at rest, thrown out behind in the air
    const hip = turn(-0.1 - stretch * 0.5 + shift, 0.04)
    const heel: Point = [mix(hip[0] - 0.05, hip[0] - 0.1, kick), mix(GROUND - 0.012, hip[1] + 0.07, kick)]
    const toe: Point = [mix(hip[0] + 0.065, hip[0] - 0.19, kick), mix(GROUND - 0.008, hip[1] + 0.1, kick)]
    pen.limb([hip, heel, toe], [0.11, 0.04, 0.026])
    const shoulder = turn(0.12 + stretch * 0.6 + shift, 0.04)
    const paw: Point = [mix(shoulder[0] + 0.012, shoulder[0] + 0.12, reach), mix(GROUND - 0.008, shoulder[1] + 0.085, reach)]
    pen.limb([shoulder, joint(shoulder, paw, 0.065, 0.065, -1), paw], [0.06, 0.034, 0.024])
  }
  legs(0.025, 0.2)

  pen.light(1)
  const tail = turn(-0.215 - stretch, 0.02)
  pen.oval(tail[0], tail[1], 0.036, 0.032)

  // Rounded rump, back arching into the shoulders; flattens as it stretches
  pen.light(0.6)
  pen.outline([
    turn(-0.215 - stretch, 0.05), turn(-0.2 - stretch, -0.06 + stretch * 0.4), turn(-0.09, -0.125 + stretch * 0.6),
    turn(0.05, -0.095 - upright + stretch * 0.3), turn(0.16 + stretch, -0.05 - upright), turn(0.18 + stretch, 0.035),
    turn(0.08, 0.085), turn(-0.1, 0.105),
  ])
  pen.light(0.7)
  pen.limb([turn(-0.14, -0.07 + stretch * 0.5), turn(-0.03, -0.085 + stretch * 0.5), turn(0.08, -0.06 - upright)], [0.03, 0.04, 0.03])
  legs(0, 0.48)

  const skull = turn(0.205 + stretch, -0.085 - upright * 1.6 + head * 0.155)
  pen.light(0.6)
  pen.limb([turn(0.1 + stretch, -0.03 - upright), skull], [0.13, 0.075])
  // Ears stream back in the air and prick up at rest
  const earAngle = mix(1.75, 2.75, moving ? 0.35 + air * 0.65 : head * 0.35)
  for (const [spread, light] of [[0.14, 0.35], [-0.08, 0.7]]) {
    pen.light(light)
    const a = earAngle + spread
    const root: Point = [skull[0] - 0.02, skull[1] - 0.03]
    pen.limb([root, [root[0] + Math.cos(a) * 0.075, root[1] - Math.sin(a) * 0.075], [root[0] + Math.cos(a) * 0.145, root[1] - Math.sin(a) * 0.145]], [0.026, 0.038, 0.012])
  }
  pen.light(0.66)
  pen.oval(skull[0], skull[1], 0.066, 0.052, 0.25 + head * 0.35)
  pen.oval(skull[0] + 0.045, skull[1] + 0.016, 0.032, 0.028, 0.2)
}

function drawFrame(pen: Pen, species: number, frame: number) {
  const moving = frame < GAIT_FRAMES
  const cycle = moving ? frame / GAIT_FRAMES : 0
  const head = moving ? 0 : (frame - GAIT_FRAMES) / (HEAD_FRAMES - 1)
  pen.pale = species === RABBIT ? 0.08 : 0
  if (species === RABBIT) drawRabbit(pen, cycle, moving, head)
  else drawDeer(pen, cycle, moving, head, species === STAG)
}

export function createAnimalAtlas(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = CELL * ATLAS_COLUMNS
  canvas.height = CELL * ATLAS_ROWS
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const pen = new Pen(ctx)
    for (let species = 0; species < SPECIES_COUNT; species++) {
      for (let f = 0; f < GAIT_FRAMES + HEAD_FRAMES; f++) {
        const [col, row] = atlasCell(species, f)
        ctx.save()
        ctx.beginPath()
        ctx.rect(col * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2)
        ctx.clip()
        ctx.translate(col * CELL, row * CELL)
        drawFrame(pen, species, f)
        ctx.restore()
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  return tex
}

export function atlasCell(species: number, frame: number): [column: number, row: number] {
  return [frame % ATLAS_COLUMNS, species * ROWS_PER_SPECIES + Math.floor(frame / ATLAS_COLUMNS)]
}
