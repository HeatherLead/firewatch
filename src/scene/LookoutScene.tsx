import '@/shaders/cabinLighting'
import { useCallback, useRef, useState } from 'react'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { createDayNightSnapshot, type DayNightSnapshot } from '@/content/timeKeyframes'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { CabinFurniture } from '@/scene/furniture/CabinFurniture'
import { ContactDeskSet } from '@/scene/objects/ContactDeskSet'
import { DeskAtmosphere } from '@/scene/objects/DeskAtmosphere'
import { DeskLamp } from '@/scene/objects/DeskLamp'
import { ExperienceMap } from '@/scene/objects/ExperienceMap'
import { Pinboard } from '@/scene/objects/Pinboard'
import { ProjectBooks } from '@/scene/objects/ProjectBooks'
import { VisitorHand } from '@/scene/objects/VisitorHand'
import { Landscape } from '@/scene/outdoors/Landscape'
import { SkySystem } from '@/scene/outdoors/SkySystem'
import { CabinShell } from '@/scene/room/CabinShell'
import { SunShafts } from '@/scene/room/SunShafts'
import { CameraRig } from '@/systems/CameraRig'
import { SceneLighting } from '@/systems/SceneLighting'
import { SceneWarmup } from '@/systems/SceneWarmup'

/**
 * Lookout Cabin 3D Scene Root.
 * Combines the centralized 240s day/night lighting & sky system, 360° Firewatch landscape,
 * cabin architecture, furniture, and portfolio stations.
 */
export function LookoutScene() {
  const snapshotRef = useRef<DayNightSnapshot>(createDayNightSnapshot())
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const quality = usePortfolioStore((s) => s.quality)

  return (
    <>
      <CameraRig />
      <VisitorHand />

      <SceneLighting snapshotRef={snapshotRef} />
      <SkySystem snapshotRef={snapshotRef} />
      <Landscape snapshotRef={snapshotRef} />

      <CabinShell />
      <SunShafts />
      <CabinFurniture />

      {/* Portfolio interactive stations */}
      <Pinboard />
      <ExperienceMap />
      <ProjectBooks />
      <DeskLamp />
      <ContactDeskSet />
      <DeskAtmosphere />

      <SceneWarmup onReady={onReady} />
      {ready && (
        <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.76}
            luminanceSmoothing={0.28}
            intensity={0.42}
            radius={0.62}
          />
          <Vignette offset={0.34} darkness={0.35} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  )
}
