import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { BirdFlock } from '@/scene/outdoors/wildlife/BirdFlock'
import { Riverbank } from '@/scene/outdoors/wildlife/Riverbank'

interface AnimalsProps {
  snapshotRef: React.MutableRefObject<DayNightSnapshot>
}

/** Composition root for valley wildlife: deer, rabbits and birds. */
export function Animals({ snapshotRef }: AnimalsProps) {
  return (
    <group name="firewatch-animals">
      <Riverbank />
      <BirdFlock snapshotRef={snapshotRef} />
    </group>
  )
}
