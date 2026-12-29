import { useLayoutEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export interface PushpinInstance {
  position: [number, number, number]
  color: string
}

interface InstancedPushpinsProps {
  pins: PushpinInstance[]
  scale?: number
}

const TMP_OBJ = new THREE.Object3D()
const TMP_COLOR = new THREE.Color()

/**
 * Renders all pushpins on a board in 2 instanced draw calls (heads + needles)
 * using the simplified pushpin.glb geometries instead of cloning per pin.
 */
export function InstancedPushpins({ pins, scale = 0.14 }: InstancedPushpinsProps) {
  const { scene } = useGLTF('/models/furniture/pushpin.glb')
  const headRef = useRef<THREE.InstancedMesh>(null)
  const needleRef = useRef<THREE.InstancedMesh>(null)

  const { headGeo, needleGeo } = useMemo(() => {
    let head: THREE.BufferGeometry | null = null
    let needle: THREE.BufferGeometry | null = null
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material
      if (mat?.name === 'mat14') head = obj.geometry
      else needle = obj.geometry
    })
    return { headGeo: head, needleGeo: needle }
  }, [scene])

  useLayoutEffect(() => {
    const heads = headRef.current
    const needles = needleRef.current
    if (!heads || !needles) return

    pins.forEach((pin, idx) => {
      TMP_OBJ.position.set(...pin.position)
      TMP_OBJ.rotation.set(0, 0, 0)
      TMP_OBJ.scale.setScalar(scale)
      TMP_OBJ.updateMatrix()
      heads.setMatrixAt(idx, TMP_OBJ.matrix)
      needles.setMatrixAt(idx, TMP_OBJ.matrix)
      TMP_COLOR.set(pin.color)
      heads.setColorAt(idx, TMP_COLOR)
    })

    heads.instanceMatrix.needsUpdate = true
    needles.instanceMatrix.needsUpdate = true
    if (heads.instanceColor) heads.instanceColor.needsUpdate = true
  }, [pins, scale])

  if (!headGeo || !needleGeo) return null

  return (
    <>
      <instancedMesh ref={headRef} args={[headGeo, undefined, pins.length]}>
        <meshStandardMaterial roughness={0.42} metalness={0.2} />
      </instancedMesh>
      <instancedMesh ref={needleRef} args={[needleGeo, undefined, pins.length]}>
        <meshStandardMaterial color="#b0bcc4" roughness={0.35} metalness={0.6} />
      </instancedMesh>
    </>
  )
}
