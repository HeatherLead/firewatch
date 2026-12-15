import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import {
  LAYER_1_MASSIFS,
  LAYER_2_MASSIFS,
  type MassifDef,
} from '@/scene/outdoors/outdoorConfig'
import {
  ridgedDetail,
  sampleStreamCenterX,
  sampleValleyHeight,
  smoothMax,
  valueNoise1D,
  wrapAngleDiff,
} from '@/scene/outdoors/outdoorUtils'
import {
  createMountainShaderMaterial,
  updateMountainShaderUniforms,
} from '@/shaders/mountainShader'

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

  const slopeSteps = 3 // 0=valley foot -> broad mountain shoulders -> 3=sweeping crest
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
        const shape = Math.pow(Math.max(0, 1 - t / 1.35), 1.35)
        h = smoothMax(h, floorHeight + m.height * shape, 3.8)
      }
    }
    const ridgeNoise = ridgedDetail(angle * 0.72, seed)
    return h + (ridgeNoise - 0.45) * detailAmp * Math.max(0.25, h / 22)
  }

  const cols = slopeSteps + 1
  const positions: number[] = []
  const indices: number[] = []

  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const crestY = sampleCrestHeight(angle)
    const crestWander = valueNoise1D(angle * 2.4 + seed) * 2.6

    for (let s = 0; s < cols; s++) {
      const slopeT = s / slopeSteps
      const spur =
        s > 0 && s < slopeSteps ? valueNoise1D(angle * (3.2 + s * 1.1) + seed + s) * 1.3 : 0
      const r = ringRadii[s] + crestWander * slopeT - Math.max(0, spur)
      const profileCurve = Math.pow(slopeT, 1.12)
      const y = THREE.MathUtils.lerp(baseY, crestY, profileCurve) + spur * 0.25

      positions.push(Math.sin(angle) * r, y, Math.cos(angle) * r)
    }
  }

  for (let i = 0; i < segments; i++) {
    const nextI = (i + 1) % segments
    for (let s = 0; s < slopeSteps; s++) {
      const a = i * cols + s
      const b = nextI * cols + s
      const c = i * cols + s + 1
      const d = nextI * cols + s + 1

      indices.push(a, c, d, a, d, b)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildRollingValleyTerrainGeometry(): THREE.BufferGeometry {
  const angularSegs = 72
  const ringRadii = [2, 8, 14, 21, 29, 37, 45, 53, 62]
  const cols = ringRadii.length
  const positions: number[] = []
  const indices: number[] = []

  for (let i = 0; i < angularSegs; i++) {
    const angle = (i / angularSegs) * Math.PI * 2
    for (let rIdx = 0; rIdx < cols; rIdx++) {
      const r = ringRadii[rIdx]
      const x = Math.sin(angle) * r
      const z = Math.cos(angle) * r
      positions.push(x, sampleValleyHeight(x, z), z)
    }
  }

  for (let i = 0; i < angularSegs; i++) {
    const nextI = (i + 1) % angularSegs
    for (let s = 0; s < cols - 1; s++) {
      const a = i * cols + s
      const b = nextI * cols + s
      const c = i * cols + s + 1
      const d = nextI * cols + s + 1
      indices.push(a, c, d, a, d, b)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildWindingRiverGeometry(): THREE.BufferGeometry {
  const segments = 24
  const positions: number[] = []
  const y = -7.88

  for (let i = 0; i < segments; i++) {
    const t0 = i / segments
    const t1 = (i + 1) / segments
    const z0 = THREE.MathUtils.lerp(-14, -45.5, t0)
    const z1 = THREE.MathUtils.lerp(-14, -45.5, t1)
    const cx0 = sampleStreamCenterX(z0)
    const cx1 = sampleStreamCenterX(z1)
    const w0 = 1.05 + t0 * 1.25
    const w1 = 1.05 + t1 * 1.25

    positions.push(cx0 - w0, y, z0, cx0 + w0, y, z0, cx1 + w1, y, z1)
    positions.push(cx0 - w0, y, z0, cx1 + w1, y, z1, cx1 - w1, y, z1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  return geo
}

/**
 * Painterly 3D Firewatch mountain ranges (~912 tris across 3 overlapping bands),
 * synced to the centralized 240s clock via mountainShader.ts.
 */
export function MountainLayers({ snapshotRef }: MountainLayersProps) {
  const terrainGeo = useMemo(() => buildRollingValleyTerrainGeometry(), [])

  const nearGeo = useMemo(
    () =>
      buildMountainRangeBand({
        innerRadius: 46,
        crestRadius: 60,
        baseY: -9.5,
        floorHeight: -1.4,
        massifs: LAYER_1_MASSIFS,
        seed: 1.4,
        detailAmp: 1.25,
        segments: 112,
      }),
    [],
  )

  const farGeo = useMemo(
    () =>
      buildMountainRangeBand({
        innerRadius: 84,
        crestRadius: 116,
        baseY: -11.5,
        floorHeight: 1.8,
        massifs: LAYER_2_MASSIFS,
        seed: 8.3,
        detailAmp: 1.65,
        segments: 112,
      }),
    [],
  )

  const riverGeo = useMemo(() => buildWindingRiverGeometry(), [])

  const terrainMat = useMemo(() => createMountainShaderMaterial(-0.15, 0.65), [])
  const nearMat = useMemo(() => createMountainShaderMaterial(0.0, 0.88), [])
  const farMat = useMemo(() => createMountainShaderMaterial(0.86, 0.45), [])

  useEffect(() => {
    return () => {
      terrainGeo.dispose()
      nearGeo.dispose()
      farGeo.dispose()
      riverGeo.dispose()
      terrainMat.dispose()
      nearMat.dispose()
      farMat.dispose()
    }
  }, [terrainGeo, nearGeo, farGeo, riverGeo, terrainMat, nearMat, farMat])

  useFrame(() => {
    const snap = snapshotRef.current
    updateMountainShaderUniforms(terrainMat, 0.0, snap)
    updateMountainShaderUniforms(nearMat, 0.08, snap)
    updateMountainShaderUniforms(farMat, 0.56, snap)
  })

  return (
    <group name="mountain-layers">
      {[
        [-3.0, -2.5],
        [3.0, -2.5],
        [-3.0, 2.5],
        [3.0, 2.5],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, -3.8, z]}>
          <boxGeometry args={[0.24, 7.6, 0.24]} />
          <meshLambertMaterial color="#361e14" />
        </mesh>
      ))}

      <mesh position={[0, -12.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[142, 32]} />
        <meshLambertMaterial color="#1f2524" />
      </mesh>

      <mesh geometry={terrainGeo} material={terrainMat} />

      <mesh geometry={riverGeo}>
        <meshBasicMaterial color="#9bbbc9" transparent opacity={0.42} />
      </mesh>

      <mesh geometry={nearGeo} material={nearMat} />
      <mesh geometry={farGeo} material={farMat} />
    </group>
  )
}
