import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { CABIN_DIMS, CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { usePortfolioStore, type ContactField } from '@/stores/usePortfolioStore'

const FIELD_Z: Record<ContactField, number> = {
  name: -0.09,
  email: -0.02,
  message: 0.065,
}

const INKWELL_REST = new THREE.Vector3(0.205, 0.032, -0.1)
const ENVELOPE_REST_POS: [number, number, number] = [-0.27, 0.005, -0.02]
const STAMP_REST_POS: [number, number, number] = [0.22, 0.008, 0.1]

const TMP_POS = new THREE.Vector3()
const TMP_EULER = new THREE.Euler()

/**
 * Contact desk station with:
 * - Normal flat letter paper + animated writing quill + inkwell
 * - Separate resting open envelope (left) & wooden rubber stamp + ink pad (right)
 * - GSAP choreography: fold paper -> insert into envelope -> close flap -> stamp
 */
export function ContactDeskSet() {
  const contactStage = usePortfolioStore((s) => s.contactStage)

  const quillRef = useRef<THREE.Group>(null)
  const letterGroupRef = useRef<THREE.Group>(null)
  const letterBottomFlapRef = useRef<THREE.Group>(null)
  const letterTopFlapRef = useRef<THREE.Group>(null)

  const envelopeGroupRef = useRef<THREE.Group>(null)
  const envelopeFlapRef = useRef<THREE.Group>(null)
  const stampMarkRef = useRef<THREE.Mesh>(null)
  const stampRef = useRef<THREE.Group>(null)

  const quillPosRef = useRef(INKWELL_REST.clone())
  const quillRotRef = useRef(new THREE.Euler(0.2, 0.1, -0.45))

  const showFoldSequence = contactStage === 'folding' || contactStage === 'sent'

  useEffect(() => {
    const letter = letterGroupRef.current
    const bottom = letterBottomFlapRef.current
    const top = letterTopFlapRef.current
    const env = envelopeGroupRef.current
    const envFlap = envelopeFlapRef.current
    const stampMark = stampMarkRef.current
    const stamp = stampRef.current
    if (!letter || !bottom || !top || !env || !envFlap || !stampMark || !stamp) return

    gsap.killTweensOf([
      letter.position,
      letter.scale,
      bottom.rotation,
      top.rotation,
      env.position,
      env.rotation,
      envFlap.rotation,
      stampMark.scale,
      stamp.position,
      stamp.rotation,
    ])

    if (contactStage === 'idle' || contactStage === 'writing') {
      letter.visible = false
      letter.position.set(0, 0.004, 0)
      letter.scale.set(1, 1, 1)
      bottom.rotation.set(0, 0, 0)
      top.rotation.set(0, 0, 0)

      env.position.set(...ENVELOPE_REST_POS)
      env.rotation.set(0, 0.14, 0)
      envFlap.rotation.set(-Math.PI * 0.72, 0, 0)
      stampMark.scale.set(0.001, 0.001, 0.001)
      stamp.position.set(...STAMP_REST_POS)
      stamp.rotation.set(0, 0, 0)
      return
    }

    if (contactStage === 'sent') {
      letter.visible = false
      env.position.set(0, 0.005, -0.02)
      env.rotation.set(0, 0, 0)
      envFlap.rotation.set(0, 0, 0)
      stampMark.scale.set(1, 1, 1)
      stamp.position.set(...STAMP_REST_POS)
      stamp.rotation.set(0, 0, 0)
      return
    }

    // contactStage === 'folding': full multi-step 3D fold -> insert -> close -> stamp
    letter.visible = true
    letter.position.set(0, 0.004, 0)
    letter.scale.set(1, 1, 1)
    bottom.rotation.set(0, 0, 0)
    top.rotation.set(0, 0, 0)
    stampMark.scale.set(0.001, 0.001, 0.001)

    const tl = gsap.timeline()

    // 1. Fold normal sheet of paper into thirds
    tl.to(bottom.rotation, { x: -Math.PI + 0.04, duration: 0.34, ease: 'power2.inOut' }, 0)
      .to(top.rotation, { x: Math.PI - 0.04, duration: 0.34, ease: 'power2.inOut' }, 0.14)
      // 2. Slide open envelope into desk center
      .to(env.position, { x: 0, y: 0.005, z: -0.02, duration: 0.42, ease: 'power2.inOut' }, 0.25)
      .to(env.rotation, { y: 0, duration: 0.42, ease: 'power2.inOut' }, 0.25)
      // 3. Lift folded letter and slip it inside the open envelope pocket
      .to(letter.position, { y: 0.055, z: 0.075, duration: 0.24, ease: 'power2.out' }, 0.5)
      .to(letter.scale, { x: 0.84, y: 1, z: 0.84, duration: 0.24, ease: 'power2.out' }, 0.5)
      .to(letter.position, { y: 0.0085, z: -0.02, duration: 0.32, ease: 'power2.inOut' }, 0.72)
      .set(letter, { visible: false }, 1.04)
      // 4. Close the envelope top flap
      .to(envFlap.rotation, { x: 0, duration: 0.28, ease: 'power2.inOut' }, 1.02)
      // 5. Rubber Stamp picks up, stamps onto closed envelope, and returns
      .to(stamp.position, { x: 0.04, y: 0.12, z: 0.0, duration: 0.26, ease: 'power2.out' }, 1.18)
      .to(stamp.rotation, { x: 0.08, z: -0.06, duration: 0.22, ease: 'power2.out' }, 1.18)
      .to(stamp.position, { y: 0.017, duration: 0.14, ease: 'power3.in' }, 1.44)
      .to(stamp.rotation, { x: 0, z: 0, duration: 0.12 }, 1.44)
      .to(stampMark.scale, { x: 1, y: 1, z: 1, duration: 0.12, ease: 'back.out(2)' }, 1.56)
      .to(stamp.position, { y: 0.08, duration: 0.16, ease: 'power2.out' }, 1.62)
      .to(stamp.position, { x: STAMP_REST_POS[0], y: STAMP_REST_POS[1], z: STAMP_REST_POS[2], duration: 0.3, ease: 'power2.inOut' }, 1.76)

    return () => {
      tl.kill()
    }
  }, [contactStage])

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
      TMP_POS.copy(INKWELL_REST)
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
    <group
      name="station-contact-desk"
      position={STATION_POSITIONS.contactDesk}
      rotation={[0, 0.12, 0]}
      scale={CABIN_DIMS.propScale}
    >
      <InteractiveWrapper target="contact" label="Quill & Paper · Contact">
        {/* Normal Seamless Sheet of Paper (shown at rest & while typing) */}
        <mesh position={[0, 0.004, 0]} visible={!showFoldSequence} receiveShadow>
          <boxGeometry args={[0.26, 0.003, 0.33]} />
          <meshStandardMaterial color={CABIN_PALETTE.parchment} roughness={0.9} />
        </mesh>

        {/* 3-Panel Hinged Letter Assembly (takes over smoothly during fold-into-envelope) */}
        <group ref={letterGroupRef} position={[0, 0.004, 0]} visible={false}>
          <mesh receiveShadow>
            <boxGeometry args={[0.258, 0.0028, 0.11]} />
            <meshStandardMaterial color={CABIN_PALETTE.parchment} roughness={0.9} />
          </mesh>
          <group ref={letterBottomFlapRef} position={[0, 0.001, 0.055]}>
            <mesh position={[0, 0, 0.055]} receiveShadow>
              <boxGeometry args={[0.256, 0.0026, 0.11]} />
              <meshStandardMaterial color={CABIN_PALETTE.parchment} roughness={0.9} />
            </mesh>
          </group>
          <group ref={letterTopFlapRef} position={[0, 0.0012, -0.055]}>
            <mesh position={[0, 0, -0.055]} receiveShadow>
              <boxGeometry args={[0.256, 0.0026, 0.11]} />
              <meshStandardMaterial color={CABIN_PALETTE.parchment} roughness={0.9} />
            </mesh>
          </group>
        </group>

        {/* Separate Graybox Envelope (waits left of paper, receives letter, closes & gets stamped) */}
        <group ref={envelopeGroupRef} position={ENVELOPE_REST_POS} rotation={[0, 0.14, 0]}>
          {/* Back sleeve */}
          <mesh position={[0, 0, 0]} receiveShadow>
            <boxGeometry args={[0.24, 0.003, 0.13]} />
            <meshStandardMaterial color="#e0caa6" roughness={0.88} />
          </mesh>
          {/* Front pocket elevated slightly for letter insertion slit */}
          <mesh position={[0, 0.006, 0.004]} receiveShadow castShadow>
            <boxGeometry args={[0.24, 0.003, 0.122]} />
            <meshStandardMaterial color="#ead7b7" roughness={0.88} />
          </mesh>
          {/* Hinged envelope top flap */}
          <group ref={envelopeFlapRef} position={[0, 0.008, -0.058]} rotation={[-Math.PI * 0.72, 0, 0]}>
            <mesh position={[0, 0, 0.036]} receiveShadow castShadow>
              <boxGeometry args={[0.236, 0.0028, 0.072]} />
              <meshStandardMaterial color="#f0dfc1" roughness={0.86} />
            </mesh>
          </group>
          {/* Red postmark/wax stamp mark pressed onto closed envelope */}
          <mesh ref={stampMarkRef} position={[0.04, 0.011, 0.01]} scale={[0.001, 0.001, 0.001]}>
            <cylinderGeometry args={[0.024, 0.024, 0.003, 18]} />
            <meshStandardMaterial color="#b93326" roughness={0.45} />
          </mesh>
        </group>

        {/* Dark-red Ink Pad resting under/beside the stamp */}
        <mesh position={[STAMP_REST_POS[0], 0.0035, STAMP_REST_POS[2]]} receiveShadow castShadow>
          <boxGeometry args={[0.095, 0.007, 0.068]} />
          <meshStandardMaterial color="#4e1918" roughness={0.75} />
        </mesh>

        {/* Wooden & Brass Rubber Stamp */}
        <group ref={stampRef} position={STAMP_REST_POS}>
          {/* Wooden stamp base */}
          <mesh position={[0, 0.008, 0]} castShadow>
            <boxGeometry args={[0.078, 0.014, 0.048]} />
            <meshStandardMaterial color={CABIN_PALETTE.darkWood} roughness={0.65} />
          </mesh>
          {/* Red rubber plate underneath */}
          <mesh position={[0, 0.0005, 0]}>
            <boxGeometry args={[0.074, 0.004, 0.044]} />
            <meshStandardMaterial color="#8f2d24" roughness={0.6} />
          </mesh>
          {/* Brass collar */}
          <mesh position={[0, 0.022, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.016, 12]} />
            <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.45} />
          </mesh>
          {/* Turned wooden handle */}
          <mesh position={[0, 0.052, 0]} castShadow>
            <cylinderGeometry args={[0.021, 0.013, 0.048, 12]} />
            <meshStandardMaterial color={CABIN_PALETTE.deskTop} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.08, 0]} castShadow>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshStandardMaterial color={CABIN_PALETTE.deskTop} roughness={0.55} />
          </mesh>
        </group>

        {/* Inkwell */}
        <mesh position={[0.2, 0.03, -0.1]} castShadow>
          <cylinderGeometry args={[0.03, 0.038, 0.06, 14]} />
          <meshStandardMaterial color="#25222a" roughness={0.35} />
        </mesh>

        {/* Animated Quill */}
        <group ref={quillRef} position={[0.205, 0.032, -0.1]} rotation={[0.2, 0.1, -0.45]}>
          <mesh position={[0, 0.012, 0]} castShadow>
            <coneGeometry args={[0.005, 0.026, 6]} />
            <meshStandardMaterial color="#1f1b24" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.11, 0]} castShadow>
            <coneGeometry args={[0.022, 0.2, 6]} />
            <meshStandardMaterial color="#f2dfc4" roughness={0.7} />
          </mesh>
        </group>
      </InteractiveWrapper>
    </group>
  )
}
