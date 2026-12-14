import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { BirdFlock } from '@/scene/outdoors/wildlife/BirdFlock'
import { StagBluff } from '@/scene/outdoors/wildlife/StagBluff'
import { WolfCliff } from '@/scene/outdoors/wildlife/WolfCliff'

interface AnimalsProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/** Composition root for all valley wildlife silhouettes. */
export function Animals({ snapshotRef }: AnimalsProps) {
  return (
    <group name="firewatch-animals">
      <StagBluff />
      <WolfCliff />
      <BirdFlock snapshotRef={snapshotRef} />
    </group>
  )
}
