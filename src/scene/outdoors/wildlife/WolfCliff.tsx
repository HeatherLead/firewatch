import { OUTDOOR_POSITIONS } from '@/scene/outdoors/outdoorConfig'

const WOLF_LEGS: Array<[number, number, number]> = [
  [-0.18, 0.12, 0.06],
  [-0.18, 0.12, -0.06],
  [0.2, 0.14, 0.06],
  [0.2, 0.14, -0.06],
]

/** Howling wolf silhouette perched on a cantilevered rock cliff crag in the front-left valley. */
export function WolfCliff() {
  return (
    <group name="wolf-cliff" position={OUTDOOR_POSITIONS.wolfCliff} rotation={[0, 0.62, 0]}>
      <mesh position={[-1.4, -2.1, 0]} rotation={[0.05, 0.2, 0.18]}>
        <dodecahedronGeometry args={[2.8, 0]} />
        <meshLambertMaterial color="#231e28" flatShading />
      </mesh>
      <mesh position={[0.55, 0.05, 0]} rotation={[0, 0, -1.28]}>
        <coneGeometry args={[1.25, 3.8, 5]} />
        <meshLambertMaterial color="#1c1821" flatShading />
      </mesh>
      <mesh position={[-0.75, -0.4, 0.35]} rotation={[0.1, 0.4, -0.45]}>
        <boxGeometry args={[1.6, 0.9, 1.1]} />
        <meshLambertMaterial color="#28222e" flatShading />
      </mesh>
      <mesh position={[-2.1, -0.5, -0.25]} rotation={[0, -0.2, 0.25]}>
        <dodecahedronGeometry args={[1.35, 0]} />
        <meshLambertMaterial color="#201c26" flatShading />
      </mesh>
      <mesh position={[-2.2, 0.95, 0.15]}>
        <coneGeometry args={[0.48, 1.45, 6]} />
        <meshLambertMaterial color="#162822" flatShading />
      </mesh>

      <group position={[1.15, 0.62, 0]} scale={1.15}>
        <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2 - 0.18]}>
          <capsuleGeometry args={[0.13, 0.42, 4, 6]} />
          <meshLambertMaterial color="#151219" />
        </mesh>
        {WOLF_LEGS.map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <cylinderGeometry args={[0.026, 0.02, 0.34, 5]} />
            <meshLambertMaterial color="#151219" />
          </mesh>
        ))}
        <mesh position={[0.28, 0.48, 0]} rotation={[0, 0, -0.58]}>
          <cylinderGeometry args={[0.065, 0.09, 0.28, 6]} />
          <meshLambertMaterial color="#151219" />
        </mesh>
        <mesh position={[0.38, 0.62, 0]} rotation={[0, 0, 0.78]}>
          <coneGeometry args={[0.06, 0.2, 5]} />
          <meshLambertMaterial color="#151219" />
        </mesh>
        <mesh position={[-0.3, 0.24, 0]} rotation={[0, 0, 0.75]}>
          <cylinderGeometry args={[0.022, 0.036, 0.28, 5]} />
          <meshLambertMaterial color="#151219" />
        </mesh>
      </group>
    </group>
  )
}
