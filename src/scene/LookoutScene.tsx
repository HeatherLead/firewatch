import { CabinFurniture } from '@/scene/furniture/CabinFurniture'
import { ContactDeskSet } from '@/scene/objects/ContactDeskSet'
import { DeskAtmosphere } from '@/scene/objects/DeskAtmosphere'
import { DeskLamp } from '@/scene/objects/DeskLamp'
import { ExperienceMap } from '@/scene/objects/ExperienceMap'
import { Pinboard } from '@/scene/objects/Pinboard'
import { ProjectBooks } from '@/scene/objects/ProjectBooks'
import { VisitorHand } from '@/scene/objects/VisitorHand'
import { CabinShell } from '@/scene/room/CabinShell'
import { CameraRig } from '@/systems/CameraRig'

/**
 * Lookout Cabin 3D Scene Root.
 * Composes camera rig, lighting, room architecture, furniture, interactive stations,
 * and exterior horizon silhouettes (replaced by Phase 2 outdoors & 240s clock next).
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
      <pointLight position={[0, 2.35, 0]} intensity={1.3} distance={11} color="#ffc794" />

      <CabinShell />
      <CabinFurniture />

      {/* Portfolio interactive stations */}
      <Pinboard />
      <ExperienceMap />
      <ProjectBooks />
      <DeskLamp />
      <ContactDeskSet />
      <DeskAtmosphere />

      {/* Temporary Firewatch horizon silhouettes outside windows (Phase 2 builds full outdoors) */}
      <group name="greybox-horizon">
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
        <mesh position={[34, -2, -10]}>
          <coneGeometry args={[18, 16, 5]} />
          <meshStandardMaterial color="#7d444d" roughness={1} />
        </mesh>
        <mesh position={[40, -3, 14]}>
          <coneGeometry args={[22, 18, 5]} />
          <meshStandardMaterial color="#5c354c" roughness={1} />
        </mesh>
        <mesh position={[-36, -2, 4]}>
          <coneGeometry args={[18, 16, 5]} />
          <meshStandardMaterial color="#78414d" roughness={1} />
        </mesh>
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
