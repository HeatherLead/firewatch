/**
 * Shared layout dimensions, Firewatch color palette, and coordinate helpers
 * for the Lookout Cabin scene.
 */

export const CABIN_DIMS = {
  width: 5.4,
  depth: 4.5,
  height: 2.75,
  wallT: 0.08,
  windowBottomY: 1.01,
  windowTopY: 2.16,
  windowHeight: 1.15,
  propScale: 0.68,
} as const

export const CABIN_PALETTE = {
  floorWood: '#583424',
  plankSeam: '#3c2217',
  ceilingWood: '#45271b',
  rafterWood: '#381f15',
  wallWood: '#73432e',
  wallWoodAlt: '#6b3e2a',
  wallBackWood: '#673b28',
  trimWood: '#4e2c1d',
  mullionWood: '#452619',
  doorLeaf: '#5f3522',
  deskTop: '#6e3e27',
  deskApron: '#522c1b',
  darkWood: '#4a2819',
  legDarkWood: '#432518',
  rugRust: '#7b3c29',
  brass: '#c99b49',
  cork: '#b98350',
  parchment: '#f5e6ca',
  mapPaper: '#e6d2ae',
  mapContour: '#8fa17a',
  sageFabric: '#435749',
  sageFabricLight: '#4c6252',
  blanketRust: '#c4512b',
  creamEnamel: '#e6dcc8',
  counterBase: '#dfd4be',
  counterTop: '#cbb98a',
  ironDark: '#2b2f31',
  glassTint: '#ffe9cc',
} as const

export const STATION_POSITIONS = {
  desk: [-1.86, 0, -1.94] as [number, number, number],
  chair: [-1.78, 0, -1.0] as [number, number, number],
  pinboard: [-2.68, 1.48, -1.06] as [number, number, number],
  experienceMap: [-0.07, 1.54, -2.23] as [number, number, number],
  projectBooks: [-1.38, 0.728, -2.04] as [number, number, number],
  deskLamp: [-1.14, 0.728, -2.04] as [number, number, number],
  contactDesk: [-2.08, 0.728, -1.86] as [number, number, number],
  couch: [0.12, 0, -1.86] as [number, number, number],
  bed: [2.14, 0, 1.22] as [number, number, number],
  doorSideChair: [2.24, 0, -0.45] as [number, number, number],
  centerTable: [0, 0, 0.05] as [number, number, number],
} as const

export interface Segment2D {
  mx: number
  my: number
  length: number
  angle: number
}

/**
 * Computes midpoint, length, and Z-rotation angle for a 2D line segment
 * (used by Pinboard connecting strings and Experience Map route lines).
 */
export function computeSegment2D(a: [number, number], b: [number, number]): Segment2D {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  return {
    mx: (a[0] + b[0]) / 2,
    my: (a[1] + b[1]) / 2,
    length: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx),
  }
}
