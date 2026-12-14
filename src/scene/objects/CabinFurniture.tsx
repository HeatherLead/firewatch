/**
 * Non-interactive cabin furniture greybox:
 * - Longer 3-cushion Couch beside desk (leaving wide clearance for right-wall door)
 * - Wooden Armchair positioned in the space next to the right-wall door
 * - Back-right corner Bed + Corner Bed Shelf
 * - Firewatch-inspired Back-Window Kitchen (potbelly stove + chimney, white stove/oven,
 *   cream counter + sink + water cooler, high window shelf) + Kitchen Table/Island
 */
export function CabinFurniture() {
  return (
    <group name="cabin-furniture">
      {/* 1. Extended Small Couch beside the corner desk (X: -0.78..+1.02, leaves 1.68m for door) */}
      <group name="cabin-couch" position={[0.12, 0, -1.86]}>
        {/* Wooden base frame & legs */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.08, 0.64]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.85} />
        </mesh>
        {[
          [-0.83, 0.08, -0.26],
          [0.83, 0.08, -0.26],
          [-0.83, 0.08, 0.26],
          [0.83, 0.08, 0.26],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[0.06, 0.16, 0.06]} />
            <meshStandardMaterial color="#3c2015" roughness={0.9} />
          </mesh>
        ))}

        {/* 3 Seat cushions */}
        {[-0.53, 0, 0.53].map((x, idx) => (
          <mesh key={idx} position={[x, 0.31, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.51, 0.14, 0.56]} />
            <meshStandardMaterial color="#435749" roughness={0.9} />
          </mesh>
        ))}

        {/* Backrest frame & 3 cushions (stays below front-right window & Experience Map) */}
        <mesh position={[0, 0.54, -0.27]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.52, 0.08]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.85} />
        </mesh>
        {[-0.53, 0, 0.53].map((x, idx) => (
          <mesh key={idx} position={[x, 0.55, -0.18]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.51, 0.38, 0.11]} />
            <meshStandardMaterial color="#4c6252" roughness={0.9} />
          </mesh>
        ))}

        {/* Wooden armrests */}
        {[-0.86, 0.86].map((x, idx) => (
          <mesh key={idx} position={[x, 0.42, 0]} castShadow>
            <boxGeometry args={[0.08, 0.36, 0.64]} />
            <meshStandardMaterial color="#593221" roughness={0.84} />
          </mesh>
        ))}

        {/* Warm accent throw pillows */}
        <mesh position={[-0.64, 0.48, -0.06]} rotation={[0.2, 0.28, -0.1]}>
          <boxGeometry args={[0.24, 0.22, 0.1]} />
          <meshStandardMaterial color="#d46b34" roughness={0.88} />
        </mesh>
        <mesh position={[0.65, 0.48, -0.07]} rotation={[0.18, -0.25, 0.08]}>
          <boxGeometry args={[0.22, 0.2, 0.09]} />
          <meshStandardMaterial color="#d99b26" roughness={0.88} />
        </mesh>
      </group>

      {/* 2. Cozy Lookout Cot / Bed in Back-Right Corner */}
      <group name="cabin-bed" position={[2.14, 0, 1.22]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.1, 1.88]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.52, 0.91]} receiveShadow>
          <boxGeometry args={[0.98, 0.66, 0.06]} />
          <meshStandardMaterial color="#432518" roughness={0.86} />
        </mesh>
        {[
          [-0.43, 0.12, -0.87],
          [0.43, 0.12, -0.87],
          [-0.43, 0.12, 0.87],
          [0.43, 0.12, 0.87],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[0.07, 0.24, 0.07]} />
            <meshStandardMaterial color="#3c2015" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 0.41, -0.02]} receiveShadow>
          <boxGeometry args={[0.88, 0.16, 1.78]} />
          <meshStandardMaterial color="#dfd3be" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.43, -0.25]} receiveShadow>
          <boxGeometry args={[0.9, 0.15, 1.2]} />
          <meshStandardMaterial color="#c4512b" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.53, 0.65]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[0.58, 0.11, 0.35]} />
          <meshStandardMaterial color="#f5ebd8" roughness={0.88} />
        </mesh>

        {/* 3. Small Corner Shelf tucked at the headboard corner of the bed */}
        <group name="bed-corner-shelf" position={[0.31, 0.88, 0.72]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.032, 0.42]} />
            <meshStandardMaterial color="#593221" roughness={0.82} />
          </mesh>
          <mesh position={[-0.08, 0.09, -0.05]}>
            <cylinderGeometry args={[0.045, 0.055, 0.14, 12]} />
            <meshStandardMaterial color="#b58338" roughness={0.45} metalness={0.45} />
          </mesh>
          <mesh position={[-0.08, 0.09, -0.05]}>
            <cylinderGeometry args={[0.03, 0.03, 0.07, 10]} />
            <meshStandardMaterial color="#ffe5a3" emissive="#ff9f43" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.08, 0.032, 0.06]} rotation={[0, 0.25, 0]}>
            <boxGeometry args={[0.16, 0.03, 0.12]} />
            <meshStandardMaterial color="#2b5954" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* 4. Wooden Reading Chair placed next to the Right-Wall Door (Z = -0.45, clear of door & bed) */}
      <group name="door-side-chair" position={[2.24, 0, -0.45]} rotation={[0, Math.PI / 2 + 0.28, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.05, 0.48]} />
          <meshStandardMaterial color="#5d3522" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.465, 0.01]}>
          <boxGeometry args={[0.44, 0.045, 0.42]} />
          <meshStandardMaterial color="#8f4a31" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.68, 0.21]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.48, 0.045]} />
          <meshStandardMaterial color="#522d1c" roughness={0.84} />
        </mesh>
        {[-0.23, 0.23].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[0.045, 0.04, 0.44]} />
              <meshStandardMaterial color="#5d3522" roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.5, -0.18]}>
              <boxGeometry args={[0.04, 0.18, 0.04]} />
              <meshStandardMaterial color="#4a2819" roughness={0.86} />
            </mesh>
          </group>
        ))}
        {[
          [-0.21, 0.2, -0.2],
          [0.21, 0.2, -0.2],
          [-0.21, 0.2, 0.2],
          [0.21, 0.2, 0.2],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow>
            <boxGeometry args={[0.045, 0.4, 0.045]} />
            <meshStandardMaterial color="#452517" roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* 5. Firewatch-style Kitchen along the Back Window (Z = +1.94, X: -1.5..+1.1) */}
      <group name="cabin-kitchen" position={[0, 0, 1.94]}>
        {/* Wood-burning Potbelly Stove + Tall Chimney Flue */}
        <group name="potbelly-stove" position={[-1.28, 0, -0.05]}>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[0.52, 0.04, 0.52]} />
            <meshStandardMaterial color="#252729" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.21, 0.52, 16]} />
            <meshStandardMaterial color="#2b2f31" roughness={0.65} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.04, 16]} />
            <meshStandardMaterial color="#202325" roughness={0.55} />
          </mesh>
          {/* Chimney pipe rising to ceiling */}
          <mesh position={[0, 1.68, 0.04]}>
            <cylinderGeometry args={[0.065, 0.065, 2.1, 12]} />
            <meshStandardMaterial color="#2a2d2f" roughness={0.6} metalness={0.35} />
          </mesh>
        </group>

        {/* Cream / White Cabin Stove & Oven */}
        <group name="cabin-stove" position={[-0.62, 0, 0]}>
          <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.86, 0.56]} />
            <meshStandardMaterial color="#e6dcc8" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.875, 0]} castShadow>
            <boxGeometry args={[0.68, 0.03, 0.58]} />
            <meshStandardMaterial color="#26282a" roughness={0.55} metalness={0.3} />
          </mesh>
          {/* Oven door + handle + hanging red dish towel */}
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
          {/* Burners & Kettle */}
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

        {/* Long Cream Kitchen Counter + Sink + Green Water Cooler Jug */}
        <group name="kitchen-counter" position={[0.44, 0, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.34, 0.84, 0.56]} />
            <meshStandardMaterial color="#dfd4be" roughness={0.78} />
          </mesh>
          {/* Countertop */}
          <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.04, 0.6]} />
            <meshStandardMaterial color="#cbb98a" roughness={0.72} />
          </mesh>
          {/* Drawer & cabinet fronts */}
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
          {/* Inset Sink + Faucet */}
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
          {/* Green & White Water Cooler Jug (classic Firewatch detail) */}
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

        {/* High Shelf Above the Back Window with Storage Boxes & Hanging Pan */}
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

      {/* 6. Center Wooden Table / Prep Island centered in the cabin */}
      <group name="kitchen-table" position={[0, 0, 0.05]}>
        {/* Wooden tabletop */}
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.045, 0.64]} />
          <meshStandardMaterial color="#593221" roughness={0.8} />
        </mesh>
        {/* Lower open storage shelf */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.03, 0.54]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.86} />
        </mesh>
        {/* Four sturdy legs */}
        {[
          [-0.39, 0.39, -0.25],
          [0.39, 0.39, -0.25],
          [-0.39, 0.39, 0.25],
          [0.39, 0.39, 0.25],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
            <boxGeometry args={[0.055, 0.78, 0.055]} />
            <meshStandardMaterial color="#432518" roughness={0.88} />
          </mesh>
        ))}
        {/* Breadboard, bowl & tin on tabletop */}
        <mesh position={[-0.18, 0.815, 0.04]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.26, 0.02, 0.18]} />
          <meshStandardMaterial color="#b78452" roughness={0.85} />
        </mesh>
        <mesh position={[0.22, 0.84, -0.08]}>
          <cylinderGeometry args={[0.09, 0.06, 0.07, 14]} />
          <meshStandardMaterial color="#e6dac4" roughness={0.65} />
        </mesh>
        {/* Supply crate on lower shelf */}
        <mesh position={[-0.12, 0.4, 0]}>
          <boxGeometry args={[0.3, 0.17, 0.28]} />
          <meshStandardMaterial color="#8c5c38" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}
