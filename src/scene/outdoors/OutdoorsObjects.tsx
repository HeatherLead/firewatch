import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { UtilityLine } from '@/scene/outdoors/UtilityLine'
import { Waterfall } from '@/scene/outdoors/Waterfall'

const ROCK_COLORS = {
  dirt: '#2d2630',
  grass: '#3b4a36',
  _defaultMat: '#2d2630',
}

const LOG_COLORS = {
  woodBark: '#4a2b1d',
  woodInner: '#c89b6e',
  woodDark: '#361f14',
}

const VALLEY_ROCKS: Array<{ url: string; pos: [number, number, number]; scale: number; rotY: number }> = [
  { url: '/models/nature/rock_largeA.glb', pos: [-5.5, -7.8, -18], scale: 3.4, rotY: 0.4 },
  { url: '/models/nature/rock_tallA.glb', pos: [6.0, -7.9, -29], scale: 3.2, rotY: 1.5 },
  { url: '/models/nature/rock_largeA.glb', pos: [-18.0, -7.2, -32], scale: 4.8, rotY: 2.3 },
]

/**
 * Composition root for outdoor landmarks: cascading waterfall, utility line,
 * valley rocks, and exterior firewood stack (Kenney Nature Kit).
 */
export function OutdoorsObjects() {
  return (
    <group name="outdoors-objects">
      <Waterfall />
      <UtilityLine />
      {VALLEY_ROCKS.map((rock, idx) => (
        <RecoloredModel
          key={idx}
          url={rock.url}
          position={rock.pos}
          rotation={[0, rock.rotY, 0]}
          scale={rock.scale}
          materialColors={ROCK_COLORS}
          roughness={0.95}
          flatShading
        />
      ))}
      <RecoloredModel
        url="/models/nature/log_stackLarge.glb"
        position={[3.14, 0.042, -2.0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={0.85}
        materialColors={LOG_COLORS}
        roughness={0.9}
      />
    </group>
  )
}
