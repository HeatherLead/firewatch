import { useMemo } from 'react'
import { computeSegmentTransform3D } from '@/scene/outdoors/outdoorUtils'

const POLE_POSITIONS: Array<[number, number, number]> = [
  [8.2, -5.8, -14.5],
  [14.2, -6.5, -24.5],
  [21.0, -7.1, -35.0],
]

/** Wooden utility poles and connecting overhead lines descending into the valley. */
export function UtilityLine() {
  const cables = useMemo(
    () =>
      POLE_POSITIONS.slice(0, -1).map((a, idx) => {
        const b = POLE_POSITIONS[idx + 1]
        return computeSegmentTransform3D(
          [a[0], a[1] + 2.85, a[2]],
          [b[0], b[1] + 2.85, b[2]],
        )
      }),
    [],
  )

  return (
    <group name="utility-poles">
      {POLE_POSITIONS.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 3.2, 6]} />
            <meshLambertMaterial color="#2c1d18" />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <boxGeometry args={[0.85, 0.07, 0.07]} />
            <meshLambertMaterial color="#2c1d18" />
          </mesh>
        </group>
      ))}
      {cables.map((c, idx) => (
        <mesh key={idx} position={c.midpoint} rotation={c.rotation}>
          <cylinderGeometry args={[0.018, 0.018, c.length, 4]} />
          <meshBasicMaterial color="#241a22" />
        </mesh>
      ))}
    </group>
  )
}
