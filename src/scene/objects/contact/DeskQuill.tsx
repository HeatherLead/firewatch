import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FIELD_Z, INKWELL_REST } from '@/scene/objects/contact/contactConstants'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const TMP_POS = new THREE.Vector3()
const TMP_EULER = new THREE.Euler()

/** Inkwell and live-writing quill animated transiently from store typing state. */
export function DeskQuill() {
  const quillRef = useRef<THREE.Group>(null)
  const quillPosRef = useRef(new THREE.Vector3(...INKWELL_REST))
  const quillRotRef = useRef(new THREE.Euler(0.2, 0.1, -0.45))

  useFrame((state, delta) => {
    const quill = quillRef.current
    if (!quill) return

    const { contactStage: stage, activeContactField, lastTypedAt } = usePortfolioStore.getState()
    const now = performance.now()
    const isActivelyTyping = stage === 'writing' && lastTypedAt > 0 && now - lastTypedAt < 420
    const isWritingReady = stage === 'writing' && activeContactField !== null

    if (isActivelyTyping && activeContactField) {
      const t = state.clock.elapsedTime
      const targetZ = FIELD_Z[activeContactField] + Math.sin(t * 22) * 0.008
      const targetX = -0.055 + ((Math.sin(t * 7.5) + 1) * 0.5) * 0.11 + Math.sin(t * 28) * 0.006
      TMP_POS.set(targetX, 0.011 + Math.abs(Math.sin(t * 24)) * 0.004, targetZ)
      TMP_EULER.set(0.18 + Math.sin(t * 20) * 0.04, 0.25, -0.34 + Math.cos(t * 22) * 0.06)
    } else if (isWritingReady && activeContactField) {
      const t = state.clock.elapsedTime
      TMP_POS.set(0.065, 0.026 + Math.sin(t * 2.4) * 0.003, FIELD_Z[activeContactField])
      TMP_EULER.set(0.15, 0.2, -0.38)
    } else {
      TMP_POS.set(...INKWELL_REST)
      TMP_EULER.set(0.2, 0.1, -0.45)
    }

    const alpha = 1 - Math.exp(-14 * Math.min(delta, 0.05))
    quillPosRef.current.lerp(TMP_POS, alpha)
    quillRotRef.current.x = THREE.MathUtils.lerp(quillRotRef.current.x, TMP_EULER.x, alpha)
    quillRotRef.current.y = THREE.MathUtils.lerp(quillRotRef.current.y, TMP_EULER.y, alpha)
    quillRotRef.current.z = THREE.MathUtils.lerp(quillRotRef.current.z, TMP_EULER.z, alpha)

    quill.position.copy(quillPosRef.current)
    quill.rotation.copy(quillRotRef.current)
  })

  return (
    <>
      <mesh position={[0.2, 0.03, -0.1]} castShadow>
        <cylinderGeometry args={[0.03, 0.038, 0.06, 14]} />
        <meshStandardMaterial color="#25222a" roughness={0.35} />
      </mesh>

      <group ref={quillRef} position={INKWELL_REST} rotation={[0.2, 0.1, -0.45]}>
        <mesh position={[0, 0.012, 0]} castShadow>
          <coneGeometry args={[0.005, 0.026, 6]} />
          <meshStandardMaterial color="#1f1b24" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.11, 0]} castShadow>
          <coneGeometry args={[0.022, 0.2, 6]} />
          <meshStandardMaterial color="#f2dfc4" roughness={0.7} />
        </mesh>
      </group>
    </>
  )
}
