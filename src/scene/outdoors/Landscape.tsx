import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { Animals } from '@/scene/outdoors/Animals'
import { BigTrees } from '@/scene/outdoors/BigTrees'
import { MeadowSlope } from '@/scene/outdoors/MeadowSlope'
import { MountainLayers } from '@/scene/outdoors/MountainLayers'
import { OutdoorsObjects } from '@/scene/outdoors/OutdoorsObjects'
import { SmallTrees } from '@/scene/outdoors/SmallTrees'
import { Wildfire } from '@/scene/outdoors/Wildfire'

interface LandscapeProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/**
 * Modular 360-degree Firewatch-inspired outdoor world composition:
 * - MountainLayers (valley floor + five haze-stepped mountain ranges)
 * - SmallTrees (instanced forests on the two nearest ranges)
 * - BigTrees (dark foreground pines framing the windows)
 * - MeadowSlope (open grassy hillside left of the river)
 * - Animals (deer and rabbits visiting the river, daytime gliding bird flock)
 * - OutdoorsObjects (waterfall cliff, utility poles & cables, rock outcrops)
 * - Wildfire (distant left-window forest fire & smoke column)
 */
export function Landscape({ snapshotRef }: LandscapeProps) {
  return (
    <group name="firewatch-landscape">
      <MountainLayers />
      <SmallTrees />
      <MeadowSlope />
      <BigTrees />
      <Animals snapshotRef={snapshotRef} />
      <OutdoorsObjects />
      <Wildfire />
    </group>
  )
}
