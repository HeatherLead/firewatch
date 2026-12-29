import * as THREE from 'three'

const DUMMY = new THREE.Object3D()

/**
 * Static instanced mesh with its matrices written at construction. Mount it with <primitive>:
 * filling a declarative <instancedMesh> from an effect loses every matrix whenever R3F rebuilds
 * the object (e.g. on hot reload), which made whole layers vanish.
 */
export function createStaticInstances(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  place: (dummy: THREE.Object3D, index: number) => void,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  for (let i = 0; i < count; i++) {
    DUMMY.position.set(0, 0, 0)
    DUMMY.rotation.set(0, 0, 0)
    DUMMY.scale.set(1, 1, 1)
    place(DUMMY, i)
    DUMMY.updateMatrix()
    mesh.setMatrixAt(i, DUMMY.matrix)
  }
  mesh.computeBoundingSphere()
  mesh.raycast = () => undefined
  return mesh
}
