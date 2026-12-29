import '@/shaders/cabinLighting'
import { useEffect, useRef } from 'react'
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
import { Effects } from '@/systems/Effects'
import { SceneLighting } from '@/systems/SceneLighting'

/**
 * Lookout Cabin 3D Scene Root.
 * Combines the centralized 240s day/night lighting & sky system, 360° Firewatch landscape,
 * cabin architecture, furniture, and portfolio stations.
 */
export function LookoutScene() {
  const snapshotRef = useRef<DayNightSnapshot>(createDayNightSnapshot())
  const reportProgress = usePortfolioStore((s) => s.reportProgress)
  // Mounts once every model has arrived
  useEffect(() => reportProgress(0.75), [reportProgress])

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

      <Effects />
    </>
  )
}
