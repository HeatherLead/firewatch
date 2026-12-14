import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

export interface PineTreeInstance {
  x: number
  y: number
  z: number
  scale: number
  rotY: number
  color: THREE.Color
}

interface PineForestGroupProps {
  name: string
  trees: PineTreeInstance[]
}

/**
 * Renders any list of stylized 3-tier pine trees in 4 InstancedMesh draw calls.
 */
export function PineForestGroup({ name, trees }: PineForestGroupProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const tier1Ref = useRef<THREE.InstancedMesh>(null)
  const tier2Ref = useRef<THREE.InstancedMesh>(null)
  const tier3Ref = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()

    trees.forEach((tree, i) => {
      if (trunkRef.current) {
        dummy.position.set(tree.x, tree.y + 1.4 * tree.scale, tree.z)
        dummy.rotation.set(0, tree.rotY, 0)
        dummy.scale.setScalar(tree.scale)
        dummy.updateMatrix()
        trunkRef.current.setMatrixAt(i, dummy.matrix)
      }

      if (tier1Ref.current) {
        dummy.position.set(tree.x, tree.y + 3.4 * tree.scale, tree.z)
        dummy.rotation.set(0, tree.rotY, 0)
        dummy.scale.setScalar(tree.scale)
        dummy.updateMatrix()
        tier1Ref.current.setMatrixAt(i, dummy.matrix)
        tier1Ref.current.setColorAt(i, tree.color)
      }

      if (tier2Ref.current) {
        dummy.position.set(tree.x, tree.y + 5.1 * tree.scale, tree.z)
        dummy.rotation.set(0, tree.rotY + 0.4, 0)
        dummy.scale.setScalar(tree.scale)
        dummy.updateMatrix()
        tier2Ref.current.setMatrixAt(i, dummy.matrix)
        tier2Ref.current.setColorAt(i, tree.color)
      }

      if (tier3Ref.current) {
        dummy.position.set(tree.x, tree.y + 6.7 * tree.scale, tree.z)
        dummy.rotation.set(0, tree.rotY + 0.8, 0)
        dummy.scale.setScalar(tree.scale)
        dummy.updateMatrix()
        tier3Ref.current.setMatrixAt(i, dummy.matrix)
        tier3Ref.current.setColorAt(i, tree.color)
      }
    })

    ;[trunkRef, tier1Ref, tier2Ref, tier3Ref].forEach((ref) => {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true
        if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
      }
    })
  }, [trees])

  return (
    <group name={name}>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.18, 0.28, 2.8, 6]} />
        <meshLambertMaterial color="#3b261d" />
      </instancedMesh>
      <instancedMesh ref={tier1Ref} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[1.65, 3.2, 6]} />
        <meshLambertMaterial flatShading />
      </instancedMesh>
      <instancedMesh ref={tier2Ref} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[1.28, 2.8, 6]} />
        <meshLambertMaterial flatShading />
      </instancedMesh>
      <instancedMesh ref={tier3Ref} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.82, 2.3, 6]} />
        <meshLambertMaterial flatShading />
      </instancedMesh>
    </group>
  )
}
