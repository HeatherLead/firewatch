import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { VisitorArm } from '@/scene/objects/VisitorArm'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

/**
 * The visitor's right arm, held in camera space. It follows the pointer and reaches for books
 * through transient `useFrame` reads, without React renders.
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
        <group rotation={[0.06, 0.04, -0.14]} position={[0, 0, 0.045]} scale={0.72}>
          <VisitorArm />
        </group>
      </group>
    </group>
  )
}
