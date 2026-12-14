import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'

const STAG_LEGS: Array<[number, number, number]> = [
  [-0.24, 0.16, 0.08],
  [-0.24, 0.16, -0.08],
  [0.24, 0.16, 0.08],
  [0.24, 0.16, -0.08],
]

/** Stag silhouette standing on a stepped rocky cliff bluff in the front-right valley. */
export function StagBluff() {
  return (
    <group name="stag-bluff" position={OUTDOOR_POSITIONS.stagBluff} rotation={[0, -0.55, 0]}>
      <mesh position={[0, -1.25, 0]} rotation={[0.05, 0.3, -0.1]}>
        <dodecahedronGeometry args={[2.3, 0]} />
        <meshLambertMaterial color="#25212a" flatShading />
      </mesh>
      <mesh position={[-1.2, -1.55, 0.5]} rotation={[0.15, 0.8, 0.2]}>
        <dodecahedronGeometry args={[1.65, 0]} />
        <meshLambertMaterial color="#2b2631" flatShading />
      </mesh>
      <mesh position={[1.1, -0.7, -0.2]} rotation={[0, 0.2, -0.18]}>
        <boxGeometry args={[1.9, 0.55, 1.5]} />
        <meshLambertMaterial color="#1f1b24" flatShading />
      </mesh>
      <mesh position={[-1.4, -0.05, 0.2]}>
        <coneGeometry args={[0.55, 1.6, 6]} />
        <meshLambertMaterial color="#182b24" flatShading />
      </mesh>

      <group position={[0.45, -0.35, 0]} scale={1.32}>
        <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.18, 0.56, 4, 6]} />
          <meshLambertMaterial color="#16131a" />
        </mesh>
        {STAG_LEGS.map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <cylinderGeometry args={[0.032, 0.025, 0.46, 5]} />
            <meshLambertMaterial color="#16131a" />
          </mesh>
        ))}
        <mesh position={[0.36, 0.68, 0]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[0.075, 0.11, 0.42, 6]} />
          <meshLambertMaterial color="#16131a" />
        </mesh>
        <mesh position={[0.52, 0.88, 0]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.24, 0.12, 0.12]} />
          <meshLambertMaterial color="#16131a" />
        </mesh>
        {[-0.07, 0.07].map((z, idx) => (
          <group key={idx} position={[0.45, 0.96, z]} rotation={[z * 3.5, 0, 0.25]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.015, 0.022, 0.36, 5]} />
              <meshLambertMaterial color="#16131a" />
            </mesh>
            <mesh position={[0.07, 0.2, 0]} rotation={[0, 0, -0.65]}>
              <cylinderGeometry args={[0.01, 0.014, 0.18, 5]} />
              <meshLambertMaterial color="#16131a" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
