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
  waterfall: [18.5, -5.0, -40] as [number, number, number],
  stagBluff: [11.5, -5.1, -24] as [number, number, number],
  wolfCliff: [-15.5, -4.4, -23] as [number, number, number],
  birdFlock: [-2.5, 4.2, -32] as [number, number, number],
} as const

export const LAYER_1_MASSIFS: MassifDef[] = [
  { angle: Math.PI * 0.78, height: 10.5, leftSpan: 0.38, rightSpan: 0.24 },
  { angle: Math.PI * 0.56, height: 4.8, leftSpan: 0.26, rightSpan: 0.35 },
  { angle: Math.PI * 0.25, height: 4.5, leftSpan: 0.32, rightSpan: 0.22 },
  { angle: -0.18, height: 4.5, leftSpan: 0.28, rightSpan: 0.34 },
  // -0.645 rad (wildfire sightline) intentionally stays a low valley pass
  { angle: -1.18, height: 9.5, leftSpan: 0.24, rightSpan: 0.42 },
  { angle: -Math.PI * 0.68, height: 9.2, leftSpan: 0.36, rightSpan: 0.26 },
]

export const LAYER_2_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.38, height: 21.0, leftSpan: 0.44, rightSpan: 0.25 },
  { angle: Math.PI + 0.72, height: 15.5, leftSpan: 0.3, rightSpan: 0.4 },
  { angle: Math.PI - 0.34, height: 23.0, leftSpan: 0.24, rightSpan: 0.48 },
  { angle: Math.PI - 0.85, height: 11.5, leftSpan: 0.38, rightSpan: 0.28 },
  { angle: 1.45, height: 8.5, leftSpan: 0.42, rightSpan: 0.28 },
  { angle: 0.35, height: 8.0, leftSpan: 0.3, rightSpan: 0.46 },
  { angle: -0.96, height: 12.0, leftSpan: 0.36, rightSpan: 0.26 },
  { angle: -0.25, height: 7.5, leftSpan: 0.28, rightSpan: 0.38 },
]

export const LAYER_3_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.14, height: 24.0, leftSpan: 0.45, rightSpan: 0.28 },
  { angle: Math.PI - 0.56, height: 26.0, leftSpan: 0.32, rightSpan: 0.52 },
  { angle: 1.85, height: 10.5, leftSpan: 0.46, rightSpan: 0.32 },
  { angle: -0.62, height: 10.5, leftSpan: 0.38, rightSpan: 0.48 },
]
