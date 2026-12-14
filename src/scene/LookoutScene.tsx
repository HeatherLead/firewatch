import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

/**
 * Phase 0 verification scene — confirms R3F rendering, lighting, and 60 FPS loop
 * before Phase 1 builds the cabin shell and seated camera rig.
 */
export function LookoutScene() {
  const cubeRef = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (cubeRef.current) {
      cubeRef.current.rotation.y += delta * 0.45
    }
  })

  return (
    <>
      <color attach="background" args={['#2b1e3d']} />
      <ambientLight intensity={0.6} color="#ffd59e" />
      <directionalLight position={[4, 6, 4]} intensity={1.4} color="#ff9e5e" castShadow />

      <mesh ref={cubeRef} position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#e85d2a" roughness={0.7} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#3c261d" roughness={0.9} />
      </mesh>
    </>
  )
}
