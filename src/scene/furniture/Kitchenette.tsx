import { ball, box, cylinder, ring, rod, tube, turned } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

type Vec3 = [number, number, number]

const IRON = '#3b3f41'
const IRON_DARK = '#2a2d2f'
const CREAM = '#ece1c6'
const GREEN = '#66907a'
const GREEN_LIGHT = '#76a088'
const STEEL = '#a9aea6'
const BRASS = '#c79a4a'
const STOVE_X = -0.62
const COUNTER_X = 0.44
const FRONT = -0.28

/** Potbelly stove and flue, stove-top, counter hardware */
const buildMetal = () => [
  box(IRON_DARK, [0.52, 0.04, 0.52], [-1.28, 0.02, -0.05]),
  turned(IRON, [[0, 0.1], [0.15, 0.1], [0.2, 0.2], [0.225, 0.34], [0.2, 0.5], [0.165, 0.57], [0.21, 0.6], [0.21, 0.63], [0, 0.63]], [-1.28, 0, -0.05]),
  ...[0.8, 2.36, 3.93, 5.5].map((a) => rod(IRON_DARK, [-1.28 + Math.cos(a) * 0.17, 0.03, -0.05 + Math.sin(a) * 0.17], [-1.28 + Math.cos(a) * 0.12, 0.16, -0.05 + Math.sin(a) * 0.12], 0.018)),
  box(IRON_DARK, [0.15, 0.13, 0.03], [-1.28, 0.34, -0.268]),
  cylinder(IRON, 0.065, 0.065, 2.14, [-1.28, 1.69, -0.01]),
  ...[1.1, 1.9].map((y) => cylinder(IRON_DARK, 0.071, 0.071, 0.035, [-1.28, y, -0.01])),
  // Range top: burner rings and grates
  box(IRON_DARK, [0.67, 0.02, 0.56], [STOVE_X, 0.89, 0]),
  ...[-0.16, 0.16].flatMap((x) =>
    [-0.13, 0.12].flatMap((z) => [
      ring('#17191a', 0.07, 0.007, [STOVE_X + x, 0.908, z], [Math.PI / 2, 0, 0]),
      box('#17191a', [0.17, 0.008, 0.01], [STOVE_X + x, 0.909, z]),
      box('#17191a', [0.01, 0.008, 0.17], [STOVE_X + x, 0.909, z]),
    ]),
  ),
  rod(STEEL, [STOVE_X - 0.23, 0.69, FRONT - 0.045], [STOVE_X + 0.23, 0.69, FRONT - 0.045], 0.011),
  ...[-0.21, 0.21].map((x) => rod(STEEL, [STOVE_X + x, 0.69, FRONT - 0.045], [STOVE_X + x, 0.69, FRONT], 0.008)),
  // Frying pan
  cylinder('#1f2223', 0.1, 0.085, 0.03, [STOVE_X + 0.16, 0.93, 0.12]),
  rod('#1f2223', [STOVE_X + 0.25, 0.94, 0.09], [STOVE_X + 0.43, 0.955, 0.02], 0.009),
  // Sink with its rim and gooseneck tap
  box('#6f7673', [0.36, 0.006, 0.27], [COUNTER_X - 0.02, 0.884, 0.0]),
  box('#d0d3c8', [0.42, 0.012, 0.022], [COUNTER_X - 0.02, 0.888, -0.145]),
  box('#d0d3c8', [0.42, 0.012, 0.022], [COUNTER_X - 0.02, 0.888, 0.145]),
  ...[-0.2, 0.2].map((x) => box('#d0d3c8', [0.022, 0.012, 0.27], [COUNTER_X - 0.02 + x, 0.888, 0])),
  tube(BRASS, [[COUNTER_X, 0.88, 0.2], [COUNTER_X, 1.06, 0.2], [COUNTER_X, 1.12, 0.14], [COUNTER_X, 1.09, 0.08], [COUNTER_X, 1.05, 0.075]], 0.011),
  ...[-0.06, 0.06].map((x) => cylinder(BRASS, 0.014, 0.018, 0.04, [COUNTER_X + x, 0.9, 0.2])),
]

function drawer(x: number, y: number, w: number, h: number): ReturnType<typeof box>[] {
  return [
    box(GREEN, [w, h, 0.02], [x, y, FRONT - 0.012]),
    box(GREEN_LIGHT, [w - 0.05, h - 0.05, 0.008], [x, y, FRONT - 0.024]),
  ]
}
const handle = (x: number, y: number, upright = false) =>
  box('#30302c', upright ? [0.014, 0.1, 0.016] : [0.1, 0.014, 0.016], [x, y, FRONT - 0.038])

/** Cream frames, green fronts, enamel range */
const buildEnamel = () => [
  box(CREAM, [0.66, 0.84, 0.54], [STOVE_X, 0.46, 0.01]),
  box(IRON_DARK, [0.62, 0.05, 0.5], [STOVE_X, 0.025, 0.02]),
  box('#d8ccae', [0.56, 0.44, 0.02], [STOVE_X, 0.45, FRONT + 0.005]),
  box('#33302d', [0.34, 0.18, 0.006], [STOVE_X, 0.5, FRONT - 0.006]),
  box('#d8ccae', [0.56, 0.13, 0.02], [STOVE_X, 0.13, FRONT + 0.005]),
  box(CREAM, [0.66, 0.2, 0.05], [STOVE_X, 0.99, 0.255]),
  ...[-0.24, -0.12, 0, 0.12, 0.24].map((x) => cylinder('#b8402c', 0.02, 0.023, 0.028, [STOVE_X + x, 0.81, FRONT + 0.0], [Math.PI / 2, 0, 0], 14)),
  box('#b8402c', [0.17, 0.25, 0.012], [STOVE_X + 0.1, 0.585, FRONT - 0.058]),
  box('#f0dfb8', [0.172, 0.022, 0.013], [STOVE_X + 0.1, 0.51, FRONT - 0.058]),
  // Red kettle
  turned('#c2432c', [[0, 0], [0.085, 0], [0.095, 0.03], [0.08, 0.085], [0.04, 0.115], [0, 0.12]], [STOVE_X - 0.16, 0.913, -0.02]),
  rod('#c2432c', [STOVE_X - 0.09, 0.95, -0.02], [STOVE_X - 0.02, 1.015, -0.02], 0.013),
  ring('#2c2825', 0.065, 0.007, [STOVE_X - 0.16, 1.01, -0.02], undefined, Math.PI),
  ball('#2c2825', 0.012, [STOVE_X - 0.16, 1.04, -0.02]),

  box(CREAM, [1.34, 0.8, 0.54], [COUNTER_X, 0.45, 0.01]),
  box('#5b4a3a', [1.3, 0.06, 0.46], [COUNTER_X, 0.03, 0.03]),
  ...[0.71, 0.5, 0.235].flatMap((y, i) => drawer(COUNTER_X - 0.48, y, 0.32, i === 2 ? 0.3 : 0.18)),
  ...drawer(COUNTER_X - 0.12, 0.44, 0.34, 0.71),
  ...drawer(COUNTER_X + 0.24, 0.44, 0.34, 0.71),
  ...[0.71, 0.5, 0.235].flatMap((y, i) => drawer(COUNTER_X + 0.54, y, 0.2, i === 2 ? 0.3 : 0.18)),
  ...[0.71, 0.5, 0.27].flatMap((y) => [handle(COUNTER_X - 0.48, y), handle(COUNTER_X + 0.54, y)]),
  handle(COUNTER_X + 0.015, 0.6, true),
  handle(COUNTER_X + 0.105, 0.6, true),
  // Water jug
  cylinder('#3f7a52', 0.125, 0.125, 0.2, [COUNTER_X + 0.45, 0.98, 0.04], undefined, 24),
  cylinder('#f0e8d2', 0.11, 0.13, 0.06, [COUNTER_X + 0.45, 1.11, 0.04], undefined, 24),
  ring('#e7dcc0', 0.09, 0.007, [COUNTER_X + 0.45, 1.12, 0.04], undefined, Math.PI),
  cylinder('#f0e8d2', 0.012, 0.012, 0.05, [COUNTER_X + 0.45, 0.91, -0.1], [Math.PI / 2, 0, 0], 10),
  // Plates, soap and a paper roll
  ...[0, 1, 2, 3].map((i) => cylinder('#f3ead6', 0.095, 0.06, 0.012, [COUNTER_X - 0.47, 0.89 + i * 0.012, 0.08], undefined, 24)),
  turned('#e0a030', [[0, 0], [0.026, 0], [0.026, 0.09], [0.01, 0.115], [0.01, 0.135], [0, 0.135]], [COUNTER_X + 0.24, 0.88, 0.17]),
  cylinder('#f6f0e0', 0.05, 0.05, 0.22, [COUNTER_X - 0.32, 0.99, 0.17]),
]

const buildWood = () => [
  box('#dcb765', [1.38, 0.035, 0.6], [COUNTER_X, 0.8675, 0]),
  box('#7a4a2e', [2.5, 0.035, 0.28], [-0.06, 2.24, 0.18]),
  ...[-1.1, 0, 1.0].map((x) => box('#6b3f28', [0.03, 0.14, 0.2], [x, 2.16, 0.22])),
  box('#b77a45', [0.2, 0.015, 0.3], [COUNTER_X - 0.47, 0.99, 0.22], [1.35, 0, 0.05]),
]

const SHELF_Y = 2.2575
const on = (x: number, h: number, z = 0.18): Vec3 => [x, SHELF_Y + h / 2, z]

/** Boxes, tins and pots on the high shelf */
const buildShelf = () => [
  box('#c08a52', [0.36, 0.24, 0.22], on(-0.95, 0.24)),
  box('#e2c791', [0.365, 0.242, 0.04], on(-0.95, 0.243)),
  box('#a8693b', [0.3, 0.17, 0.2], on(-0.58, 0.17), [0, 0.12, 0]),
  box('#d8b277', [0.24, 0.13, 0.18], on(-0.57, 0.13).map((v, i) => (i === 1 ? v + 0.17 : v)) as Vec3, [0, -0.1, 0]),
  ...[0, 1, 2, 3, 4].map((i) => cylinder('#efe5cd', 0.11, 0.07, 0.014, [-0.23, SHELF_Y + 0.008 + i * 0.014, 0.18], undefined, 24)),
  turned('#c2432c', [[0, 0], [0.1, 0], [0.115, 0.02], [0.115, 0.13], [0.12, 0.135], [0.06, 0.16], [0, 0.165]], [0.1, SHELF_Y, 0.18]),
  ball('#2c2825', 0.014, [0.1, SHELF_Y + 0.172, 0.18]),
  ...[[0.32, '#3f7a6a'], [0.42, '#e0a030'], [0.52, '#3f7a6a']].map(([x, color]) => cylinder(color as string, 0.043, 0.043, 0.12, on(x as number, 0.12), undefined, 18)),
  ...[0.32, 0.42, 0.52].map((x) => cylinder('#f0e4c4', 0.0436, 0.0436, 0.05, on(x, 0.12), undefined, 18)),
  box('#5b8371', [0.46, 0.2, 0.22], on(0.87, 0.2)),
  box('#47695b', [0.47, 0.03, 0.23], on(0.87, 0.03).map((v, i) => (i === 1 ? v + 0.14 : v)) as Vec3),
  ...[0.75, 0.99].map((x) => box(BRASS, [0.03, 0.05, 0.01], [x, SHELF_Y + 0.15, 0.066])),
]

/** Back-window kitchen: potbelly stove, enamel range, green counter with sink, and a full high shelf. */
export function Kitchenette() {
  return (
    <group name="cabin-kitchen" position={[0, 0, 1.94]}>
      <KitMesh build={buildMetal} surface="metal" />
      <KitMesh build={buildEnamel} surface="enamel" />
      <KitMesh build={buildWood} surface="wood" />
      <KitMesh build={buildShelf} surface="matte" />
    </group>
  )
}
