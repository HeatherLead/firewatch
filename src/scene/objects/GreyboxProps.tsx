import { useMemo } from 'react'

interface PinNode {
  id: string
  x: number
  y: number
  color: string
}

const PIN_NODES: PinNode[] = [
  { id: 'center', x: 0.0, y: 0.04, color: '#fde68a' },
  { id: 'photo', x: -0.28, y: 0.24, color: '#e04f33' },
  { id: 'skills', x: 0.14, y: 0.25, color: '#f59e0b' },
  { id: 'links', x: 0.28, y: -0.07, color: '#38bdf8' },
  { id: 'bio', x: -0.1, y: -0.1, color: '#e04f33' },
  { id: 'resume', x: -0.34, y: -0.18, color: '#f59e0b' },
]

const PIN_EDGES: Array<[number, number, string]> = [
  [0, 1, '#e85d2a'],
  [0, 2, '#f59e0b'],
  [0, 3, '#f59e0b'],
  [0, 4, '#e85d2a'],
  [1, 4, '#d97757'],
  [2, 3, '#f59e0b'],
  [4, 5, '#e85d2a'],
  [1, 5, '#d97757'],
]

const MAP_PINS: Array<[number, number]> = [
  [-0.32, -0.18],
  [-0.12, -0.04],
  [0.1, 0.12],
  [0.3, 0.2],
]

function computeStringSegment(a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  return {
    mx: (a[0] + b[0]) / 2,
    my: (a[1] + b[1]) / 2,
    length,
    angle,
  }
}

const PROP_SCALE = 0.68

/**
 * Phase 1 greybox placeholders fitted to the 0.7x cabin (5.4m x 4.5m).
 */
export function GreyboxProps() {
  const stackedBooks = useMemo(
    () => [
      { title: 'Project 1', y: 0.022, thickness: 0.044, w: 0.29, d: 0.22, rotY: 0.05, ox: 0.0, oz: 0.0, color: '#8f302b' },
      { title: 'Project 2', y: 0.0645, thickness: 0.04, w: 0.27, d: 0.2, rotY: -0.07, ox: 0.01, oz: -0.006, color: '#2b5954' },
      { title: 'Project 3', y: 0.105, thickness: 0.04, w: 0.25, d: 0.19, rotY: 0.06, ox: -0.008, oz: 0.005, color: '#d99b26' },
      { title: 'Project 4', y: 0.1435, thickness: 0.036, w: 0.24, d: 0.18, rotY: -0.03, ox: 0.004, oz: -0.004, color: '#d9532f' },
    ],
    [],
  )

  const pinStrings = useMemo(
    () =>
      PIN_EDGES.map(([i, j, color]) => {
        const a = PIN_NODES[i]
        const b = PIN_NODES[j]
        return { ...computeStringSegment([a.x, a.y], [b.x, b.y]), color }
      }),
    [],
  )

  const mapSegments = useMemo(
    () =>
      MAP_PINS.slice(0, -1).map((pin, idx) => computeStringSegment(pin, MAP_PINS[idx + 1])),
    [],
  )

  return (
    <group name="greybox-props">
      {/* A. Pinboard — Left wall solid pier (0.68x scale) beside desk & left window */}
      <group
        name="greybox-pinboard"
        position={[-2.68, 1.48, -1.06]}
        rotation={[0, Math.PI / 2, 0]}
        scale={PROP_SCALE}
      >
        <mesh castShadow>
          <boxGeometry args={[1.22, 0.84, 0.04]} />
          <meshStandardMaterial color="#4a2a1a" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0.015]} receiveShadow>
          <boxGeometry args={[1.12, 0.74, 0.02]} />
          <meshStandardMaterial color="#b98350" roughness={0.95} />
        </mesh>

        {/* Polaroid & Sticky Notes */}
        <mesh position={[-0.28, 0.12, 0.03]}>
          <boxGeometry args={[0.24, 0.28, 0.008]} />
          <meshStandardMaterial color="#f6ecd9" roughness={0.8} />
        </mesh>
        <mesh position={[0.14, 0.18, 0.03]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[0.22, 0.18, 0.006]} />
          <meshStandardMaterial color="#f5c969" roughness={0.85} />
        </mesh>
        <mesh position={[0.28, -0.14, 0.03]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.22, 0.18, 0.006]} />
          <meshStandardMaterial color="#f2995c" roughness={0.85} />
        </mesh>
        <mesh position={[-0.1, -0.16, 0.03]} rotation={[0, 0, -0.04]}>
          <boxGeometry args={[0.24, 0.16, 0.006]} />
          <meshStandardMaterial color="#f7ebd9" roughness={0.85} />
        </mesh>
        <mesh position={[-0.36, -0.22, 0.03]} rotation={[0, 0, 0.05]}>
          <boxGeometry args={[0.18, 0.14, 0.006]} />
          <meshStandardMaterial color="#fde68a" roughness={0.85} />
        </mesh>

        {/* Connecting string lines */}
        {pinStrings.map((seg, idx) => (
          <mesh
            key={`pin-str-${idx}`}
            position={[seg.mx, seg.my, 0.038]}
            rotation={[0, 0, seg.angle + Math.PI / 2]}
          >
            <cylinderGeometry args={[0.0028, 0.0028, seg.length, 6]} />
            <meshStandardMaterial color={seg.color} roughness={0.7} />
          </mesh>
        ))}

        {/* Pushpins */}
        {PIN_NODES.map((pin) => (
          <mesh key={pin.id} position={[pin.x, pin.y, 0.044]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshStandardMaterial color={pin.color} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* B. Experience Map — Front wall pier between 2-pane window and front-right window */}
      <group
        name="greybox-experience-map"
        position={[-0.07, 1.54, -2.23]}
        rotation={[0, 0, 0]}
        scale={PROP_SCALE}
      >
        <mesh castShadow>
          <boxGeometry args={[1.18, 0.84, 0.04]} />
          <meshStandardMaterial color="#4a2a1a" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0.015]} receiveShadow>
          <boxGeometry args={[1.08, 0.74, 0.02]} />
          <meshStandardMaterial color="#e6d2ae" roughness={0.92} />
        </mesh>
        <mesh position={[-0.14, 0.04, 0.028]}>
          <boxGeometry args={[0.5, 0.36, 0.004]} />
          <meshStandardMaterial color="#8fa17a" roughness={0.9} />
        </mesh>
        {mapSegments.map((seg, idx) => (
          <mesh
            key={`map-seg-${idx}`}
            position={[seg.mx, seg.my, 0.034]}
            rotation={[0, 0, seg.angle + Math.PI / 2]}
          >
            <cylinderGeometry args={[0.004, 0.004, seg.length, 6]} />
            <meshStandardMaterial color="#b93822" roughness={0.7} />
          </mesh>
        ))}
        {MAP_PINS.map(([x, y], idx) => (
          <mesh key={idx} position={[x, y, 0.038]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.016, 12]} />
            <meshStandardMaterial color="#d9482b" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* C. Project Books — Horizontal stack on right side of corner desk (flat spines facing visitor) */}
      <group
        name="greybox-project-books"
        position={[-1.38, 0.728, -1.89]}
        scale={PROP_SCALE}
      >
        {stackedBooks.map((book) => {
          const coverT = 0.005
          const pageH = book.thickness - coverT * 2
          const spineT = 0.008
          return (
            <group
              key={book.title}
              position={[book.ox, book.y, book.oz]}
              rotation={[0, book.rotY, 0]}
            >
              {/* Bottom cover */}
              <mesh position={[0, -book.thickness / 2 + coverT / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[book.w, coverT, book.d]} />
                <meshStandardMaterial color={book.color} roughness={0.74} />
              </mesh>
              {/* Top cover */}
              <mesh position={[0, book.thickness / 2 - coverT / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[book.w, coverT, book.d]} />
                <meshStandardMaterial color={book.color} roughness={0.74} />
              </mesh>
              {/* Flat colored spine facing the visitor (+Z) */}
              <mesh position={[0, 0, book.d / 2 - spineT / 2]} castShadow receiveShadow>
                <boxGeometry args={[book.w, pageH, spineT]} />
                <meshStandardMaterial color={book.color} roughness={0.74} />
              </mesh>
              {/* Recessed cream page block (strictly inset, zero coplanar faces) */}
              <mesh position={[0, 0, -spineT / 2 - 0.003]}>
                <boxGeometry args={[book.w - 0.016, pageH, book.d - spineT - 0.012]} />
                <meshStandardMaterial color="#f2e4c8" roughness={0.9} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* D. Interactive Desk Lamp — Right corner of desk beside stacked books */}
      <group
        name="greybox-desk-lamp"
        position={[-1.14, 0.728, -2.04]}
        rotation={[0, -0.55, 0]}
        scale={PROP_SCALE}
      >
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 20]} />
          <meshStandardMaterial color="#3c3a37" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, -0.02]} rotation={[0.18, 0, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.018, 0.32, 12]} />
          <meshStandardMaterial color="#b4853c" roughness={0.4} metalness={0.55} />
        </mesh>
        <mesh position={[-0.06, 0.34, 0.04]} rotation={[0.5, 0, 0.35]} castShadow>
          <cylinderGeometry args={[0.012, 0.014, 0.2, 12]} />
          <meshStandardMaterial color="#b4853c" roughness={0.4} metalness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.37, 0.1]} rotation={[0.45, 0, 0.3]} castShadow>
          <coneGeometry args={[0.11, 0.14, 20, 1, true]} />
          <meshStandardMaterial color="#c95b2b" roughness={0.6} side={2} />
        </mesh>
        <mesh position={[-0.11, 0.34, 0.09]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#ffe4a3" emissive="#ff9f43" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* E. Quill & Contact Paper — Left side of corner desk */}
      <group
        name="greybox-contact-desk"
        position={[-2.08, 0.728, -1.86]}
        rotation={[0, 0.16, 0]}
        scale={PROP_SCALE}
      >
        <mesh position={[0, 0.004, 0]} receiveShadow>
          <boxGeometry args={[0.29, 0.006, 0.36]} />
          <meshStandardMaterial color="#f5e6ca" roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.03, -0.1]} castShadow>
          <cylinderGeometry args={[0.03, 0.038, 0.06, 14]} />
          <meshStandardMaterial color="#25222a" roughness={0.35} />
        </mesh>
        <mesh position={[0.23, 0.12, -0.09]} rotation={[0.2, 0.1, -0.45]} castShadow>
          <coneGeometry args={[0.022, 0.22, 6]} />
          <meshStandardMaterial color="#f2dfc4" roughness={0.7} />
        </mesh>
      </group>

      {/* Atmospheric Desk Props (Mug, Field Radio) */}
      <group name="greybox-atmosphere">
        <mesh position={[-1.72, 0.762, -2.02]} scale={PROP_SCALE} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.1, 16]} />
          <meshStandardMaterial color="#d96b38" roughness={0.5} />
        </mesh>

        <group
          position={[-2.46, 0.776, -2.07]}
          rotation={[0, 0.35, 0]}
          scale={PROP_SCALE}
        >
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.14, 0.14]} />
            <meshStandardMaterial color="#3c423b" roughness={0.75} />
          </mesh>
          <mesh position={[0.07, 0.16, -0.03]}>
            <cylinderGeometry args={[0.005, 0.008, 0.22, 8]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
      </group>
    </group>
  )
}
