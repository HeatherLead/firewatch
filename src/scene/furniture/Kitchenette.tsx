import { CABIN_PALETTE } from '@/scene/cabinConfig'

/** Firewatch-inspired back-window kitchen: potbelly stove, oven, sink counter, water jug, and high shelf. */
export function Kitchenette() {
  return (
    <group name="cabin-kitchen" position={[0, 0, 1.94]}>
      {/* Wood-burning Potbelly Stove + Chimney Flue */}
      <group name="potbelly-stove" position={[-1.28, 0, -0.05]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[0.52, 0.04, 0.52]} />
          <meshStandardMaterial color="#252729" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.21, 0.52, 16]} />
          <meshStandardMaterial color={CABIN_PALETTE.ironDark} roughness={0.65} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.04, 16]} />
          <meshStandardMaterial color="#202325" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.68, 0.04]}>
          <cylinderGeometry args={[0.065, 0.065, 2.1, 12]} />
          <meshStandardMaterial color="#2a2d2f" roughness={0.6} metalness={0.35} />
        </mesh>
      </group>

      {/* Cream / White Cabin Stove & Oven */}
      <group name="cabin-stove" position={[-0.62, 0, 0]}>
        <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.86, 0.56]} />
          <meshStandardMaterial color={CABIN_PALETTE.creamEnamel} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.875, 0]} castShadow>
          <boxGeometry args={[0.68, 0.03, 0.58]} />
          <meshStandardMaterial color="#26282a" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.34, -0.285]}>
          <boxGeometry args={[0.52, 0.44, 0.02]} />
          <meshStandardMaterial color="#d4c9b4" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.52, -0.31]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.38, 8]} />
          <meshStandardMaterial color="#b98a42" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.42, -0.32]}>
          <boxGeometry args={[0.16, 0.2, 0.015]} />
          <meshStandardMaterial color="#a93329" roughness={0.9} />
        </mesh>
        {[-0.16, 0.16].map((x, idx) => (
          <mesh key={idx} position={[x, 0.895, -0.04]}>
            <cylinderGeometry args={[0.095, 0.095, 0.015, 16]} />
            <meshStandardMaterial color="#18191a" roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[-0.16, 0.96, -0.04]} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 0.12, 14]} />
          <meshStandardMaterial color="#c66939" roughness={0.35} metalness={0.55} />
        </mesh>
      </group>

      {/* Cream Kitchen Counter + Sink + Water Cooler */}
      <group name="kitchen-counter" position={[0.44, 0, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.34, 0.84, 0.56]} />
          <meshStandardMaterial color={CABIN_PALETTE.counterBase} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.04, 0.6]} />
          <meshStandardMaterial color={CABIN_PALETTE.counterTop} roughness={0.72} />
        </mesh>
        {[-0.42, 0, 0.42].map((x, idx) => (
          <group key={idx} position={[x, 0.42, -0.285]}>
            <mesh>
              <boxGeometry args={[0.38, 0.68, 0.015]} />
              <meshStandardMaterial color="#cfc2ab" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.18, -0.015]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshStandardMaterial color="#4a382c" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Inset Sink & Faucet */}
        <mesh position={[-0.12, 0.882, 0.02]}>
          <boxGeometry args={[0.38, 0.01, 0.3]} />
          <meshStandardMaterial color="#7d8485" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.95, 0.18]}>
          <cylinderGeometry args={[0.012, 0.014, 0.14, 10]} />
          <meshStandardMaterial color="#b98a42" roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[-0.12, 1.01, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.1, 10]} />
          <meshStandardMaterial color="#b98a42" roughness={0.35} metalness={0.65} />
        </mesh>
        {/* Green & White Water Cooler Jug */}
        <group position={[0.42, 0.98, 0.02]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.2, 16]} />
            <meshStandardMaterial color="#2f6647" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.115, 0.125, 0.06, 16]} />
            <meshStandardMaterial color="#efe8d8" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* High Shelf Above Back Window */}
      <group position={[-0.06, 2.26, 0.18]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.45, 0.04, 0.26]} />
          <meshStandardMaterial color="#593221" roughness={0.84} />
        </mesh>
        <mesh position={[-0.82, 0.13, 0]}>
          <boxGeometry args={[0.36, 0.22, 0.22]} />
          <meshStandardMaterial color="#a67249" roughness={0.9} />
        </mesh>
        <mesh position={[-0.18, 0.11, 0]}>
          <boxGeometry args={[0.32, 0.18, 0.2]} />
          <meshStandardMaterial color="#96623d" roughness={0.9} />
        </mesh>
        <mesh position={[0.45, 0.09, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.14, 14]} />
          <meshStandardMaterial color="#2e3133" roughness={0.6} />
        </mesh>
        <mesh position={[0.92, 0.12, 0]}>
          <cylinderGeometry args={[0.11, 0.09, 0.2, 14]} />
          <meshStandardMaterial color="#a93329" roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}
