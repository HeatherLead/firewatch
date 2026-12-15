import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import {
  LAYER_1_MASSIFS,
  LAYER_2_MASSIFS,
  LAYER_3_MASSIFS,
  type MassifDef,
} from '@/scene/outdoors/outdoorConfig'
import {
  ridgedDetail,
  smoothMax,
  valueNoise1D,
  wrapAngleDiff,
} from '@/scene/outdoors/outdoorUtils'
import { createMountainShaderMaterial } from '@/shaders/mountainShader'

interface MountainLayersProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

interface RangeBandSpec {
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

  const slopeSteps = 4 // 0=valley foot -> multi-tiered faceted ridges -> 4=sharp crest
  const ringRadii = Array.from({ length: slopeSteps + 1 }, (_, s) =>
    THREE.MathUtils.lerp(innerRadius, crestRadius, s / slopeSteps),
  )

  const sampleCrestHeight = (angle: number) => {
    let h = floorHeight
    for (const m of massifs) {
      const d = wrapAngleDiff(angle, m.angle)
      const span = d >= 0 ? m.rightSpan : m.leftSpan
      const t = Math.abs(d) / span
      if (t < 1.35) {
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
      const slopeT = s / slopeSteps
      const spur =
        s > 0 && s < slopeSteps ? valueNoise1D(angle * (5.2 + s * 2.1) + seed + s) * 2.6 : 0
      const r = ringRadii[s] + crestWander * slopeT - Math.max(0, spur)
      const profileCurve = Math.pow(slopeT, 1.15)
      const y = THREE.MathUtils.lerp(baseY, crestY, profileCurve) + spur * 0.45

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
 * Painterly 3D Firewatch mountain ranges (~912 tris across 3 overlapping bands),
 * synced to the centralized 240s clock via mountainShader.ts.
 */
export function MountainLayers({ snapshotRef }: MountainLayersProps) {
  const nearGeo = useMemo(
    () =>
      buildMountainRangeBand({
        innerRadius: 48,
        crestRadius: 58,
        baseY: -9.0,
        floorHeight: -1.5,
        massifs: LAYER_1_MASSIFS,
        seed: 1.4,
        detailAmp: 2.6,
        segments: 128,
      }),
    [],
  )

  const midGeo = useMemo(
    () =>
      buildMountainRangeBand({
        innerRadius: 72,
        crestRadius: 88,
        baseY: -10.0,
        floorHeight: 0.5,
        massifs: LAYER_2_MASSIFS,
        seed: 4.8,
        detailAmp: 3.4,
        segments: 132,
      }),
    [],
  )

  const farGeo = useMemo(
    () =>
      buildMountainRangeBand({
        innerRadius: 104,
        crestRadius: 124,
        baseY: -11.0,
        floorHeight: 1.5,
        massifs: LAYER_3_MASSIFS,
        seed: 8.3,
        detailAmp: 3.0,
        segments: 108,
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

    SCRATCH_MIST.copy(snap.fogColor).lerp(snap.skyHorizon, 0.42)
    SCRATCH_BASE.set('#2b3b3b').lerp(snap.hemiGround, 0.35).lerp(snap.skyHorizon, 0.16)
    SCRATCH_SUNLIT.copy(snap.activeLightColor).lerp(snap.skyHorizon, 0.4)
    SCRATCH_SHADOW.set('#1e2a2d').lerp(snap.hemiGround, 0.32)
    SCRATCH_FOREST.set('#20332b').lerp(snap.hemiGround, 0.25)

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

      <mesh position={[0, -8.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[136, 40]} />
        <meshLambertMaterial color="#252c26" />
      </mesh>

      <mesh geometry={riverGeo}>
        <meshBasicMaterial color="#9bbbc9" transparent opacity={0.48} />
      </mesh>

      <mesh geometry={nearGeo} material={nearMat} />
      <mesh geometry={midGeo} material={midMat} />
      <mesh geometry={farGeo} material={farMat} />
    </group>
  )
}
