import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SEATED_CAMERA_POSITION } from '@/content/cameraPresets'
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
// The lamp is modelled reaching along +x
const ELBOW: Vec3 = [-0.075, 0.2, 0]
const HEAD: Vec3 = [0.07, 0.305, 0]
/** The shade hangs from HEAD, its open side tipped toward +x */
const TILT: Vec3 = [0, 0, 0.85]
/** Turns +x toward the seated visitor */
const YAW = Math.atan2(
  STATION_POSITIONS.deskLamp[2] - SEATED_CAMERA_POSITION[2],
  SEATED_CAMERA_POSITION[0] - STATION_POSITIONS.deskLamp[0],
)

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
]
/**
 * Pale inner lining. Its normals point away from the bulb: a light this close would burn it out to
 * white, so it glows through its own emissive color instead.
 */
function buildLining(): THREE.BufferGeometry {
  const points = [[0, -0.012], [0.026, -0.014], [0.045, -0.038], [0.059, -0.07], [0.0655, -0.0915]]
  const geo = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 24)
  const { normal } = geo.attributes
  for (let i = 0; i < normal.count; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i))
  return geo
}

/** Red jointed task lamp. Its light stays mounted so shaders never recompile when it is switched. */
export function DeskLamp() {
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)
  const lightRef = useRef<THREE.PointLight>(null)
  const bulbRef = useRef<THREE.MeshStandardMaterial>(null)
  const liningRef = useRef<THREE.MeshStandardMaterial>(null)
  const glow = useRef(0)
  const lining = useMemo(() => buildLining(), [])
  useEffect(() => () => lining.dispose(), [lining])
  const lightAt = useMemo(
    () => new THREE.Vector3(0, -0.085, 0).applyEuler(new THREE.Euler(...TILT)).add(new THREE.Vector3(...HEAD)),
    [],
  )

  useFrame((_, delta) => {
    glow.current = THREE.MathUtils.damp(glow.current, lampOn ? 1 : 0, 7.5, delta)
    if (lightRef.current) lightRef.current.intensity = glow.current * 2.6
    if (bulbRef.current) bulbRef.current.emissiveIntensity = 0.05 + glow.current * 2.2
    if (liningRef.current) liningRef.current.emissiveIntensity = glow.current * 0.75
  })

  return (
    <group name="station-desk-lamp" position={STATION_POSITIONS.deskLamp} rotation={[0, YAW, 0]}>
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
          <mesh geometry={lining}>
            <meshStandardMaterial ref={liningRef} color="#f3e3c0" emissive="#ff9f45" emissiveIntensity={0} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.052, 0]}>
            <sphereGeometry args={[0.024, 16, 12]} />
            <meshStandardMaterial ref={bulbRef} color="#fff2d2" emissive="#ffb35a" emissiveIntensity={0.05} roughness={0.4} />
          </mesh>
        </group>
      </InteractiveWrapper>
    </group>
  )
}
