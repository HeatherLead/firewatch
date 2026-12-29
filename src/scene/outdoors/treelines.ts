import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fallsClearing } from '@/scene/outdoors/fallsCliff'
import { meadowClearing } from '@/scene/outdoors/river'
import { NEAR_RIDGE, sampleRidge, WOODED_HILLS, type RidgeRange } from '@/scene/outdoors/ridges'
import { uprightVisible } from '@/scene/outdoors/visibility'
import { TREELINE_FILL } from '@/shaders/treeArt'

interface TreelineRow {
  range: RidgeRange
  /** 0 = foot of the range, 1 = crest */
  slope: number
  /** World height of the tallest trees */
  height: number
  /** Position on the atmosphere depth ramp */
  tone: number
}

function stackRows(range: RidgeRange, count: number, slopes: [number, number], heights: [number, number], tones: [number, number]): TreelineRow[] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    return {
      range,
      slope: THREE.MathUtils.lerp(...slopes, t),
      height: THREE.MathUtils.lerp(...heights, t) * (i % 2 === 0 ? 1.12 : 0.92),
      tone: THREE.MathUtils.lerp(...tones, t),
    }
  })
}

/** Rows of drawn forest stacked up the two nearest ranges, each paler than the one in front. */
const TREELINE_ROWS: TreelineRow[] = [
  ...stackRows(NEAR_RIDGE, 7, [0.2, 1], [6.6, 5.2], [0.12, 0.28]),
  ...stackRows(WOODED_HILLS, 9, [0.2, 1], [5, 3], [0.31, 0.5]),
]

const SEGMENTS = 180
const TEXTURE_ASPECT = 8

function buildRow(row: TreelineRow, index: number): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const tones: number[] = []
  const indices: number[] = []
  const shown: boolean[] = []
  const p = new THREE.Vector3()

  const cardHeight = row.height / (1 - TREELINE_FILL)
  const radius = THREE.MathUtils.lerp(row.range.innerRadius, row.range.crestRadius, row.slope)
  const repeats = Math.round((Math.PI * 2 * radius) / (cardHeight * TEXTURE_ASPECT))

  for (let i = 0; i <= SEGMENTS; i++) {
    const bearing = (i / SEGMENTS) * Math.PI * 2 - Math.PI
    sampleRidge(row.range, bearing, row.slope, p)
    const open = Math.max(
      meadowClearing(bearing, row.range === WOODED_HILLS ? row.slope : 0),
      fallsClearing(bearing, radius) * 0.6,
    )
    // Sunk into the ground at clearings, or behind a cabin wall
    shown.push(open < 0.98 && uprightVisible(p.x, p.y, p.z, row.height, (Math.PI * radius) / SEGMENTS))
    const bottom = p.y - cardHeight * TREELINE_FILL - open * (cardHeight + 1)
    for (const v of [0, 1]) {
      positions.push(p.x, bottom + v * cardHeight, p.z)
      uvs.push((i / SEGMENTS) * repeats + index * 0.37, v)
      tones.push(row.tone)
    }
  }
  for (let i = 0; i < SEGMENTS; i++) {
    if (!shown[i] && !shown[i + 1]) continue
    const a = i * 2
    indices.push(a, a + 2, a + 3, a, a + 3, a + 1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('aTone', new THREE.Float32BufferAttribute(tones, 1))
  geo.setIndex(indices)
  return geo
}

/** All rows on one range as a single geometry, nearest row first. */
export function buildTreelineGeometry(range: RidgeRange): THREE.BufferGeometry {
  const rows = TREELINE_ROWS.map((row, i) => ({ row, i })).filter(({ row }) => row.range === range)
  const parts = rows.map(({ row, i }) => buildRow(row, i))
  const merged = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return merged
}
