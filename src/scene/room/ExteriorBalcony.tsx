import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface BalconySideConfig {
  id: string
  position: [number, number, number]
  rotationY: number
  length: number
  posts: number[]
}

const BALCONY_SIDES: BalconySideConfig[] = [
  { id: 'front', position: [0, 0, -2.73], rotationY: 0, length: 7.2, posts: [-3, -2, -1, 0, 1, 2, 3] },
  { id: 'back', position: [0, 0, 2.73], rotationY: Math.PI, length: 7.2, posts: [-3, -1.5, 0, 1.5, 3] },
  { id: 'right', position: [3.18, 0, 0], rotationY: -Math.PI / 2, length: 6.2, posts: [-2.4, -1.4, -0.4, 0.6, 1.6, 2.4] },
  { id: 'left', position: [-3.18, 0, 0], rotationY: Math.PI / 2, length: 6.2, posts: [-2.4, -1.4, -0.4, 0.6, 1.6, 2.4] },
]

const TMP_POS = new THREE.Vector3()
const TMP_QUAT = new THREE.Quaternion()
const TMP_SCALE = new THREE.Vector3(1, 1, 1)
const TMP_MAT = new THREE.Matrix4()
const SIDE_QUAT = new THREE.Quaternion()
const LOCAL_OFFSET = new THREE.Vector3()

/**
 * Wrap-around exterior catwalk deck and railing outside all four cabin walls
 * with instanced vertical balusters (1 draw call for all 24 posts).
 */
export function ExteriorBalcony() {
  const postsRef = useRef<THREE.InstancedMesh>(null)

  const postTransforms = useMemo(() => {
    const items: THREE.Matrix4[] = []
    for (const side of BALCONY_SIDES) {
      SIDE_QUAT.setFromAxisAngle(new THREE.Vector3(0, 1, 0), side.rotationY)
      for (const x of side.posts) {
        LOCAL_OFFSET.set(x, 0.47, -0.38).applyQuaternion(SIDE_QUAT)
        TMP_POS.set(
          side.position[0] + LOCAL_OFFSET.x,
          side.position[1] + LOCAL_OFFSET.y,
          side.position[2] + LOCAL_OFFSET.z,
        )
        TMP_QUAT.copy(SIDE_QUAT)
        TMP_MAT.compose(TMP_POS, TMP_QUAT, TMP_SCALE)
        items.push(TMP_MAT.clone())
      }
    }
    return items
  }, [])

  useLayoutEffect(() => {
    const inst = postsRef.current
    if (!inst) return
    postTransforms.forEach((mat, idx) => inst.setMatrixAt(idx, mat))
    inst.instanceMatrix.needsUpdate = true
  }, [postTransforms])

  return (
    <group name="exterior-balcony">
      {BALCONY_SIDES.map((side) => (
        <group key={side.id} position={side.position} rotation={[0, side.rotationY, 0]}>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[side.length, 0.08, 0.85]} />
            <meshStandardMaterial color="#492a1c" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.94, -0.38]}>
            <boxGeometry args={[side.length, 0.045, 0.06]} />
            <meshStandardMaterial color="#3d2217" roughness={0.88} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={postsRef} args={[undefined, undefined, postTransforms.length]}>
        <boxGeometry args={[0.05, 0.94, 0.05]} />
        <meshStandardMaterial color="#361e14" roughness={0.9} />
      </instancedMesh>
    </group>
  )
}
