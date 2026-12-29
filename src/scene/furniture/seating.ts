import { box, cushion, cylinder } from '@/scene/room/kit'

interface SeatSpec {
  width: number
  seats: number
  fabric: string
  shade: string
}

const WOOD = '#7a4a2e'
const DEPTH = 0.7
const ARM = 0.17

/** Timber base and feet of a cushioned seat facing +Z, centered on the floor. */
export function seatFrame({ width }: SeatSpec) {
  const w = width / 2
  return [
    box(WOOD, [width - 0.04, 0.07, 0.035], [0, 0.135, DEPTH / 2 - 0.02]),
    box(WOOD, [0.035, 0.07, DEPTH - 0.06], [-w + 0.03, 0.135, 0]),
    box(WOOD, [0.035, 0.07, DEPTH - 0.06], [w - 0.03, 0.135, 0]),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) => cylinder(WOOD, 0.03, 0.02, 0.12, [x * (w - 0.07), 0.06, z * (DEPTH / 2 - 0.07)], undefined, 10)),
    ),
  ]
}

/** Padded shell, loose seat and back cushions and rolled arms. */
export function seatUpholstery({ width, seats, fabric, shade }: SeatSpec) {
  const inner = width - ARM * 2
  const each = inner / seats
  const parts = [
    cushion(shade, [width - 0.04, 0.2, DEPTH - 0.02], [0, 0.245, 0], undefined, 12),
    cushion(shade, [width - 0.06, 0.6, 0.18], [0, 0.47, -DEPTH / 2 + 0.09], [-0.07, 0, 0], 7),
  ]
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - ARM / 2)
    parts.push(cushion(fabric, [ARM * 0.86, 0.4, DEPTH - 0.02], [x, 0.36, 0.01], undefined, 9))
    parts.push(cushion(fabric, [ARM * 1.14, 0.15, DEPTH + 0.02], [x, 0.545, 0.01], undefined, 4.2))
  }
  for (let i = 0; i < seats; i++) {
    const x = -inner / 2 + each * (i + 0.5)
    parts.push(cushion(fabric, [each * 0.985, 0.155, 0.54], [x, 0.385, 0.085], [-0.03, 0, 0], 5))
    parts.push(cushion(fabric, [each * 0.96, 0.4, 0.17], [x, 0.615, -0.155], [-0.2, 0, 0], 4))
  }
  return parts
}
