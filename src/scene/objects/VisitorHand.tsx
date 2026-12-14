import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const NO_RAYCAST = () => null

const SECONDARY_FINGERS = [
  { x: -0.002, len: 0.042, y: -0.008 },
  { x: 0.015, len: 0.038, y: -0.01 },
  { x: 0.029, len: 0.03, y: -0.012 },
] as const

/**
 * Stylized low-poly right hand attached in camera space.
 * Reads store transiently inside `useFrame` for zero unnecessary React re-renders.
 */
export function VisitorHand() {
  const anchorRef = useRef<THREE.Group>(null)
  const handRef = useRef<THREE.Group>(null)
  const tipMatRef = useRef<THREE.MeshStandardMaterial>(null)

  const smoothedOffset = useRef(new THREE.Vector3(0.18, -0.18, -0.44))
  const aimPointLocal = useRef(new THREE.Vector3(0, 0, -2.5))
  const handPosLocal = useRef(new THREE.Vector3(0.18, -0.18, -0.44))
  const upVec = useRef(new THREE.Vector3(0, 1, 0))
  const lookMatrix = useRef(new THREE.Matrix4())
  const targetQuat = useRef(new THREE.Quaternion())
  const reachFactor = useRef(1)
  const tipGlow = useRef(0.15)

  useFrame((state, delta) => {
    const anchor = anchorRef.current
    const hand = handRef.current
    if (!anchor || !hand) return

    const { status, activeTarget, bookStage, hoveredTarget } = usePortfolioStore.getState()

    anchor.position.copy(state.camera.position)
    anchor.quaternion.copy(state.camera.quaternion)

    const isGrabbingBook = activeTarget === 'books' && bookStage === 'grabbing'
    const desiredReach = status === 'idle' ? 1 : isGrabbingBook ? 0.95 : 0
    reachFactor.current = THREE.MathUtils.damp(reachFactor.current, desiredReach, 7, delta)

    tipGlow.current = THREE.MathUtils.damp(tipGlow.current, hoveredTarget ? 0.65 : 0.15, 12, delta)
    if (tipMatRef.current) {
      tipMatRef.current.emissiveIntensity = tipGlow.current
    }

    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1)
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1)

    let targetX: number
    let targetY: number
    let targetZ: number

    if (isGrabbingBook) {
      const swing = Math.sin(state.clock.elapsedTime * 5.2) * 0.025
      targetX = 0.04 + swing
      targetY = -0.15
      targetZ = -0.36
    } else {
      targetX = 0.16 + px * 0.24
      targetY = -0.2 + py * 0.14 - (1 - reachFactor.current) * 0.28
      targetZ = hoveredTarget ? -0.48 : -0.44
    }

    smoothedOffset.current.x = THREE.MathUtils.damp(smoothedOffset.current.x, targetX, 10, delta)
    smoothedOffset.current.y = THREE.MathUtils.damp(smoothedOffset.current.y, targetY, 10, delta)
    smoothedOffset.current.z = THREE.MathUtils.damp(smoothedOffset.current.z, targetZ, 10, delta)

    handPosLocal.current.copy(smoothedOffset.current)
    hand.position.copy(handPosLocal.current)

    if (isGrabbingBook) {
      aimPointLocal.current.set(-0.08, -0.32, -0.75)
    } else {
      aimPointLocal.current.set(px * 1.35, py * 0.85, -2.4)
    }

    lookMatrix.current.lookAt(handPosLocal.current, aimPointLocal.current, upVec.current)
    targetQuat.current.setFromRotationMatrix(lookMatrix.current)
    hand.quaternion.slerp(targetQuat.current, 1 - Math.exp(-12 * delta))
  })

  return (
    <group ref={anchorRef} name="visitor-hand-anchor">
      <group ref={handRef} name="visitor-right-hand">
        <group rotation={[0.08, 0.06, -0.22]} scale={0.78}>
          <mesh position={[0.01, -0.015, 0.145]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.036, 0.044, 0.18, 10]} />
            <meshStandardMaterial color="#8d3625" roughness={0.85} />
          </mesh>
          <mesh position={[0.005, -0.008, 0.055]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.028, 0.033, 0.04, 10]} />
            <meshStandardMaterial color="#e0aa84" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0]} raycast={NO_RAYCAST}>
            <boxGeometry args={[0.066, 0.026, 0.082]} />
            <meshStandardMaterial color="#e4af89" roughness={0.72} />
          </mesh>

          <group position={[-0.02, 0.004, -0.052]}>
            <mesh position={[0, 0, -0.026]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
              <cylinderGeometry args={[0.0085, 0.0105, 0.068, 8]} />
              <meshStandardMaterial color="#e6b38e" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, -0.062]} raycast={NO_RAYCAST}>
              <sphereGeometry args={[0.009, 10, 10]} />
              <meshStandardMaterial
                ref={tipMatRef}
                color="#ffd2a6"
                emissive="#ff9f43"
                emissiveIntensity={0.15}
                roughness={0.5}
              />
            </mesh>
          </group>

          {SECONDARY_FINGERS.map((f, idx) => (
            <mesh
              key={idx}
              position={[f.x, f.y, -0.045]}
              rotation={[Math.PI / 2 + 0.72, 0, 0]}
              raycast={NO_RAYCAST}
            >
              <cylinderGeometry args={[0.0075, 0.009, f.len, 8]} />
              <meshStandardMaterial color="#d9a17b" roughness={0.75} />
            </mesh>
          ))}

          <mesh
            position={[-0.038, -0.004, -0.015]}
            rotation={[Math.PI / 2 - 0.35, 0, 0.55]}
            raycast={NO_RAYCAST}
          >
            <cylinderGeometry args={[0.009, 0.011, 0.052, 8]} />
            <meshStandardMaterial color="#dfaa84" roughness={0.74} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
