import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const NO_RAYCAST = () => null

const HAND_COLORS = {
  Brown: '#e2ad87',
}

/**
 * Stylized low-poly right hand (Quaternius CC0 model) attached in camera space
 * with a Firewatch flannel sleeve cuff and transient `useFrame` pointer tracking.
 */
export function VisitorHand() {
  const anchorRef = useRef<THREE.Group>(null)
  const handRef = useRef<THREE.Group>(null)

  const smoothedOffset = useRef(new THREE.Vector3(0.18, -0.18, -0.44))
  const aimPointLocal = useRef(new THREE.Vector3(0, 0, -2.5))
  const handPosLocal = useRef(new THREE.Vector3(0.18, -0.18, -0.44))
  const upVec = useRef(new THREE.Vector3(0, 1, 0))
  const lookMatrix = useRef(new THREE.Matrix4())
  const targetQuat = useRef(new THREE.Quaternion())
  const reachFactor = useRef(1)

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
          {/* Firewatch flannel sleeve cuff */}
          <mesh position={[0.008, -0.012, 0.15]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.036, 0.044, 0.17, 10]} />
            <meshStandardMaterial color="#8d3625" roughness={0.85} />
          </mesh>
          <mesh position={[0.004, -0.006, 0.062]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <cylinderGeometry args={[0.028, 0.033, 0.04, 10]} />
            <meshStandardMaterial color="#e0aa84" roughness={0.75} />
          </mesh>

          {/* CC0 sculpted low-poly hand model rotated so fingertips point -Z and thumb sits -X */}
          <RecoloredModel
            url="/models/furniture/visitor_hand.glb"
            position={[0, -0.004, -0.015]}
            rotation={[0, Math.PI, 0]}
            scale={0.155}
            materialColors={HAND_COLORS}
            roughness={0.72}
            noRaycast
          />
        </group>
      </group>
    </group>
  )
}
