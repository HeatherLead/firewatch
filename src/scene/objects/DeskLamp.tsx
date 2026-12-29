import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { ball, box, cylinder, rod, turned } from '@/scene/room/kit'
import { KitMesh } from '@/scene/room/KitMesh'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const RED = '#c23a26'
const STEEL = '#b9b2a3'
const DARK = '#3a2f2c'

type Vec3 = [number, number, number]
const ELBOW: Vec3 = [-0.075, 0.2, -0.02]
const HEAD: Vec3 = [0.07, 0.305, 0.05]
/** The shade hangs from HEAD, tipped forward over the desk */
const TILT: Vec3 = [0.5, 0, 0.42]

const buildPaint = () => [
  turned(RED, [[0, 0], [0.078, 0], [0.08, 0.008], [0.072, 0.02], [0.03, 0.028], [0.018, 0.042], [0, 0.042]], undefined, undefined, 22),
  box(RED, [0.014, 0.03, 0.03], ELBOW),
]
const buildSteel = () => [
  // Twin arms with a tension spring beside the lower pair
  ...[-0.009, 0.009].flatMap((z) => [
    rod(STEEL, [0, 0.036, z], [ELBOW[0], ELBOW[1], ELBOW[2] + z], 0.0032),
    rod(STEEL, [ELBOW[0], ELBOW[1], ELBOW[2] + z], [HEAD[0], HEAD[1], HEAD[2] + z], 0.0032),
  ]),
  rod(DARK, [-0.004, 0.06, 0], [-0.044, 0.142, -0.012], 0.0062),
  ...[ELBOW, HEAD].map((p) => cylinder(DARK, 0.009, 0.009, 0.036, p, [Math.PI / 2, 0, 0], 12)),
  ball(DARK, 0.012, [0, 0.04, 0]),
]
const buildShade = () => [
  turned(RED, [[0.066, -0.092], [0.062, -0.07], [0.047, -0.035], [0.028, -0.008], [0.02, 0.012], [0.015, 0.026], [0, 0.028]], undefined, undefined, 24),
  // Pale inner lining, wound the other way so it faces the bulb
  turned('#f3e3c0', [[0, -0.012], [0.026, -0.014], [0.045, -0.038], [0.059, -0.07], [0.0655, -0.0915]], undefined, undefined, 24),
]

/** Red jointed task lamp. Its light stays mounted so shaders never recompile when it is switched. */
export function DeskLamp() {
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)
  const lightRef = useRef<THREE.PointLight>(null)
  const bulbRef = useRef<THREE.MeshStandardMaterial>(null)
  const glow = useRef(0)
  const lightAt = useMemo(
    () => new THREE.Vector3(0, -0.085, 0).applyEuler(new THREE.Euler(...TILT)).add(new THREE.Vector3(...HEAD)),
    [],
  )

  useFrame((_, delta) => {
    glow.current = THREE.MathUtils.damp(glow.current, lampOn ? 1 : 0, 7.5, delta)
    if (lightRef.current) lightRef.current.intensity = glow.current * 2.6
    if (bulbRef.current) bulbRef.current.emissiveIntensity = 0.05 + glow.current * 4
  })

  return (
    <group name="station-desk-lamp" position={STATION_POSITIONS.deskLamp} rotation={[0, -0.5, 0]}>
      <pointLight ref={lightRef} position={lightAt} color="#ffb765" intensity={0} distance={5.4} decay={1.5} />

      <InteractiveWrapper
        target="lamp"
        label={lampOn ? 'Turn Lamp Off' : 'Turn Lamp On'}
        alwaysInteractive
        onActivate={toggleLamp}
      >
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.24, 0.24]} opacity={0.55} />
        <KitMesh build={buildPaint} surface="enamel" />
        <KitMesh build={buildSteel} surface="metal" />
        <group position={HEAD} rotation={TILT}>
          <KitMesh build={buildShade} surface="enamel" />
          <mesh position={[0, -0.052, 0]}>
            <sphereGeometry args={[0.024, 16, 12]} />
            <meshStandardMaterial ref={bulbRef} color="#fff2d2" emissive="#ffb35a" emissiveIntensity={0.05} roughness={0.4} />
          </mesh>
        </group>
      </InteractiveWrapper>
    </group>
  )
}
