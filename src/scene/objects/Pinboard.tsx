import { useMemo } from 'react'
import {
  CABIN_DIMS,
  CABIN_PALETTE,
  STATION_POSITIONS,
  computeSegment2D,
} from '@/scene/cabinConfig'
import { getCorkTexture } from '@/scene/materials/cabinTextures'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'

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

const STICKY_NOTES = [
  { pos: [-0.28, 0.12, 0.03] as [number, number, number], size: [0.24, 0.28, 0.008] as [number, number, number], rotZ: 0, color: '#f6ecd9' },
  { pos: [0.14, 0.18, 0.03] as [number, number, number], size: [0.22, 0.18, 0.006] as [number, number, number], rotZ: -0.06, color: '#f5c969' },
  { pos: [0.28, -0.14, 0.03] as [number, number, number], size: [0.22, 0.18, 0.006] as [number, number, number], rotZ: 0.08, color: '#f2995c' },
  { pos: [-0.1, -0.16, 0.03] as [number, number, number], size: [0.24, 0.16, 0.006] as [number, number, number], rotZ: -0.04, color: '#f7ebd9' },
  { pos: [-0.36, -0.22, 0.03] as [number, number, number], size: [0.18, 0.14, 0.006] as [number, number, number], rotZ: 0.05, color: '#fde68a' },
]

/** Left-wall corkboard with Obsidian-style pushpins, connecting strings, and sticky notes. */
export function Pinboard() {
  const corkTex = useMemo(() => getCorkTexture(), [])
  const pinStrings = useMemo(
    () =>
      PIN_EDGES.map(([i, j, color]) => {
        const a = PIN_NODES[i]
        const b = PIN_NODES[j]
        return { ...computeSegment2D([a.x, a.y], [b.x, b.y]), color }
      }),
    [],
  )

  return (
    <group
      name="station-pinboard"
      position={STATION_POSITIONS.pinboard}
      rotation={[0, Math.PI / 2, 0]}
      scale={CABIN_DIMS.propScale}
    >
      <InteractiveWrapper target="pinboard" label="Pinboard · About & Links">
        <mesh castShadow>
          <boxGeometry args={[1.22, 0.84, 0.04]} />
          <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 0.015]} receiveShadow>
          <boxGeometry args={[1.12, 0.74, 0.02]} />
          <meshStandardMaterial map={corkTex} roughness={0.94} />
        </mesh>

        {STICKY_NOTES.map((note, idx) => (
          <mesh key={idx} position={note.pos} rotation={[0, 0, note.rotZ]}>
            <boxGeometry args={note.size} />
            <meshStandardMaterial color={note.color} roughness={0.84} />
          </mesh>
        ))}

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

        {PIN_NODES.map((pin) => (
          <mesh key={pin.id} position={[pin.x, pin.y, 0.044]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshStandardMaterial color={pin.color} roughness={0.4} />
          </mesh>
        ))}
      </InteractiveWrapper>
    </group>
  )
}
