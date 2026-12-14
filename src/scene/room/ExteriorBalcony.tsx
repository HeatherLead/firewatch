interface BalconySideConfig {
  id: string
  position: [number, number, number]
  rotationY: number
  length: number
  posts: number[]
}

const BALCONY_SIDES: BalconySideConfig[] = [
  { id: 'front', position: [0, 0, -2.73], rotationY: 0, length: 7.2, posts: [-3, -2, -1, 0, 1, 2, 3] },
  { id: 'back', position: [0, 0, 2.73], rotationY: Math.PI, length: 7.2, posts: [-3, -1.5, 0, 1.5, 3] },
  { id: 'right', position: [3.18, 0, 0], rotationY: -Math.PI / 2, length: 6.2, posts: [-2.4, -1.4, -0.4, 0.6, 1.6, 2.4] },
  { id: 'left', position: [-3.18, 0, 0], rotationY: Math.PI / 2, length: 6.2, posts: [-2.4, -1.4, -0.4, 0.6, 1.6, 2.4] },
]

/** Wrap-around exterior catwalk deck and railing outside all four cabin walls. */
export function ExteriorBalcony() {
  return (
    <group name="exterior-balcony">
      {BALCONY_SIDES.map((side) => (
        <group key={side.id} position={side.position} rotation={[0, side.rotationY, 0]}>
          {/* Deck plank */}
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[side.length, 0.08, 0.85]} />
            <meshStandardMaterial color="#492a1c" roughness={0.92} />
          </mesh>
          {/* Top handrail */}
          <mesh position={[0, 0.94, -0.38]}>
            <boxGeometry args={[side.length, 0.045, 0.06]} />
            <meshStandardMaterial color="#3d2217" roughness={0.88} />
          </mesh>
          {/* Vertical balusters */}
          {side.posts.map((x) => (
            <mesh key={x} position={[x, 0.47, -0.38]}>
              <boxGeometry args={[0.05, 0.94, 0.05]} />
              <meshStandardMaterial color="#361e14" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
