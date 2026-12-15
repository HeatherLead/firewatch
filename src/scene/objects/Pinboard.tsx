import { useMemo } from 'react'
import {
  CABIN_DIMS,
  CABIN_PALETTE,
  STATION_POSITIONS,
  computeSegment2D,
} from '@/scene/cabinConfig'
import {
  getCorkTexture,
  getPinboardPhotoTexture,
  getStickyNoteTexture,
} from '@/scene/materials/cabinTextures'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

interface PinNode {
  id: string
  x: number
  y: number
  color: string
}

const PIN_NODES: PinNode[] = [
  { id: 'center', x: 0.0, y: 0.04, color: '#f59e0b' },
  { id: 'photo', x: -0.28, y: 0.24, color: '#e04f33' },
  { id: 'skills', x: 0.14, y: 0.25, color: '#d97706' },
  { id: 'links', x: 0.28, y: -0.07, color: '#2563eb' },
  { id: 'bio', x: -0.1, y: -0.1, color: '#e04f33' },
  { id: 'resume', x: -0.34, y: -0.18, color: '#16a34a' },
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

const STICKY_SPECS = [
  { key: 'skills', pos: [0.14, 0.18, 0.03] as [number, number, number], size: [0.23, 0.18, 0.006] as [number, number, number], rotZ: -0.06, color: '#f5c969', title: 'FRONTEND & 3D', l1: 'React · Three.js', l2: 'GLSL · GSAP · TS' },
  { key: 'links', pos: [0.28, -0.14, 0.03] as [number, number, number], size: [0.22, 0.18, 0.006] as [number, number, number], rotZ: 0.08, color: '#f2995c', title: 'LINKS', l1: 'GitHub · LinkedIn', l2: 'Click to inspect' },
  { key: 'bio', pos: [-0.1, -0.16, 0.03] as [number, number, number], size: [0.24, 0.16, 0.006] as [number, number, number], rotZ: -0.04, color: '#f7ebd9', title: 'FIELD NOTES', l1: '60 FPS Budgets', l2: 'Clean Systems' },
  { key: 'resume', pos: [-0.36, -0.22, 0.03] as [number, number, number], size: [0.19, 0.15, 0.006] as [number, number, number], rotZ: 0.05, color: '#fde68a', title: 'RESUME', l1: 'Field Dossier', l2: 'Open PDF / CV' },
]

/** Left-wall corkboard with Polaroid photo, printed sticky notes, yarn strings, and CC0 3D pushpins. */
export function Pinboard() {
  const corkTex = useMemo(() => getCorkTexture(), [])
  const photoTex = useMemo(() => getPinboardPhotoTexture(), [])
  const noteTextures = useMemo(
    () => STICKY_SPECS.map((n) => getStickyNoteTexture(n.key, n.color, n.title, n.l1, n.l2)),
    [],
  )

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

        {/* Polaroid profile card */}
        <mesh position={[-0.28, 0.12, 0.03]}>
          <boxGeometry args={[0.24, 0.28, 0.008]} />
          <meshStandardMaterial map={photoTex} roughness={0.82} />
        </mesh>

        {/* Printed sticky notes */}
        {STICKY_SPECS.map((note, idx) => (
          <mesh key={note.key} position={note.pos} rotation={[0, 0, note.rotZ]}>
            <boxGeometry args={note.size} />
            <meshStandardMaterial map={noteTextures[idx]} roughness={0.84} />
          </mesh>
        ))}

        {/* Yarn strings */}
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

        {/* Sculpted 3D CC0 Pushpins */}
        {PIN_NODES.map((pin) => (
          <RecoloredModel
            key={pin.id}
            url="/models/furniture/pushpin.glb"
            position={[pin.x, pin.y, 0.04]}
            scale={0.14}
            materialColors={{ mat14: pin.color, mat16: '#b0bcc4' }}
            roughness={0.42}
            metalness={0.2}
          />
        ))}
      </InteractiveWrapper>
    </group>
  )
}
