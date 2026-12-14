import { UtilityLine } from '@/scene/outdoors/UtilityLine'
import { Waterfall } from '@/scene/outdoors/Waterfall'

const VALLEY_ROCKS: Array<{ pos: [number, number, number]; size: number }> = [
  { pos: [-5.5, -7.8, -18], size: 1.5 },
  { pos: [6.0, -7.9, -29], size: 2.0 },
  { pos: [-18.0, -7.2, -32], size: 2.4 },
]

/** Composition root for outdoor landmarks: cascading waterfall, utility line, and rocks. */
export function OutdoorsObjects() {
  return (
    <group name="outdoors-objects">
      <Waterfall />
      <UtilityLine />
      {VALLEY_ROCKS.map((rock, idx) => (
        <mesh key={idx} position={rock.pos}>
          <dodecahedronGeometry args={[rock.size, 0]} />
          <meshLambertMaterial color="#2d2630" flatShading />
        </mesh>
      ))}
    </group>
  )
}
