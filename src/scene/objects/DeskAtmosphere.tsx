import { CABIN_DIMS, CABIN_PALETTE } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const RADIO_COLORS = {
  wood: '#3c473e',
  metalMedium: '#262b28',
  metal: CABIN_PALETTE.brass,
}

/**
 * Cozy Firewatch atmospheric props grounding the cabin:
 * - Enamel coffee mug with handle & coffee surface
 * - Two Forks ranger field radio with dial, grille, knobs & indicator LED
 * - Brass lookout binoculars resting on the front windowsill
 * - Brass pocket compass on the desk
 */
export function DeskAtmosphere() {
  return (
    <group name="desk-atmosphere">
      {/* Enamel Firewatch Coffee Mug */}
      <group position={[-1.72, 0.729, -2.02]} scale={CABIN_DIMS.propScale}>
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.16, 0.16]} opacity={0.55} />
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.044, 0.042, 0.1, 18]} />
          <meshStandardMaterial color="#d96b38" roughness={0.42} metalness={0.12} />
        </mesh>
        {/* Cream enamel rim & coffee surface */}
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.042, 0.004, 8, 18]} />
          <meshStandardMaterial color={CABIN_PALETTE.creamEnamel} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.092, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.038, 16]} />
          <meshStandardMaterial color="#2a160d" roughness={0.25} />
        </mesh>
        {/* Handle */}
        <mesh position={[0.046, 0.052, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.025, 0.0055, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#d96b38" roughness={0.45} />
        </mesh>
      </group>

      {/* Two Forks Field Radio (Kenney Furniture Kit) */}
      <group
        position={[-2.46, 0.729, -2.07]}
        rotation={[0, 0.36, 0]}
        scale={CABIN_DIMS.propScale}
      >
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.32, 0.22]} opacity={0.58} />
        <RecoloredModel
          url="/models/furniture/radio_retro.glb"
          scale={0.072}
          materialColors={RADIO_COLORS}
          roughness={0.62}
          metalness={0.22}
          castShadow
          receiveShadow
        />
        {/* Glowing power indicator LED */}
        <mesh position={[0.078, 0.125, 0.042]}>
          <sphereGeometry args={[0.0045, 8, 8]} />
          <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.25} />
        </mesh>
      </group>

      {/* Brass Pocket Compass on the desk */}
      <group position={[-1.82, 0.729, -1.78]} rotation={[0, -0.4, 0]} scale={CABIN_DIMS.propScale}>
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.11, 0.11]} opacity={0.5} />
        <mesh position={[0, 0.008, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.038, 0.016, 18]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.68} />
        </mesh>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.029, 18]} />
          <meshStandardMaterial color="#f5e6c8" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.018, 0]}>
          <boxGeometry args={[0.004, 0.002, 0.042]} />
          <meshStandardMaterial color="#b93326" roughness={0.5} />
        </mesh>
      </group>

      {/* Lookout Brass Binoculars on the Front Windowsill */}
      <group position={[-1.26, 1.036, -2.25]} rotation={[0, -0.28, 0]} scale={0.74}>
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.22, 0.22]} opacity={0.52} />
        {[-0.034, 0.034].map((xOffset) => (
          <mesh
            key={xOffset}
            position={[xOffset, 0.026, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.024, 0.018, 0.145, 14]} />
            <meshStandardMaterial color="#27292b" roughness={0.55} metalness={0.35} />
          </mesh>
        ))}
        {[-0.034, 0.034].map((xOffset) => (
          <mesh
            key={`ring-${xOffset}`}
            position={[xOffset, 0.026, -0.068]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.025, 0.025, 0.016, 14]} />
            <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.028, 0.012]}>
          <boxGeometry args={[0.068, 0.018, 0.036]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.38} metalness={0.65} />
        </mesh>
      </group>
    </group>
  )
}
