import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { createMountainShaderMaterial } from '@/shaders/mountainShader'

interface MountainLayersProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

interface MassifDef {
  /** Angle in radians via atan2(x, z): pi = front (-Z), pi/2 = right (+X), 0 = back (+Z) */
  angle: number
  height: number
  /** Asymmetric left & right slope widths (radians) */
  leftSpan: number
  rightSpan: number
}

function wrapAngleDiff(a: number, b: number): number {
  let d = a - b
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return d
}

/** Polynomial smooth maximum so mountain massifs merge into connected chains with natural saddles. */
function smoothMax(a: number, b: number, k = 3.2): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + h * h * k * 0.25
}

/** Deterministic 1D value noise for organic ridge asymmetry (not periodic sine waves). */
function hash1(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function valueNoise1D(x: number): number {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return THREE.MathUtils.lerp(hash1(i), hash1(i + 1), u) * 2 - 1
}

function ridgedDetail(angle: number, seed: number): number {
  const warp = valueNoise1D(angle * 2.3 + seed) * 0.45
  const a = angle + warp
  const o1 = 1 - Math.abs(valueNoise1D(a * 4.5 + seed * 1.7))
  const o2 = 1 - Math.abs(valueNoise1D(a * 9.5 + seed * 3.1))
  return o1 * 0.68 + o2 * 0.32
}

/**
 * Connected asymmetrical mountain massifs per layer:
 * - Layer 1 (nearer foothills): frames deep front-center & left-wildfire valleys
 * - Layer 2 (main alpine range): 2-3 broad asymmetrical formations per vista with open passes
 * - Layer 3 (distant pale backdrop): lighter far peaks behind key saddles
 */
const LAYER_1_MASSIFS: MassifDef[] = [
  { angle: Math.PI * 0.78, height: 10.5, leftSpan: 0.38, rightSpan: 0.24 },
  { angle: Math.PI * 0.56, height: 4.8, leftSpan: 0.26, rightSpan: 0.35 },
  { angle: Math.PI * 0.25, height: 4.5, leftSpan: 0.32, rightSpan: 0.22 },
  { angle: -0.18, height: 4.5, leftSpan: 0.28, rightSpan: 0.34 },
  // -0.645 rad (wildfire sightline) intentionally stays a low valley pass
  { angle: -1.18, height: 9.5, leftSpan: 0.24, rightSpan: 0.42 },
  { angle: -Math.PI * 0.68, height: 9.2, leftSpan: 0.36, rightSpan: 0.26 },
]

const LAYER_2_MASSIFS: MassifDef[] = [
  // Front-left connected range (asymmetric main massif + shoulder)
  { angle: Math.PI + 0.38, height: 21.0, leftSpan: 0.44, rightSpan: 0.25 },
  { angle: Math.PI + 0.72, height: 15.5, leftSpan: 0.3, rightSpan: 0.4 },
  // Front-right connected range (tallest peak off-center, leaving front center open saddle)
  { angle: Math.PI - 0.34, height: 23.0, leftSpan: 0.24, rightSpan: 0.48 },
  { angle: Math.PI - 0.85, height: 11.5, leftSpan: 0.38, rightSpan: 0.28 },
  // Right & Back vistas (low gentle hills just peeking above tree line)
  { angle: 1.45, height: 8.5, leftSpan: 0.42, rightSpan: 0.28 },
  { angle: 0.35, height: 8.0, leftSpan: 0.3, rightSpan: 0.46 },
  // Left-back canyon range framing the wildfire plume
  { angle: -0.96, height: 12.0, leftSpan: 0.36, rightSpan: 0.26 },
  { angle: -0.25, height: 7.5, leftSpan: 0.28, rightSpan: 0.38 },
]

const LAYER_3_MASSIFS: MassifDef[] = [
  { angle: Math.PI + 0.14, height: 24.0, leftSpan: 0.45, rightSpan: 0.28 },
  { angle: Math.PI - 0.56, height: 26.0, leftSpan: 0.32, rightSpan: 0.52 },
  { angle: 1.85, height: 10.5, leftSpan: 0.46, rightSpan: 0.32 },
  { angle: -0.62, height: 10.5, leftSpan: 0.38, rightSpan: 0.48 },
]

interface RangeBandSpec {
  id: string
  innerRadius: number
  crestRadius: number
  baseY: number
  floorHeight: number
  massifs: MassifDef[]
  seed: number
  detailAmp: number
  segments: number
}

function buildMountainRangeBand(spec: RangeBandSpec): THREE.BufferGeometry {
  const {
    innerRadius,
    crestRadius,
    baseY,
    floorHeight,
    massifs,
    seed,
    detailAmp,
    segments,
  } = spec

  const slopeSteps = 2 // 0=valley foot -> 1=mid faceted spur -> 2=sharp ridgeline crest
  const ringRadii = [
    innerRadius,
    THREE.MathUtils.lerp(innerRadius, crestRadius, 0.48),
    crestRadius,
  ]

  const sampleCrestHeight = (angle: number) => {
    let h = floorHeight
    for (const m of massifs) {
      const d = wrapAngleDiff(angle, m.angle)
      const span = d >= 0 ? m.rightSpan : m.leftSpan
      const t = Math.abs(d) / span
      if (t < 1.35) {
        // Concave alpine ridge profile
        const shape = Math.pow(Math.max(0, 1 - t / 1.35), 1.4)
        h = smoothMax(h, floorHeight + m.height * shape, 3.6)
      }
    }
    const ridgeNoise = ridgedDetail(angle, seed)
    return h + (ridgeNoise - 0.45) * detailAmp * Math.max(0.25, h / 24)
  }

  const grid: Array<Array<[number, number, number]>> = []

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const crestY = sampleCrestHeight(angle)
    const crestWander = valueNoise1D(angle * 3.8 + seed) * 3.8
    const ringPoints: Array<[number, number, number]> = []

    for (let s = 0; s <= slopeSteps; s++) {
      const slopeT = s / slopeSteps // 0..1 from foothill to crest
      const spur =
        s === 1 ? valueNoise1D(angle * 6.4 + seed) * 2.8 : 0
      const r = ringRadii[s] + crestWander * slopeT - Math.max(0, spur)
      const profileCurve = Math.pow(slopeT, 1.2)
      const y = THREE.MathUtils.lerp(baseY, crestY, profileCurve) + spur * 0.4

      ringPoints.push([Math.sin(angle) * r, y, Math.cos(angle) * r])
    }
    grid.push(ringPoints)
  }

  const positions: number[] = []
  for (let i = 0; i < segments; i++) {
    for (let s = 0; s < slopeSteps; s++) {
      const a = grid[i][s]
      const b = grid[i + 1][s]
      const c = grid[i][s + 1]
      const d = grid[i + 1][s + 1]

      // Facing inward toward cabin origin
      positions.push(...a, ...c, ...d)
      positions.push(...a, ...d, ...b)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  return geo
}

function buildWindingRiverGeometry(): THREE.BufferGeometry {
  const segments = 24
  const positions: number[] = []
  const y = -7.95

  for (let i = 0; i < segments; i++) {
    const t0 = i / segments
    const t1 = (i + 1) / segments
    const z0 = THREE.MathUtils.lerp(-14, -46, t0)
    const z1 = THREE.MathUtils.lerp(-14, -46, t1)
    const cx0 = -2.2 + Math.sin(t0 * Math.PI * 2.4) * 3.8
    const cx1 = -2.2 + Math.sin(t1 * Math.PI * 2.4) * 3.8
    const w0 = 1.1 + t0 * 1.3
    const w1 = 1.1 + t1 * 1.3

    positions.push(cx0 - w0, y, z0, cx0 + w0, y, z0, cx1 + w1, y, z1)
    positions.push(cx0 - w0, y, z0, cx1 + w1, y, z1, cx1 - w1, y, z1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  return geo
}

const SCRATCH_MIST = new THREE.Color()
const SCRATCH_BASE = new THREE.Color()
const SCRATCH_SUNLIT = new THREE.Color()
const SCRATCH_SHADOW = new THREE.Color()
const SCRATCH_FOREST = new THREE.Color()

/**
 * Painterly 3D Firewatch mountain ranges:
 * - 3 overlapping connected mountain bands with asymmetrical peaks, sharp ridges & deep valleys
 * - Custom atmospheric perspective shader responding to the 240s day/night lighting
 * - Valley basin, winding river, and tower support stilts
 */
export function MountainLayers({ snapshotRef }: MountainLayersProps) {
  const nearGeo = useMemo(
    () =>
      buildMountainRangeBand({
        id: 'near-range',
        innerRadius: 48,
        crestRadius: 58,
        baseY: -9.0,
        floorHeight: -1.5,
        massifs: LAYER_1_MASSIFS,
        seed: 1.4,
        detailAmp: 1.8,
        segments: 76,
      }),
    [],
  )

  const midGeo = useMemo(
    () =>
      buildMountainRangeBand({
        id: 'mid-range',
        innerRadius: 72,
        crestRadius: 88,
        baseY: -10.0,
        floorHeight: 0.5,
        massifs: LAYER_2_MASSIFS,
        seed: 4.8,
        detailAmp: 2.8,
        segments: 84,
      }),
    [],
  )

  const farGeo = useMemo(
    () =>
      buildMountainRangeBand({
        id: 'far-range',
        innerRadius: 104,
        crestRadius: 124,
        baseY: -11.0,
        floorHeight: 1.5,
        massifs: LAYER_3_MASSIFS,
        seed: 8.3,
        detailAmp: 2.4,
        segments: 68,
      }),
    [],
  )

  const riverGeo = useMemo(() => buildWindingRiverGeometry(), [])

  const nearMat = useMemo(() => createMountainShaderMaterial(0.0, 1.0), [])
  const midMat = useMemo(() => createMountainShaderMaterial(0.48, 0.8), [])
  const farMat = useMemo(() => createMountainShaderMaterial(0.92, 0.45), [])

  useEffect(() => {
    return () => {
      nearGeo.dispose()
      midGeo.dispose()
      farGeo.dispose()
      riverGeo.dispose()
      nearMat.dispose()
      midMat.dispose()
      farMat.dispose()
    }
  }, [nearGeo, midGeo, farGeo, riverGeo, nearMat, midMat, farMat])

  useFrame(() => {
    const snap = snapshotRef.current

    // Blend painterly palette cleanly with current time of day
    SCRATCH_MIST.copy(snap.fogColor).lerp(snap.skyHorizon, 0.35)
    SCRATCH_BASE.copy(snap.hemiSky).lerp(snap.hemiGround, 0.62)
    SCRATCH_SUNLIT.copy(snap.activeLightColor).lerp(snap.skyHorizon, 0.25)
    SCRATCH_SHADOW.copy(snap.hemiGround).multiplyScalar(0.78)
    SCRATCH_FOREST.set('#20332b').lerp(snap.hemiGround, 0.48)

    const layers = [
      { mat: nearMat, hazeShift: 0.0 },
      { mat: midMat, hazeShift: 0.28 },
      { mat: farMat, hazeShift: 0.56 },
    ]

    for (const { mat, hazeShift } of layers) {
      const u = mat.uniforms
      u.uSunDir.value.copy(snap.activeLightDir)
      u.uMistColor.value.copy(SCRATCH_MIST)
      u.uBaseColor.value.copy(SCRATCH_BASE).lerp(SCRATCH_MIST, hazeShift)
      u.uSunlitColor.value.copy(SCRATCH_SUNLIT).lerp(SCRATCH_MIST, hazeShift * 0.7)
      u.uShadowColor.value.copy(SCRATCH_SHADOW).lerp(SCRATCH_MIST, hazeShift * 0.85)
      u.uForestColor.value.copy(SCRATCH_FOREST).lerp(SCRATCH_MIST, hazeShift * 0.8)
    }
  })

  return (
    <group name="mountain-layers">
      {/* Tower support stilts */}
      {[
        [-3.0, -2.5],
        [3.0, -2.5],
        [-3.0, 2.5],
        [3.0, 2.5],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, -3.5, z]}>
          <boxGeometry args={[0.24, 7.0, 0.24]} />
          <meshLambertMaterial color="#361e14" />
        </mesh>
      ))}

      {/* Valley basin floor */}
      <mesh position={[0, -8.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[136, 40]} />
        <meshLambertMaterial color="#252c26" />
      </mesh>

      {/* Winding valley river */}
      <mesh geometry={riverGeo}>
        <meshBasicMaterial color="#d8b9a6" transparent opacity={0.45} />
      </mesh>

      {/* Three overlapping painterly 3D mountain ranges */}
      <mesh geometry={nearGeo} material={nearMat} />
      <mesh geometry={midGeo} material={midMat} />
      <mesh geometry={farGeo} material={farMat} />
    </group>
  )
}
