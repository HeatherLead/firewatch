import type { FocusableTarget } from '@/stores/usePortfolioStore'

export const SEATED_CAMERA_POSITION: [number, number, number] = [-1.78, 1.19, -1.0]

/** Where the visitor stands when the loading flight comes in through the window */
export const ARRIVAL_CAMERA_POSITION: [number, number, number] = [-1.62, 1.5, -0.25]

export interface CameraFocusPreset {
  title: string
  subtitle: string
  position: [number, number, number]
  lookAt: [number, number, number]
}

/**
 * Hand-tuned cinematic camera targets for each interactive station.
 * Computed relative to STATION_POSITIONS in cabinConfig.ts.
 */
export const CAMERA_FOCUS_PRESETS: Record<FocusableTarget, CameraFocusPreset> = {
  pinboard: {
    title: 'Pinboard · About & Links',
    subtitle: 'Obsidian-style pushpin board',
    position: [-1.72, 1.48, -1.06],
    lookAt: [-2.68, 1.48, -1.06],
  },
  map: {
    title: 'Experience Map',
    subtitle: 'Lookout trail & career milestones',
    position: [-0.07, 1.52, -1.18],
    lookAt: [-0.07, 1.54, -2.23],
  },
  books: {
    title: 'Project Books',
    subtitle: 'Click a volume to grab & open it on the desk',
    position: [-1.42, 1.15, -1.32],
    lookAt: [-1.48, 0.76, -1.76],
  },
  contact: {
    title: 'Contact Paper & Quill',
    subtitle: 'Press Enter to fold into envelope & stamp',
    position: [-2.06, 1.2, -1.4],
    lookAt: [-2.08, 0.73, -1.86],
  },
}
