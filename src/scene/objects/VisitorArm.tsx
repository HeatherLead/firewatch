import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getFlannelTexture } from '@/scene/materials/fabricTextures'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { ball, box, cylinder } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'

const NO_RAYCAST = () => null
const HAND_COLORS = { skin: '#dca07a', nail: '#edc4a8' }

/** Wristwatch worn just above the wrist */
const buildStrap = () => [
  cylinder('#4b3022', 0.0365, 0.0372, 0.018, [0, 0, 0], [Math.PI / 2, 0, 0], 28),
]
const buildWatch = () => [
  cylinder('#c79a4a', 0.0138, 0.015, 0.0055, [0, 0.0195, 0.034], undefined, 28),
  cylinder('#f4e8cb', 0.0116, 0.0116, 0.0062, [0, 0.0195, 0.034], undefined, 28),
  box('#2a2321', [0.001, 0.0008, 0.0085], [0, 0.0229, 0.0303]),
  box('#2a2321', [0.0065, 0.0008, 0.0012], [0.0028, 0.0229, 0.034]),
  ball('#c79a4a', 0.002, [0.0152, 0.0195, 0.034]),
]

/** Rolled flannel sleeve: a turned-back cuff, then cloth widening toward the elbow. */
const SLEEVE_PROFILE: [radius: number, z: number][] = [
  [0.043, 0.128],
  [0.05, 0.121],
  [0.0555, 0.128],
  [0.0565, 0.15],
  [0.0555, 0.172],
  [0.0515, 0.178],
  [0.0535, 0.2],
  [0.0555, 0.26],
  [0.06, 0.34],
  [0.064, 0.43],
]
const CHECK_SIZE = 0.058

/** Right hand, wristwatch and sleeve: palm down, fingers along -Z, origin at the wrist. */
export function VisitorArm() {
  const sleeve = useMemo(() => {
    const geo = new THREE.LatheGeometry(SLEEVE_PROFILE.map(([r, z]) => new THREE.Vector2(r, z)), 32)
    geo.rotateX(Math.PI / 2)
    const { position, uv } = geo.attributes
    for (let i = 0; i < position.count; i++) {
      const z = position.getZ(i)
      // Soft creases across the forearm
      const crease = 1 + Math.sin(z * 95 + position.getX(i) * 40) * 0.018 * THREE.MathUtils.smoothstep(z, 0.17, 0.22)
      position.setXY(i, position.getX(i) * crease, position.getY(i) * crease * 0.88)
      uv.setXY(i, uv.getX(i) * 6, z / CHECK_SIZE)
    }
    geo.computeVertexNormals()
    return geo
  }, [])
  useEffect(() => () => sleeve.dispose(), [sleeve])

  return (
    <>
      <RecoloredModel
        url="/models/furniture/visitor_hand_v4.glb"
        materialColors={HAND_COLORS}
        roughness={0.72}
        metalness={0}
        noRaycast
      />
      <group position={[0, -0.004, 0.034]} scale={[1, 0.62, 1]}>
        <KitMesh build={buildStrap} surface="matte" castShadow={false} />
      </group>
      <KitMesh build={buildWatch} surface="metal" castShadow={false} />
      <mesh geometry={sleeve} position={[0, -0.004, -0.055]} raycast={NO_RAYCAST}>
        <meshStandardMaterial map={getFlannelTexture()} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}
