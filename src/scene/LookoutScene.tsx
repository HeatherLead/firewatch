import { CabinShell } from '@/scene/room/CabinShell'
import { CabinFurniture } from '@/scene/objects/CabinFurniture'
import { GreyboxProps } from '@/scene/objects/GreyboxProps'
import { VisitorHand } from '@/scene/objects/VisitorHand'
import { CameraRig } from '@/systems/CameraRig'

/**
 * Phase 1 Lookout Cabin scene:
 * - Doubled cabin dimensions (7.6m x 6.4m x 3.1m) with wrap-around balcony & 3 windowed walls
 * - Corner desk & all desk/wall props scaled to ~0.68x
 * - Seated CameraRig + stylized VisitorHand pointer
 */
export function LookoutScene() {
  return (
    <>
      <color attach="background" args={['#e58852']} />
      <fog attach="fog" args={['#d97a4a', 16, 95]} />

      <CameraRig />
      <VisitorHand />

      {/* Baseline hybrid lighting (replaced by centralized 240s clock in Phase 2) */}
      <hemisphereLight args={['#ffd9ad', '#4d2c3f', 1.2]} />
      <directionalLight
        position={[4.5, 5.5, -10.0]}
        intensity={2.1}
        color="#ffaa64"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-3.6}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
      {/* Soft warm interior bounce fill across the larger cabin */}
      <pointLight position={[0, 2.35, 0]} intensity={1.3} distance={11} color="#ffc794" />

      <CabinShell />
      <CabinFurniture />
      <GreyboxProps />

      {/* Temporary Firewatch horizon silhouettes outside Front, Right, Left, and Back windows */}
      <group name="greybox-horizon">
        {/* Front vista */}
        <mesh position={[-16, -2, -32]}>
          <coneGeometry args={[18, 15, 5]} />
          <meshStandardMaterial color="#87484f" roughness={1} />
        </mesh>
        <mesh position={[12, -3, -38]}>
          <coneGeometry args={[22, 18, 5]} />
          <meshStandardMaterial color="#67394d" roughness={1} />
        </mesh>
        <mesh position={[-2, -4, -50]}>
          <coneGeometry args={[30, 24, 6]} />
          <meshStandardMaterial color="#4e304a" roughness={1} />
        </mesh>

        {/* Right window vista */}
        <mesh position={[34, -2, -10]}>
          <coneGeometry args={[18, 16, 5]} />
          <meshStandardMaterial color="#7d444d" roughness={1} />
        </mesh>
        <mesh position={[40, -3, 14]}>
          <coneGeometry args={[22, 18, 5]} />
          <meshStandardMaterial color="#5c354c" roughness={1} />
        </mesh>

        {/* Left window / door vista */}
        <mesh position={[-36, -2, 4]}>
          <coneGeometry args={[18, 16, 5]} />
          <meshStandardMaterial color="#78414d" roughness={1} />
        </mesh>

        {/* Back window vista */}
        <mesh position={[-10, -3, 36]}>
          <coneGeometry args={[20, 17, 5]} />
          <meshStandardMaterial color="#6e3e4d" roughness={1} />
        </mesh>
        <mesh position={[14, -4, 42]}>
          <coneGeometry args={[24, 19, 6]} />
          <meshStandardMaterial color="#52314a" roughness={1} />
        </mesh>
      </group>
    </>
  )
}
