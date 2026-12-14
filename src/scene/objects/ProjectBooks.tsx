import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'

interface BookSpec {
  id: string
  y: number
  thickness: number
  w: number
  d: number
  rotY: number
  ox: number
  oz: number
  color: string
}

const STACKED_BOOKS: BookSpec[] = [
  { id: 'book-1', y: 0.022, thickness: 0.044, w: 0.29, d: 0.22, rotY: 0.05, ox: 0.0, oz: 0.0, color: '#8f302b' },
  { id: 'book-2', y: 0.0645, thickness: 0.04, w: 0.27, d: 0.2, rotY: -0.07, ox: 0.01, oz: -0.006, color: '#2b5954' },
  { id: 'book-3', y: 0.105, thickness: 0.04, w: 0.25, d: 0.19, rotY: 0.06, ox: -0.008, oz: 0.005, color: '#d99b26' },
  { id: 'book-4', y: 0.1435, thickness: 0.036, w: 0.24, d: 0.18, rotY: -0.03, ox: 0.004, oz: -0.004, color: '#d9532f' },
]

/** Horizontal stack of project books with non-overlapping covers, flat spines, and inset pages. */
export function ProjectBooks() {
  const coverT = 0.005
  const spineT = 0.008

  return (
    <group
      name="station-project-books"
      position={STATION_POSITIONS.projectBooks}
      scale={CABIN_DIMS.propScale}
    >
      {STACKED_BOOKS.map((book) => {
        const pageH = book.thickness - coverT * 2
        return (
          <group
            key={book.id}
            position={[book.ox, book.y, book.oz]}
            rotation={[0, book.rotY, 0]}
          >
            <mesh position={[0, -book.thickness / 2 + coverT / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[book.w, coverT, book.d]} />
              <meshStandardMaterial color={book.color} roughness={0.74} />
            </mesh>
            <mesh position={[0, book.thickness / 2 - coverT / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[book.w, coverT, book.d]} />
              <meshStandardMaterial color={book.color} roughness={0.74} />
            </mesh>
            <mesh position={[0, 0, book.d / 2 - spineT / 2]} castShadow receiveShadow>
              <boxGeometry args={[book.w, pageH, spineT]} />
              <meshStandardMaterial color={book.color} roughness={0.74} />
            </mesh>
            <mesh position={[0, 0, -spineT / 2 - 0.003]}>
              <boxGeometry args={[book.w - 0.016, pageH, book.d - spineT - 0.012]} />
              <meshStandardMaterial color="#f2e4c8" roughness={0.9} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
