import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CABIN_DIMS, CABIN_PALETTE } from '@/scene/cabinConfig'
import { mergeBoxes, type Box } from '@/scene/room/mergeBoxes'
import { WindowCasing } from '@/scene/room/primitives'

const FRAME = 0.05
const POST = 0.07
const SASH_RAIL = 0.036
const MUNTIN = 0.018
const SASH_DEPTH = 0.035
const PANE_COLUMNS = 2
const PANE_ROWS = 4
const FRAME_COLOR = '#7a4a2f'

/** Glazed sash hinged on its right edge: spans x in [-width, 0], y in [0, height]. */
function buildSash(width: number, height: number): THREE.BufferGeometry {
  const boxes: Box[] = [
    [-width / 2, SASH_RAIL / 2, 0, width, SASH_RAIL, SASH_DEPTH],
    [-width / 2, height - SASH_RAIL / 2, 0, width, SASH_RAIL, SASH_DEPTH],
    [-SASH_RAIL / 2, height / 2, 0, SASH_RAIL, height, SASH_DEPTH],
    [-width + SASH_RAIL / 2, height / 2, 0, SASH_RAIL, height, SASH_DEPTH],
  ]
  for (let c = 1; c < PANE_COLUMNS; c++) {
    boxes.push([(-width * c) / PANE_COLUMNS, height / 2, 0, MUNTIN, height, SASH_DEPTH * 0.7])
  }
  for (let r = 1; r < PANE_ROWS; r++) {
    boxes.push([-width / 2, (height * r) / PANE_ROWS, 0, width, MUNTIN, SASH_DEPTH * 0.7])
  }
  return mergeBoxes(boxes)
}

interface CasementWindowProps {
  width: number
  position: [number, number, number]
  /** Degrees the left and right leaves of the open half are swung outward; 0 = closed */
  openAngles: [number, number]
}

/** Front window: fixed left half, right half opened from its middle on a pair of leaves. */
export function CasementWindow({ width, position, openAngles }: CasementWindowProps) {
  const height = CABIN_DIMS.windowHeight
  const sashWidth = (width - FRAME * 2 - POST) / 2
  const sashHeight = height - FRAME * 2

  const frame = useMemo(
    () =>
      mergeBoxes([
        [0, FRAME / 2, 0, width, FRAME, 0.12],
        [0, height - FRAME / 2, 0, width, FRAME, 0.12],
        [-width / 2 + FRAME / 2, height / 2, 0, FRAME, height, 0.12],
        [width / 2 - FRAME / 2, height / 2, 0, FRAME, height, 0.12],
        [0, height / 2, 0, POST, height, 0.1],
      ]),
    [width, height],
  )
  const leafWidth = sashWidth / 2
  const sash = useMemo(() => buildSash(sashWidth, sashHeight), [sashWidth, sashHeight])
  const leaf = useMemo(() => buildSash(leafWidth, sashHeight), [leafWidth, sashHeight])

  useEffect(() => () => frame.dispose(), [frame])
  useEffect(() => () => sash.dispose(), [sash])
  useEffect(() => () => leaf.dispose(), [leaf])

  // `offset` moves the geometry (built to the left of its hinge) onto the hinge's other side
  const sashes: Array<{ hinge: [number, number, number]; angle: number; width: number; offset: number }> = [
    { hinge: [-POST / 2, FRAME, 0], angle: 0, width: sashWidth, offset: 0 },
    // The leaves hang on the outer face so they clear the frame as they swing out
    { hinge: [POST / 2, FRAME, -0.06], angle: openAngles[0], width: leafWidth, offset: leafWidth },
    { hinge: [width / 2 - FRAME, FRAME, -0.06], angle: -openAngles[1], width: leafWidth, offset: 0 },
  ]

  return (
    <group position={position}>
      <mesh position={[0, CABIN_DIMS.windowBottomY, 0.035]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.1, 0.055, 0.16]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.8} />
      </mesh>
      <WindowCasing width={width} />
      <group position={[0, CABIN_DIMS.windowBottomY, 0]}>
        <mesh geometry={frame} castShadow receiveShadow>
          <meshStandardMaterial color={FRAME_COLOR} roughness={0.82} />
        </mesh>
        {sashes.map(({ hinge, angle, width: paneWidth, offset }, idx) => (
          <group key={idx} position={hinge} rotation={[0, THREE.MathUtils.degToRad(angle), 0]}>
            <mesh geometry={idx === 0 ? sash : leaf} position={[offset, 0, 0]} castShadow>
              <meshStandardMaterial color={FRAME_COLOR} roughness={0.82} />
            </mesh>
            <mesh position={[offset - paneWidth / 2, sashHeight / 2, 0]}>
              <planeGeometry args={[paneWidth, sashHeight]} />
              <meshStandardMaterial
                color={CABIN_PALETTE.glassTint}
                transparent
                opacity={0.08}
                depthWrite={false}
                side={THREE.DoubleSide}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
