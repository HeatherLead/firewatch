/**
 * Opaque draw order, near to far, after the cabin (0). Every outdoor mesh is centered on the
 * tower, so three's distance sort would shade the whole vista before the walls that hide it.
 */
export const DRAW_ORDER = {
  foregroundPines: 1,
  falls: 2,
  ridges: 3,
  sky: 20,
} as const

export const OUTDOOR_POSITIONS = {
  wildfire: [-51.2, -1.6, 42.7] as [number, number, number],
  waterfall: [17.2, -2.4, -44.0] as [number, number, number],
  birdFlock: [-2.5, 4.2, -32] as [number, number, number],
} as const
