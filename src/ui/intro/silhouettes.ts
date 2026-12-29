/** Outlines for the loading artwork, on a 1600 x 900 canvas with room to spare at the sides. */
const LEFT = -120
const RIGHT = 1720
const FLOOR = 1000

/** Small repeatable random numbers: the picture is the same on every visit. */
function random(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const n = (value: number) => value.toFixed(1)

/** A mountain range through the given peaks, broken up with smaller facets. */
export function range(seed: number, peaks: [x: number, y: number][], roughness: number): string {
  const r = random(seed)
  const points: string[] = []
  peaks.forEach(([x, y], i) => {
    points.push(`${n(x)} ${n(y)}`)
    const next = peaks[i + 1]
    if (!next) return
    for (const t of [0.22, 0.45, 0.7]) {
      points.push(`${n(x + (next[0] - x) * (t + r() * 0.08))} ${n(y + (next[1] - y) * t + (r() - 0.5) * roughness)}`)
    }
  })
  return `M${LEFT} ${FLOOR}L${points.join('L')}L${RIGHT} ${FLOOR}Z`
}

/** One pine: stacked, drooping boughs that narrow toward the tip. */
function pine(r: () => number, x: number, base: number, height: number): string {
  const tiers = 7
  const side = (direction: 1 | -1) =>
    Array.from({ length: tiers }, (_, i) => {
      const t = (i + 1) / tiers
      const y = base - height * (1 - t * 0.9)
      const reach = height * 0.21 * t * (0.8 + r() * 0.4)
      return [`${n(x + direction * reach)} ${n(y)}`, `${n(x + direction * reach * 0.45)} ${n(y - height * 0.02)}`]
    })
  const right = side(1).flat()
  const left = side(-1).flat().reverse()
  return `M${n(x)} ${n(base - height)}L${right.join('L')}L${n(x)} ${n(base)}L${left.join('L')}Z`
}

interface PineRow {
  seed: number
  spacing: number
  height: [min: number, max: number]
  /** Ground height under x */
  ground: (x: number) => number
}

/** A row of pines standing on solid ground. */
export function pines({ seed, spacing, height, ground }: PineRow): string {
  const r = random(seed)
  let path = `M${LEFT} ${FLOOR}`
  for (let x = LEFT; x <= RIGHT; x += 40) path += `L${x} ${n(ground(x))}`
  path += `L${RIGHT} ${FLOOR}Z`
  for (let x = LEFT; x < RIGHT; x += spacing * (0.6 + r() * 0.8)) {
    path += pine(r, x, ground(x) + 12, height[0] + (height[1] - height[0]) * r())
  }
  return path
}
