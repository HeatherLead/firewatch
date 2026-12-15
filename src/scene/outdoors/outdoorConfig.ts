export interface MassifDef {
  /** Angle in radians via atan2(x, z): pi = front (-Z), pi/2 = right (+X), 0 = back (+Z) */
  angle: number
  height: number
  /** Asymmetric left & right slope widths (radians) */
  leftSpan: number
  rightSpan: number
}

export const OUTDOOR_POSITIONS = {
  wildfire: [-40.5, 2.2, 54.0] as [number, number, number],
  waterfall: [18.5, -3.6, -38.0] as [number, number, number],
  stagBluff: [11.5, -5.1, -24] as [number, number, number],
  wolfCliff: [-15.5, -4.4, -23] as [number, number, number],
  birdFlock: [-2.5, 4.2, -32] as [number, number, number],
} as const

export const LAYER_1_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.62, height: 10.2, leftSpan: 0.24, rightSpan: 0.16 },
  { angle: Math.PI + 0.34, height: 6.4, leftSpan: 0.16, rightSpan: 0.22 },
  { angle: Math.PI - 0.12, height: 5.2, leftSpan: 0.22, rightSpan: 0.18 },
  { angle: Math.PI - 0.44, height: 9.8, leftSpan: 0.18, rightSpan: 0.26 },
  { angle: Math.PI * 0.56, height: 5.8, leftSpan: 0.24, rightSpan: 0.32 },
  { angle: Math.PI * 0.25, height: 5.0, leftSpan: 0.3, rightSpan: 0.22 },
  { angle: -0.18, height: 4.8, leftSpan: 0.28, rightSpan: 0.34 },
  // -0.645 rad (wildfire sightline) intentionally stays a low valley pass
  { angle: -1.18, height: 9.6, leftSpan: 0.22, rightSpan: 0.36 },
  { angle: -Math.PI * 0.68, height: 8.8, leftSpan: 0.32, rightSpan: 0.22 },
]

export const LAYER_2_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.78, height: 16.5, leftSpan: 0.24, rightSpan: 0.18 },
  { angle: Math.PI + 0.46, height: 19.5, leftSpan: 0.22, rightSpan: 0.18 },
  { angle: Math.PI + 0.16, height: 15.0, leftSpan: 0.2, rightSpan: 0.24 },
  { angle: Math.PI - 0.18, height: 18.0, leftSpan: 0.2, rightSpan: 0.18 },
  { angle: Math.PI - 0.52, height: 22.0, leftSpan: 0.18, rightSpan: 0.28 },
  { angle: Math.PI - 0.88, height: 13.0, leftSpan: 0.26, rightSpan: 0.22 },
  { angle: 1.45, height: 10.5, leftSpan: 0.36, rightSpan: 0.26 },
  { angle: 0.35, height: 9.0, leftSpan: 0.28, rightSpan: 0.42 },
  { angle: -0.96, height: 12.5, leftSpan: 0.32, rightSpan: 0.24 },
  { angle: -0.25, height: 8.5, leftSpan: 0.28, rightSpan: 0.36 },
]

export const LAYER_3_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.65, height: 23.0, leftSpan: 0.32, rightSpan: 0.22 },
  { angle: Math.PI + 0.26, height: 25.5, leftSpan: 0.22, rightSpan: 0.2 },
  { angle: Math.PI - 0.04, height: 21.5, leftSpan: 0.22, rightSpan: 0.24 },
  { angle: Math.PI - 0.38, height: 27.0, leftSpan: 0.24, rightSpan: 0.28 },
  { angle: Math.PI - 0.72, height: 22.0, leftSpan: 0.26, rightSpan: 0.3 },
  { angle: 1.85, height: 12.0, leftSpan: 0.44, rightSpan: 0.32 },
  { angle: -0.62, height: 11.5, leftSpan: 0.36, rightSpan: 0.44 },
]
