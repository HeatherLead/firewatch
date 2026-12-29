import { seatFrame, seatUpholstery } from '@/scene/furniture/seating'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { cushion } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

interface ArmChairProps {
  position: [number, number, number]
  rotation?: [number, number, number]
}

const CHAIR = { width: 0.84, seats: 1, fabric: '#b8613f', shade: '#994c33' }

const buildFrame = () => seatFrame(CHAIR)
const buildUpholstery = () => [
  ...seatUpholstery(CHAIR),
  cushion('#e6d3ae', [0.32, 0.3, 0.13], [0.03, 0.6, 0.05], [-0.32, 0.12, 0.1], 2.8),
]

/** Rust reading chair matching the couch. Faces +Z. */
export function ArmChair({ position, rotation = [0, 0, 0] }: ArmChairProps) {
  return (
    <group name="door-side-chair" position={position} rotation={rotation}>
      <ContactShadowDecal position={[0, 0.003, 0]} scale={[0.95, 0.85]} opacity={0.48} />
      <KitMesh build={buildFrame} surface="wood" />
      <KitMesh build={buildUpholstery} surface="cloth" />
    </group>
  )
}
