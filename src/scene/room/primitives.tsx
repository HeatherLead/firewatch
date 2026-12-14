import { CABIN_DIMS, CABIN_PALETTE } from '@/scene/cabinConfig'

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

interface WindowOpeningProps {
  width: number
  position: [number, number, number]
  rotation?: [number, number, number]
  castShadow?: boolean
}

/**
 * Reusable 2-pane lookout window assembly (sill, lintel, center mullion, and glass tint)
 * centered horizontally at `position` and spanning Y: [1.01, 2.16].
 */
export function WindowOpening({
  width,
  position,
  rotation = [0, 0, 0],
  castShadow = false,
}: WindowOpeningProps) {
  const midY = (CABIN_DIMS.windowBottomY + CABIN_DIMS.windowTopY) / 2
  const h = CABIN_DIMS.windowHeight

  return (
    <group position={position} rotation={rotation}>
      {/* Sill */}
      <mesh position={[0, CABIN_DIMS.windowBottomY, 0.03]} receiveShadow castShadow={castShadow}>
        <boxGeometry args={[width + 0.08, 0.05, 0.15]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.8} />
      </mesh>
      {/* Lintel */}
      <mesh position={[0, CABIN_DIMS.windowTopY, 0.02]}>
        <boxGeometry args={[width + 0.08, 0.05, 0.14]} />
        <meshStandardMaterial color={CABIN_PALETTE.trimWood} roughness={0.8} />
      </mesh>
      {/* Center vertical mullion */}
      <mesh position={[0, midY, 0.01]} castShadow={castShadow}>
        <boxGeometry args={[0.048, h - 0.01, 0.055]} />
        <meshStandardMaterial color={CABIN_PALETTE.mullionWood} roughness={0.82} />
      </mesh>
      {/* Lightweight glass tint */}
      <mesh position={[0, midY, 0]}>
        <planeGeometry args={[width, h]} />
        <meshBasicMaterial color={CABIN_PALETTE.glassTint} transparent opacity={0.04} depthWrite={false} />
      </mesh>
    </group>
  )
}
