/**
 * Max 3 close hero trees on the right & back windows with 3 distinct silhouettes:
 * 1) Full layered spruce (right window)
 * 2) Tall slender alpine fir (right-back corner)
 * 3) Weathered crooked snag / windswept pine (back window)
 */
export function BigTrees() {
  return (
    <group name="big-trees">
      {/* 1. Right window — Classic full layered Christmas spruce */}
      <group position={[14.5, -5.6, -3.2]} scale={1.08}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.18, 0.3, 3.0, 6]} />
          <meshLambertMaterial color="#3b261d" />
        </mesh>
        <mesh position={[0, 3.4, 0]}>
          <coneGeometry args={[1.85, 3.3, 7]} />
          <meshLambertMaterial color="#183129" flatShading />
        </mesh>
        <mesh position={[0, 5.1, 0]} rotation={[0, 0.4, 0]}>
          <coneGeometry args={[1.4, 2.9, 7]} />
          <meshLambertMaterial color="#1b362d" flatShading />
        </mesh>
        <mesh position={[0, 6.6, 0]} rotation={[0, 0.8, 0]}>
          <coneGeometry args={[0.9, 2.3, 7]} />
          <meshLambertMaterial color="#1e3c32" flatShading />
        </mesh>
      </group>

      {/* 2. Right-back corner — Tall slender alpine fir with 4 spaced narrow boughs */}
      <group position={[11.8, -5.6, 10.6]} scale={1.15}>
        <mesh position={[0, 3.9, 0]}>
          <cylinderGeometry args={[0.1, 0.24, 7.8, 6]} />
          <meshLambertMaterial color="#37231a" />
        </mesh>
        {[
          { y: 3.1, r: 1.25, h: 1.5 },
          { y: 4.5, r: 1.05, h: 1.4 },
          { y: 5.8, r: 0.82, h: 1.3 },
          { y: 7.0, r: 0.56, h: 1.2 },
          { y: 7.9, r: 0.34, h: 1.0 },
        ].map((tier, idx) => (
          <mesh key={idx} position={[0, tier.y, 0]} rotation={[0, idx * 0.5, 0]}>
            <coneGeometry args={[tier.r, tier.h, 6]} />
            <meshLambertMaterial color="#1a342c" flatShading />
          </mesh>
        ))}
      </group>

      {/* 3. Back window — Windswept leaning pine with asymmetric boughs */}
      <group position={[-9.8, -5.6, 13.8]} rotation={[0, 0.6, 0.05]} scale={1.02}>
        <mesh position={[0, 2.8, 0]}>
          <cylinderGeometry args={[0.12, 0.25, 5.6, 6]} />
          <meshLambertMaterial color="#3b261d" />
        </mesh>
        <mesh position={[0.2, 4.1, 0]} rotation={[0, 0.2, -0.08]}>
          <coneGeometry args={[1.35, 2.1, 6]} />
          <meshLambertMaterial color="#162b25" flatShading />
        </mesh>
        <mesh position={[-0.15, 5.4, 0.1]} rotation={[0, 1.1, 0.06]}>
          <coneGeometry args={[0.95, 1.9, 6]} />
          <meshLambertMaterial color="#1c352d" flatShading />
        </mesh>
        <mesh position={[0.08, 6.4, 0]}>
          <coneGeometry args={[0.55, 1.4, 6]} />
          <meshLambertMaterial color="#203d34" flatShading />
        </mesh>
      </group>
    </group>
  )
}
