import { useRef } from 'react'
import { createDayNightSnapshot, type DayNightSnapshot } from '@/content/timeKeyframes'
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
import { CameraRig } from '@/systems/CameraRig'
import { SceneLighting } from '@/systems/SceneLighting'

/**
 * Lookout Cabin 3D Scene Root.
 * Combines the centralized 240s day/night lighting & sky system, 360° Firewatch landscape,
 * cabin architecture, furniture, and portfolio stations.
 */
export function LookoutScene() {
  const snapshotRef = useRef<DayNightSnapshot>(createDayNightSnapshot())

  return (
    <>
      <CameraRig />
      <VisitorHand />

      <SceneLighting snapshotRef={snapshotRef} />
      <SkySystem snapshotRef={snapshotRef} />
      <Landscape snapshotRef={snapshotRef} />

      <CabinShell />
      <CabinFurniture />

      {/* Portfolio interactive stations */}
      <Pinboard />
      <ExperienceMap />
      <ProjectBooks />
      <DeskLamp />
      <ContactDeskSet />
      <DeskAtmosphere />
    </>
  )
}
