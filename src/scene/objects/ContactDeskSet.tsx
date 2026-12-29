import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import {
  ENVELOPE_REST_POS,
  STAMP_REST_POS,
} from '@/scene/objects/contact/contactConstants'
import { DeskQuill } from '@/scene/objects/contact/DeskQuill'
import { RubberStamp } from '@/scene/objects/contact/RubberStamp'
import { Envelope, FoldingLetter, LetterSheet, ReceivedMail } from '@/scene/objects/contact/Stationery'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

/**
 * Contact desk station orchestrating:
 * - Normal flat letter paper + live-writing quill (`DeskQuill`)
 * - Separate resting envelope & rubber stamp (`RubberStamp`)
 * - GSAP choreography: fold paper -> insert into envelope -> close flap -> stamp
 */
export function ContactDeskSet() {
  const contactStage = usePortfolioStore((s) => s.contactStage)

  const letterGroupRef = useRef<THREE.Group>(null)
  const letterBottomFlapRef = useRef<THREE.Group>(null)
  const letterTopFlapRef = useRef<THREE.Group>(null)
  const envelopeGroupRef = useRef<THREE.Group>(null)
  const envelopeFlapRef = useRef<THREE.Group>(null)
  const stampMarkRef = useRef<THREE.Mesh>(null)
  const stampRef = useRef<THREE.Group>(null)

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
      envFlap.rotation.set(-Math.PI * 0.93, 0, 0)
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

    letter.visible = true
    letter.position.set(0, 0.004, 0)
    letter.scale.set(1, 1, 1)
    bottom.rotation.set(0, 0, 0)
    top.rotation.set(0, 0, 0)
    stampMark.scale.set(0.001, 0.001, 0.001)

    const tl = gsap.timeline()
    tl.to(bottom.rotation, { x: -Math.PI + 0.04, duration: 0.34, ease: 'power2.inOut' }, 0)
      .to(top.rotation, { x: Math.PI - 0.04, duration: 0.34, ease: 'power2.inOut' }, 0.14)
      .to(env.position, { x: 0, y: 0.005, z: -0.02, duration: 0.42, ease: 'power2.inOut' }, 0.25)
      .to(env.rotation, { y: 0, duration: 0.42, ease: 'power2.inOut' }, 0.25)
      .to(letter.position, { y: 0.055, z: 0.075, duration: 0.24, ease: 'power2.out' }, 0.5)
      .to(letter.scale, { x: 0.84, y: 1, z: 0.84, duration: 0.24, ease: 'power2.out' }, 0.5)
      .to(letter.position, { y: 0.0085, z: -0.02, duration: 0.32, ease: 'power2.inOut' }, 0.72)
      .set(letter, { visible: false }, 1.04)
      .to(envFlap.rotation, { x: 0, duration: 0.28, ease: 'power2.inOut' }, 1.02)
      .to(stamp.position, { x: 0.04, y: 0.12, z: 0, duration: 0.26, ease: 'power2.out' }, 1.18)
      .to(stamp.rotation, { x: 0.08, z: -0.06, duration: 0.22, ease: 'power2.out' }, 1.18)
      .to(stamp.position, { y: 0.017, duration: 0.14, ease: 'power3.in' }, 1.44)
      .to(stamp.rotation, { x: 0, z: 0, duration: 0.12 }, 1.44)
      .to(stampMark.scale, { x: 1, y: 1, z: 1, duration: 0.12, ease: 'back.out(2)' }, 1.56)
      .to(stamp.position, { y: 0.08, duration: 0.16, ease: 'power2.out' }, 1.62)
      .to(
        stamp.position,
        { x: STAMP_REST_POS[0], y: STAMP_REST_POS[1], z: STAMP_REST_POS[2], duration: 0.3, ease: 'power2.inOut' },
        1.76,
      )

    return () => {
      tl.kill()
    }
  }, [contactStage])

  return (
    <group
      name="station-contact-desk"
      position={STATION_POSITIONS.contactDesk}
      rotation={[0, 0.12, 0]}
      scale={CABIN_DIMS.propScale}
    >
      <InteractiveWrapper target="contact" label="Quill & Paper · Contact">
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.42, 0.46]} opacity={0.42} />

        <ReceivedMail position={[-0.24, 0.003, -0.17]} rotation={[0, 0.34, 0]} />
        <LetterSheet visible={!showFoldSequence} />
        <FoldingLetter letterRef={letterGroupRef} bottomRef={letterBottomFlapRef} topRef={letterTopFlapRef} />

        <group ref={envelopeGroupRef} position={ENVELOPE_REST_POS} rotation={[0, 0.14, 0]}>
          <Envelope flapRef={envelopeFlapRef} />
          <mesh ref={stampMarkRef} position={[0.04, 0.016, 0.01]} scale={[0.001, 0.001, 0.001]}>
            <cylinderGeometry args={[0.024, 0.024, 0.003, 18]} />
            <meshStandardMaterial color="#b93326" roughness={0.45} />
          </mesh>
        </group>

        <RubberStamp stampRef={stampRef} />
        <DeskQuill />
      </InteractiveWrapper>
    </group>
  )
}
