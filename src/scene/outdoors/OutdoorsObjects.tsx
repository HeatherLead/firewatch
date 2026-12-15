import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { UtilityLine } from '@/scene/outdoors/UtilityLine'
import { Waterfall } from '@/scene/outdoors/Waterfall'
import { sampleValleyHeight } from '@/scene/outdoors/outdoorUtils'

interface OutdoorsObjectsProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

const ROCK_COLORS = {
  dirt: '#332b36',
  grass: '#25382e',
  _defaultMat: '#2c2530',
}

const LOG_COLORS = {
  woodBark: '#4a2b1d',
  woodInner: '#c89b6e',
  woodDark: '#361f14',
}

const VALLEY_ROCKS: Array<{ url: string; x: number; z: number; scale: number; rotY: number }> = [
  { url: '/models/nature/rock_largeA.glb', x: -5.5, z: -18, scale: 3.4, rotY: 0.4 },
  { url: '/models/nature/rock_tallA.glb', x: 6.0, z: -29, scale: 3.2, rotY: 1.5 },
  { url: '/models/nature/rock_largeA.glb', x: -18.0, z: -32, scale: 4.8, rotY: 2.3 },
]

/**
 * Composition root for outdoor landmarks: cascading waterfall, utility line,
 * valley rocks grounded on the continuous valley terrain, and exterior firewood stack.
 */
export function OutdoorsObjects({ snapshotRef }: OutdoorsObjectsProps) {
  return (
    <group name="outdoors-objects">
      <Waterfall snapshotRef={snapshotRef} />
      <UtilityLine />
      {VALLEY_ROCKS.map((rock, idx) => (
        <RecoloredModel
          key={idx}
          url={rock.url}
          position={[rock.x, sampleValleyHeight(rock.x, rock.z) - 0.15, rock.z]}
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
