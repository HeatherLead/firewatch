import * as THREE from 'three'
import { DRAW_ORDER } from '@/scene/outdoors/outdoorConfig'
import { PineBatch, type PinePlacement } from '@/scene/outdoors/PineBatch'
import { sampleValleyHeight, seededRandom } from '@/scene/outdoors/outdoorUtils'
import { TreeCards } from '@/scene/outdoors/TreeCards'
import { uprightVisible } from '@/scene/outdoors/visibility'
import type { PineShape } from '@/shaders/foliageShader'
import { SEATED_CAMERA_POSITION } from '@/content/cameraPresets'

const FULL_PINE: PineShape = { tiers: 16, boughs: 7, seed: 40, trunk: 0.13, taper: 0.8 }
const SPIRE_PINE: PineShape = { tiers: 17, boughs: 6, seed: 90, trunk: 0.09, taper: 1.0 }

/**
 * Highest elevation (deg) a foreground pine may reach at each bearing from the chair.
 * Tall at the window edges to frame the view, low across the middle and in front of the falls.
 */
const SKYLINE: Array<[bearing: number, elevation: number]> = [
  [-180, 7],
  // Gap in front of the wildfire
  [-150, 9],
  [-141, -4],
  [-122, -4],
  [-113, 11],
  [-40, 14],
  [-27, 12],
  [-21, 4],
  [-14, -2],
  [-3, -5],
  [3, -2],
  [12, 0.5],
  [18, -1.5],
  [19.5, -8],
  [28, -8],
  [34, 3],
  [42, 7],
  [180, 7],
]

function skylineAt(bearing: number): number {
  for (let i = 1; i < SKYLINE.length; i++) {
    const [b1, e1] = SKYLINE[i]
    const [b0, e0] = SKYLINE[i - 1]
    if (bearing <= b1) return THREE.MathUtils.lerp(e0, e1, (bearing - b0) / (b1 - b0))
  }
  return SKYLINE[SKYLINE.length - 1][1]
}

function scatterForeground(
  count: number,
  seed: number,
  slenderness: number,
  minRadius: number,
  maxRadius: number,
  keepMeadowOpen = false,
): PinePlacement[] {
  const [eyeX, eyeY, eyeZ] = SEATED_CAMERA_POSITION
  const result: PinePlacement[] = []
  for (let i = 0; result.length < count && i < count * 6; i++) {
    const s = seed + i * 11
    const angle = seededRandom(s) * Math.PI * 2
    const r = THREE.MathUtils.lerp(minRadius, maxRadius, seededRandom(s + 1))
    const x = Math.sin(angle) * r
    const z = -Math.cos(angle) * r

    const bearing = THREE.MathUtils.radToDeg(Math.atan2(x - eyeX, -(z - eyeZ)))
    if (keepMeadowOpen && bearing > -52 && bearing < -5) continue
    const dist = Math.hypot(x - eyeX, z - eyeZ)
    const y = sampleValleyHeight(x, z) - 0.3
    const ceiling = eyeY + Math.tan(THREE.MathUtils.degToRad(skylineAt(bearing))) * dist
    const wanted = 8 + seededRandom(s + 2) * 6
    const height = Math.min(wanted, (ceiling - y) * (0.72 + seededRandom(s + 3) * 0.28))
    if (height < 4) continue

    result.push({
      x,
      y,
      z,
      height,
      radius: height * slenderness * (0.85 + seededRandom(s + 4) * 0.35),
      // Facing the tower; only noticeable on the flat cards
      rotY: Math.atan2(-x, -z),
    })
  }
  // Filtered last, so the trees that remain stand exactly where they always did
  return result.filter((tree) => uprightVisible(tree.x, tree.y, tree.z, tree.height, tree.height * 0.25))
}

const FULL_PLACEMENTS = scatterForeground(18, 500, 0.2, 13, 24)
const SPIRE_PLACEMENTS = scatterForeground(20, 1900, 0.15, 13, 24)
const CARD_PLACEMENTS = scatterForeground(520, 4300, 0.2, 24, 44, true)

/** Dark foreground pines framing the vista: modeled within 24 m of the tower, drawn cards beyond. */
export function BigTrees() {
  return (
    <group name="big-trees">
      <PineBatch placements={FULL_PLACEMENTS} shape={FULL_PINE} depthRange={[0, 0.15]} distRange={[12, 44]} renderOrder={DRAW_ORDER.foregroundPines} />
      <PineBatch placements={SPIRE_PLACEMENTS} shape={SPIRE_PINE} depthRange={[0.01, 0.17]} distRange={[12, 44]} renderOrder={DRAW_ORDER.foregroundPines} />
      <TreeCards
        placements={CARD_PLACEMENTS}
        depthRange={[0.03, 0.15]}
        distRange={[22, 44]}
        renderOrder={DRAW_ORDER.foregroundPines}
      />
    </group>
  )
}
