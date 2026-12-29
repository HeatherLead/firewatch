import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CABIN_PALETTE } from '@/scene/cabinConfig'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { FIELD_Z, INKWELL_REST } from '@/scene/objects/contact/contactConstants'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const TMP_POS = new THREE.Vector3()
const TMP_EULER = new THREE.Euler()

const INKWELL_COLORS = {
  inkwell: '#25222c',
  ink: '#100e18',
}

const QUILL_COLORS = {
  nib: CABIN_PALETTE.brass,
  feather: '#f4e3c6',
}

/**
 * CC0 sculpted inkwell and feather quill animated transiently from store typing state.
 */
export function DeskQuill() {
  const quillRef = useRef<THREE.Group>(null)
  const quillPosRef = useRef(new THREE.Vector3(...INKWELL_REST))
  const quillRotRef = useRef(new THREE.Euler(0.18, 0.1, -0.32))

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
      TMP_EULER.set(0.18 + Math.sin(t * 20) * 0.04, 0.25, -0.28 + Math.cos(t * 22) * 0.06)
    } else if (isWritingReady && activeContactField) {
      const t = state.clock.elapsedTime
      TMP_POS.set(0.065, 0.026 + Math.sin(t * 2.4) * 0.003, FIELD_Z[activeContactField])
      TMP_EULER.set(0.15, 0.2, -0.32)
    } else {
      TMP_POS.set(...INKWELL_REST)
      TMP_EULER.set(0.18, 0.1, -0.32)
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
      <RecoloredModel
        url="/models/furniture/inkwell.glb"
        position={[0.2, 0, -0.1]}
        scale={0.13}
        materialColors={INKWELL_COLORS}
        roughness={0.35}
        metalness={0.2}
        castShadow
      />

      <group ref={quillRef} position={INKWELL_REST} rotation={[0.18, 0.1, -0.32]}>
        <RecoloredModel
          url="/models/furniture/quill_pen.glb"
          position={[-0.032, 0, 0]}
          scale={0.95}
          materialColors={QUILL_COLORS}
          roughness={0.68}
          castShadow
        />
      </group>
    </>
  )
}
