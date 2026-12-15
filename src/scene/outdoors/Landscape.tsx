import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { Animals } from '@/scene/outdoors/Animals'
import { BigTrees } from '@/scene/outdoors/BigTrees'
import { MountainLayers } from '@/scene/outdoors/MountainLayers'
import { OutdoorsObjects } from '@/scene/outdoors/OutdoorsObjects'
import { SmallTrees } from '@/scene/outdoors/SmallTrees'
import { Wildfire } from '@/scene/outdoors/Wildfire'

interface LandscapeProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/**
 * Modular 360-degree Firewatch-inspired outdoor world composition:
 * - MountainLayers (sculpted 3D faceted mountain massifs, calm ridge, valley river & clouds)
 * - SmallTrees (varied pine species + far zig-zag treeline silhouettes)
 * - BigTrees (max 3 varied close hero pines framing right & back windows)
 * - Animals (stag bluff, overhanging wolf cliff, daytime gliding bird flock)
 * - OutdoorsObjects (distant watchtower, utility poles & cables, rock outcrops)
 * - Wildfire (distant left-window forest fire & smoke column)
 */
export function Landscape({ snapshotRef }: LandscapeProps) {
  return (
    <group name="firewatch-landscape">
      <MountainLayers snapshotRef={snapshotRef} />
      <SmallTrees snapshotRef={snapshotRef} />
      <BigTrees snapshotRef={snapshotRef} />
      <Animals snapshotRef={snapshotRef} />
      <OutdoorsObjects snapshotRef={snapshotRef} />
      <Wildfire />
    </group>
  )
}
