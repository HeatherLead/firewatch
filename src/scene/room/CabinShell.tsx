import { useMemo } from 'react'

/**
 * Parametric greybox of the fire lookout cabin (~0.7x footprint of expanded layout):
 * - Room spans X: [-2.70, 2.70] (5.4m), Y: [0, 2.75], Z: [-2.25, 2.25] (4.5m)
 * - Front wall: 2-pane window (X: -2.52..-0.92), solid pier for board (X: -0.92..+0.78), right window (X: +0.78..+2.28)
 * - Left wall: Pinboard near front + 2-pane window (Z: -0.45..+1.15) where door used to be
 * - Right wall: Cabin door near front-right corner (Z: -1.97..-1.11) + 2-pane window (Z: -0.86..+1.24)
 * - Back wall: 2-pane window (X: -1.20..+1.20)
 * - Corner desk flush in left-front corner (X: -2.70..-1.02, Z: -2.25..-1.63)
 */
export function CabinShell() {
  const plankOffsets = useMemo(
    () => [-2.25, -1.8, -1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35, 1.8, 2.25],
    [],
  )

  return (
    <group name="cabin-shell">
      {/* Floor + subtle plank trim strips */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial color="#583424" roughness={0.88} />
      </mesh>
      {plankOffsets.map((x) => (
        <mesh key={x} position={[x, 0.0015, 0]}>
          <boxGeometry args={[0.015, 0.003, 4.5]} />
          <meshStandardMaterial color="#3c2217" roughness={0.95} />
        </mesh>
      ))}

      {/* Woven Cabin Rug centered beneath the center table */}
      <mesh position={[0, 0.006, 0.05]} receiveShadow>
        <boxGeometry args={[2.0, 0.012, 1.45]} />
        <meshStandardMaterial color="#7b3c29" roughness={0.96} />
      </mesh>

      {/* Ceiling & exposed timber rafters */}
      <mesh position={[0, 2.79, 0]}>
        <boxGeometry args={[5.6, 0.08, 4.7]} />
        <meshStandardMaterial color="#45271b" roughness={0.9} />
      </mesh>
      {[-1.5, 0, 1.5].map((z) => (
        <mesh key={z} position={[0, 2.68, z]}>
          <boxGeometry args={[5.38, 0.14, 0.12]} />
          <meshStandardMaterial color="#381f15" roughness={0.88} />
        </mesh>
      ))}

      {/* Left Wall (X = -2.74): Pinboard section + 2-pane window (Z: -0.45..+1.15) */}
      <group name="left-window-wall">
        <mesh position={[-2.74, 0.505, 0]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 4.58]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        <mesh position={[-2.74, 2.455, 0]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 4.58]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Front-left solid wall hosting Pinboard (Z: -2.29..-0.45) */}
        <mesh position={[-2.74, 1.585, -1.37]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.84]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>
        {/* Back-left solid pier (Z: +1.15..+2.29) */}
        <mesh position={[-2.74, 1.585, 1.72]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.14]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>

        {/* Left window frame & center mullion (Z: -0.45..+1.15, center 0.35, width 1.60) */}
        <mesh position={[-2.71, 1.01, 0.35]} receiveShadow>
          <boxGeometry args={[0.15, 0.05, 1.68]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[-2.72, 2.16, 0.35]}>
          <boxGeometry args={[0.14, 0.05, 1.68]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[-2.73, 1.585, 0.35]}>
          <boxGeometry args={[0.055, 1.14, 0.048]} />
          <meshStandardMaterial color="#452619" roughness={0.82} />
        </mesh>
        <mesh position={[-2.74, 1.585, 0.35]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.6, 1.15]} />
          <meshBasicMaterial color="#ffe9cc" transparent opacity={0.04} depthWrite={false} />
        </mesh>
      </group>

      {/* Front Wall (Z = -2.29): 2-pane window + board pier + right window */}
      <group name="front-window-wall">
        <mesh position={[0, 0.505, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.455, -2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Left corner pillar (X: -2.78..-2.52) */}
        <mesh position={[-2.65, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.26, 1.15, 0.08]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>
        {/* Center solid pier for Experience Map (X: -0.92..+0.78, width 1.70) */}
        <mesh position={[-0.07, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[1.7, 1.15, 0.08]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>
        {/* Right corner pillar (X: +2.28..+2.78) */}
        <mesh position={[2.53, 1.585, -2.29]} receiveShadow>
          <boxGeometry args={[0.5, 1.15, 0.08]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>

        {/* Left Front 2-pane Window (X: -2.52..-0.92, center -1.72, width 1.60) */}
        <mesh position={[-1.72, 1.01, -2.26]} receiveShadow castShadow>
          <boxGeometry args={[1.68, 0.05, 0.15]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[-1.72, 2.16, -2.27]}>
          <boxGeometry args={[1.68, 0.05, 0.14]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[-1.72, 1.585, -2.28]} castShadow>
          <boxGeometry args={[0.048, 1.14, 0.055]} />
          <meshStandardMaterial color="#452619" roughness={0.82} />
        </mesh>
        <mesh position={[-1.72, 1.585, -2.29]}>
          <planeGeometry args={[1.6, 1.15]} />
          <meshBasicMaterial color="#ffe9cc" transparent opacity={0.04} depthWrite={false} />
        </mesh>

        {/* Right Front Window (X: +0.78..+2.28, center +1.53, width 1.50) */}
        <mesh position={[1.53, 1.01, -2.26]} receiveShadow>
          <boxGeometry args={[1.58, 0.05, 0.15]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[1.53, 2.16, -2.27]}>
          <boxGeometry args={[1.58, 0.05, 0.14]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[1.53, 1.585, -2.28]}>
          <boxGeometry args={[0.048, 1.14, 0.055]} />
          <meshStandardMaterial color="#452619" roughness={0.82} />
        </mesh>
        <mesh position={[1.53, 1.585, -2.29]}>
          <planeGeometry args={[1.5, 1.15]} />
          <meshBasicMaterial color="#ffe9cc" transparent opacity={0.04} depthWrite={false} />
        </mesh>
      </group>

      {/* Right Wall (X = +2.74): Door near front-right corner (Z: -1.97..-1.11) + 2-pane window (Z: -0.86..+1.24) */}
      <group name="right-wall">
        {/* Small front-right corner pier (Z: -2.29..-1.97) */}
        <mesh position={[2.74, 1.375, -2.13]} receiveShadow>
          <boxGeometry args={[0.08, 2.75, 0.32]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Header above doorway (Z: -1.97..-1.11, Y: 2.08..2.75) */}
        <mesh position={[2.74, 2.415, -1.54]} receiveShadow>
          <boxGeometry args={[0.08, 0.67, 0.86]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Lower wall under right window (Z: -1.11..+2.29, Y: 0..1.01) */}
        <mesh position={[2.74, 0.505, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 1.01, 3.4]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Upper header over right window (Z: -1.11..+2.29, Y: 2.16..2.75) */}
        <mesh position={[2.74, 2.455, 0.59]} receiveShadow>
          <boxGeometry args={[0.08, 0.59, 3.4]} />
          <meshStandardMaterial color="#73432e" roughness={0.86} />
        </mesh>
        {/* Pier between door and right window (Z: -1.11..-0.86) */}
        <mesh position={[2.74, 1.585, -0.985]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 0.25]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>
        {/* Back-right pier (Z: +1.24..+2.29) */}
        <mesh position={[2.74, 1.585, 1.765]} receiveShadow>
          <boxGeometry args={[0.08, 1.15, 1.05]} />
          <meshStandardMaterial color="#6b3e2a" roughness={0.86} />
        </mesh>

        {/* Right Window Frame & Center Mullion (Z: -0.86..+1.24, center 0.19, width 2.10) */}
        <mesh position={[2.71, 1.01, 0.19]} receiveShadow>
          <boxGeometry args={[0.15, 0.05, 2.18]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[2.72, 2.16, 0.19]}>
          <boxGeometry args={[0.14, 0.05, 2.18]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[2.73, 1.585, 0.19]}>
          <boxGeometry args={[0.055, 1.14, 0.048]} />
          <meshStandardMaterial color="#452619" roughness={0.82} />
        </mesh>
        <mesh position={[2.74, 1.585, 0.19]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.1, 1.15]} />
          <meshBasicMaterial color="#ffe9cc" transparent opacity={0.04} depthWrite={false} />
        </mesh>

        {/* Cabin Door Assembly on Right Wall near front-right corner (Z = -1.54) */}
        <group name="cabin-door" position={[2.72, 0, -1.54]}>
          <mesh position={[-0.02, 1.04, -0.43]}>
            <boxGeometry args={[0.1, 2.08, 0.05]} />
            <meshStandardMaterial color="#452619" roughness={0.84} />
          </mesh>
          <mesh position={[-0.02, 1.04, 0.43]}>
            <boxGeometry args={[0.1, 2.08, 0.05]} />
            <meshStandardMaterial color="#452619" roughness={0.84} />
          </mesh>
          <mesh position={[-0.02, 2.08, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.91]} />
            <meshStandardMaterial color="#452619" roughness={0.84} />
          </mesh>

          {/* Door leaf + upper 2-pane glass */}
          <mesh position={[0.01, 0.54, 0]} receiveShadow>
            <boxGeometry args={[0.045, 1.08, 0.81]} />
            <meshStandardMaterial color="#5f3522" roughness={0.84} />
          </mesh>
          <mesh position={[0.01, 1.57, -0.34]}>
            <boxGeometry args={[0.045, 0.98, 0.13]} />
            <meshStandardMaterial color="#5f3522" roughness={0.84} />
          </mesh>
          <mesh position={[0.01, 1.57, 0.34]}>
            <boxGeometry args={[0.045, 0.98, 0.13]} />
            <meshStandardMaterial color="#5f3522" roughness={0.84} />
          </mesh>
          <mesh position={[0.01, 2.01, 0]}>
            <boxGeometry args={[0.045, 0.1, 0.81]} />
            <meshStandardMaterial color="#5f3522" roughness={0.84} />
          </mesh>
          <mesh position={[0.01, 1.52, 0]}>
            <boxGeometry args={[0.035, 0.88, 0.035]} />
            <meshStandardMaterial color="#452619" roughness={0.82} />
          </mesh>
          <mesh position={[0.01, 1.52, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.55, 0.88]} />
            <meshBasicMaterial color="#ffe9cc" transparent opacity={0.05} depthWrite={false} />
          </mesh>
          <mesh position={[-0.035, 0.98, 0.3]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#c99b49" roughness={0.35} metalness={0.65} />
          </mesh>
        </group>
      </group>

      {/* Back Wall (Z = +2.29): 2-pane window (X: -1.20..+1.20, width 2.40) */}
      <group name="back-window-wall">
        <mesh position={[0, 0.505, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 1.01, 0.08]} />
          <meshStandardMaterial color="#673b28" roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.455, 2.29]} receiveShadow>
          <boxGeometry args={[5.56, 0.59, 0.08]} />
          <meshStandardMaterial color="#673b28" roughness={0.88} />
        </mesh>
        <mesh position={[-1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial color="#623725" roughness={0.88} />
        </mesh>
        <mesh position={[1.99, 1.585, 2.29]} receiveShadow>
          <boxGeometry args={[1.58, 1.15, 0.08]} />
          <meshStandardMaterial color="#623725" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.01, 2.26]}>
          <boxGeometry args={[2.48, 0.05, 0.15]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.16, 2.27]}>
          <boxGeometry args={[2.48, 0.05, 0.14]} />
          <meshStandardMaterial color="#4e2c1d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.585, 2.28]}>
          <boxGeometry args={[0.048, 1.14, 0.055]} />
          <meshStandardMaterial color="#452619" roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.585, 2.29]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.4, 1.15]} />
          <meshBasicMaterial color="#ffe9cc" transparent opacity={0.04} depthWrite={false} />
        </mesh>
      </group>

      {/* Exterior Catwalk Deck & Railing wrapping all 4 sides */}
      <group name="exterior-balcony">
        {/* Front */}
        <mesh position={[0, -0.04, -2.73]}>
          <boxGeometry args={[7.2, 0.08, 0.85]} />
          <meshStandardMaterial color="#492a1c" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.94, -3.11]}>
          <boxGeometry args={[7.2, 0.045, 0.06]} />
          <meshStandardMaterial color="#3d2217" roughness={0.88} />
        </mesh>
        {[-3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0].map((x) => (
          <mesh key={`fr-${x}`} position={[x, 0.47, -3.11]}>
            <boxGeometry args={[0.05, 0.94, 0.05]} />
            <meshStandardMaterial color="#361e14" roughness={0.9} />
          </mesh>
        ))}

        {/* Right */}
        <mesh position={[3.18, -0.04, 0]}>
          <boxGeometry args={[0.85, 0.08, 6.2]} />
          <meshStandardMaterial color="#492a1c" roughness={0.92} />
        </mesh>
        <mesh position={[3.56, 0.94, 0]}>
          <boxGeometry args={[0.06, 0.045, 6.2]} />
          <meshStandardMaterial color="#3d2217" roughness={0.88} />
        </mesh>
        {[-2.4, -1.4, -0.4, 0.6, 1.6, 2.4].map((z) => (
          <mesh key={`rr-${z}`} position={[3.56, 0.47, z]}>
            <boxGeometry args={[0.05, 0.94, 0.05]} />
            <meshStandardMaterial color="#361e14" roughness={0.9} />
          </mesh>
        ))}

        {/* Left */}
        <mesh position={[-3.18, -0.04, 0]}>
          <boxGeometry args={[0.85, 0.08, 6.2]} />
          <meshStandardMaterial color="#492a1c" roughness={0.92} />
        </mesh>
        <mesh position={[-3.56, 0.94, 0]}>
          <boxGeometry args={[0.06, 0.045, 6.2]} />
          <meshStandardMaterial color="#3d2217" roughness={0.88} />
        </mesh>
        {[-2.4, -1.4, -0.4, 0.6, 1.6, 2.4].map((z) => (
          <mesh key={`lr-${z}`} position={[-3.56, 0.47, z]}>
            <boxGeometry args={[0.05, 0.94, 0.05]} />
            <meshStandardMaterial color="#361e14" roughness={0.9} />
          </mesh>
        ))}

        {/* Back */}
        <mesh position={[0, -0.04, 2.73]}>
          <boxGeometry args={[7.2, 0.08, 0.85]} />
          <meshStandardMaterial color="#492a1c" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.94, 3.11]}>
          <boxGeometry args={[7.2, 0.045, 0.06]} />
          <meshStandardMaterial color="#3d2217" roughness={0.88} />
        </mesh>
        {[-3.0, -1.5, 0, 1.5, 3.0].map((x) => (
          <mesh key={`br-${x}`} position={[x, 0.47, 3.11]}>
            <boxGeometry args={[0.05, 0.94, 0.05]} />
            <meshStandardMaterial color="#361e14" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Lookout Desk — anchored flush in Left-Front corner (X: -2.70..-1.02, Z: -2.25..-1.63) */}
      <group name="cabin-desk" position={[-1.86, 0, -1.94]}>
        <mesh position={[0, 0.71, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.036, 0.62]} />
          <meshStandardMaterial color="#6e3e27" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[1.54, 0.065, 0.5]} />
          <meshStandardMaterial color="#522c1b" roughness={0.85} />
        </mesh>
        {[
          [-0.76, 0.345, -0.24],
          [0.76, 0.345, -0.24],
          [-0.76, 0.345, 0.24],
          [0.76, 0.345, 0.24],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
            <boxGeometry args={[0.055, 0.69, 0.055]} />
            <meshStandardMaterial color="#4a2819" roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* Seated Chair Silhouette (aligned with SEATED_CAMERA_POSITION at [-1.78, 1.22, -1.0]) */}
      <group name="visitor-chair" position={[-1.78, 0, -1.0]}>
        <mesh position={[0, 0.45, 0]} receiveShadow>
          <boxGeometry args={[0.5, 0.055, 0.46]} />
          <meshStandardMaterial color="#48281a" roughness={0.85} />
        </mesh>
        {[-0.26, 0.26].map((x) => (
          <mesh key={x} position={[x, 0.63, -0.02]}>
            <boxGeometry args={[0.05, 0.04, 0.38]} />
            <meshStandardMaterial color="#543020" roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
