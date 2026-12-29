import { PROJECTS } from '@/content/projects'
import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { BookVolume } from '@/scene/objects/books/BookVolume'

/**
 * Dynamically renders a clickable stack of hardcover books from src/content/projects.ts.
 * Clicking any volume triggers the hand-grab, table placement, and cover-open animation.
 */
export function ProjectBooks() {
  return (
    <group
      name="station-project-books"
      position={STATION_POSITIONS.projectBooks}
      scale={CABIN_DIMS.propScale}
    >
      <ContactShadowDecal position={[0.02, 0.001, 0]} scale={[0.42, 0.5]} opacity={0.52} />
      {PROJECTS.map((project, index) => (
        <BookVolume key={project.id} project={project} index={index} />
      ))}
    </group>
  )
}
