import { useEffect, useMemo } from 'react'
import { CABIN_DIMS, CABIN_PALETTE } from '@/scene/cabinConfig'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { mergeBoxes } from '@/scene/room/mergeBoxes'

interface WoodLegsProps {
  spanX: number
  spanZ: number
  height: number
  thickness?: number
  color?: string
  castShadow?: boolean
}

/** Four symmetrically placed vertical furniture legs resting on Y = 0. */
export function WoodLegs({
  spanX,
  spanZ,
  height,
  thickness = 0.055,
  color = CABIN_PALETTE.legDarkWood,
  castShadow = false,
}: WoodLegsProps) {
  const y = height / 2
  const corners: Array<[number, number]> = [
    [-spanX, -spanZ],
    [spanX, -spanZ],
    [-spanX, spanZ],
    [spanX, spanZ],
  ]

  return (
    <>
      {corners.map(([x, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow={castShadow} receiveShadow={castShadow}>
          <boxGeometry args={[thickness, height, thickness]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      ))}
    </>
  )
}

const CASING = 0.085

/** Flat boards framing an opening on the room side (+Z), with a slightly longer head board. */
export function WindowCasing({ width }: { width: number }) {
  const geometry = useMemo(() => {
    const { windowBottomY: bottom, windowTopY: top, windowHeight: h } = CABIN_DIMS
    const side = width / 2 + CASING / 2
    return mergeBoxes([
      [-side, bottom + h / 2, 0.05, CASING, h, 0.024],
      [side, bottom + h / 2, 0.05, CASING, h, 0.024],
      [0, top + CASING / 2, 0.053, width + CASING * 2 + 0.05, CASING, 0.03],
      [0, bottom - 0.065, 0.05, width + CASING * 2, 0.075, 0.024],
    ])
  }, [width])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#7a4a2f" roughness={0.7} />
    </mesh>
  )
}

interface WindowOpeningProps {
  width: number
  position: [number, number, number]
  rotation?: [number, number, number]
  castShadow?: boolean
}

const WINDOW_COLORS = {
  White: '#7a4a2f',
  Glass: CABIN_PALETTE.glassTint,
}

const WINDOW_OPACITY = {
  Glass: 0.08,
}

/**
 * Framed multi-pane lookout window assembly (Quaternius CC0 Window Large + cedar sill)
 * centered horizontally at `position` and spanning CABIN_DIMS.windowBottomY..windowTopY.
 */
export function WindowOpening({
  width,
  position,
  rotation = [0, 0, 0],
  castShadow = false,
}: WindowOpeningProps) {
  const h = CABIN_DIMS.windowHeight

  return (
    <group position={position} rotation={rotation}>
      {/* Interior cedar windowsill (supports binoculars) */}
      <mesh position={[0, CABIN_DIMS.windowBottomY, 0.035]} receiveShadow castShadow={castShadow}>
        <boxGeometry args={[width + 0.1, 0.055, 0.16]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.8} />
      </mesh>
      <WindowCasing width={width} />
      <RecoloredModel
        url="/models/furniture/window_large.glb"
        position={[0, CABIN_DIMS.windowBottomY - 0.015, 0.01]}
        scale={[(width + 0.14) / 1.832, (h + 0.04) / 1.698, 1.15]}
        materialColors={WINDOW_COLORS}
        materialOpacity={WINDOW_OPACITY}
        roughness={0.82}
        castShadow={castShadow}
      />
    </group>
  )
}
