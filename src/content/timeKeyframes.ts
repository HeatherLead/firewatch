import * as THREE from 'three'

export type DayPhaseName = 'Morning' | 'Afternoon' | 'Evening' | 'Night'

export interface TimeKeyframe {
  /** Normalized progress in [0, 1) across the 240s cycle (4 equal 60s phases) */
  t: number
  phase: DayPhaseName
  skyZenith: string
  skyMid: string
  skyHorizon: string
  fogColor: string
  fogNear: number
  fogFar: number
  sunColor: string
  sunIntensity: number
  moonColor: string
  moonIntensity: number
  hemiSky: string
  hemiGround: string
  hemiIntensity: number
  interiorFillColor: string
  interiorFillIntensity: number
  starsOpacity: number
}

/**
 * 4 evenly spaced keyframes (each phase = 60s in a 240s cycle)
 * interpolated purely linearly for a steady, smooth continuous transition.
 */
export const TIME_KEYFRAMES: TimeKeyframe[] = [
  {
    // 0.00 — Morning (warm golden sunrise, gentle sunlight)
    t: 0.0,
    phase: 'Morning',
    skyZenith: '#4c6d9e',
    skyMid: '#cc8975',
    skyHorizon: '#fabc78',
    fogColor: '#e5a46e',
    fogNear: 26,
    fogFar: 175,
    sunColor: '#ffc173',
    sunIntensity: 1.55,
    moonColor: '#9fb0e8',
    moonIntensity: 0.05,
    hemiSky: '#ffd7a3',
    hemiGround: '#4a2c3c',
    hemiIntensity: 0.94,
    interiorFillColor: '#ffd29e',
    interiorFillIntensity: 0.96,
    starsOpacity: 0.08,
  },
  {
    // 0.25 — Afternoon (bright blue sky, strongest daylight, clear mountain visibility)
    t: 0.25,
    phase: 'Afternoon',
    skyZenith: '#2c68b0',
    skyMid: '#6faad9',
    skyHorizon: '#cde4f2',
    fogColor: '#b9d5e6',
    fogNear: 34,
    fogFar: 210,
    sunColor: '#fff5de',
    sunIntensity: 2.35,
    moonColor: '#9fb0e8',
    moonIntensity: 0.0,
    hemiSky: '#d4ebff',
    hemiGround: '#5c4234',
    hemiIntensity: 1.28,
    interiorFillColor: '#fff3df',
    interiorFillIntensity: 1.18,
    starsOpacity: 0.0,
  },
  {
    // 0.50 — Evening (classic Firewatch orange & red sunset, warm interior)
    t: 0.5,
    phase: 'Evening',
    skyZenith: '#382552',
    skyMid: '#b54a42',
    skyHorizon: '#f28744',
    fogColor: '#ce6844',
    fogNear: 24,
    fogFar: 165,
    sunColor: '#ff823d',
    sunIntensity: 1.95,
    moonColor: '#b5c2f2',
    moonIntensity: 0.06,
    hemiSky: '#ffb87a',
    hemiGround: '#3d1e33',
    hemiIntensity: 0.92,
    interiorFillColor: '#ffa05a',
    interiorFillIntensity: 0.92,
    starsOpacity: 0.16,
  },
  {
    // 0.75 — Night (deep blue & purple sky, stars + moon, dim room illumination)
    t: 0.75,
    phase: 'Night',
    skyZenith: '#080717',
    skyMid: '#181436',
    skyHorizon: '#312554',
    fogColor: '#231b42',
    fogNear: 22,
    fogFar: 155,
    sunColor: '#ff6e3b',
    sunIntensity: 0.0,
    moonColor: '#9eb2ff',
    moonIntensity: 0.42,
    hemiSky: '#474c85',
    hemiGround: '#130e24',
    hemiIntensity: 0.38,
    interiorFillColor: '#484878',
    interiorFillIntensity: 0.22,
    starsOpacity: 0.98,
  },
]

export const DAY_CYCLE_DURATION_SECONDS = 240

export interface DayNightSnapshot {
  t: number
  phase: DayPhaseName
  skyZenith: THREE.Color
  skyMid: THREE.Color
  skyHorizon: THREE.Color
  fogColor: THREE.Color
  fogNear: number
  fogFar: number
  sunDir: THREE.Vector3
  sunColor: THREE.Color
  sunIntensity: number
  moonDir: THREE.Vector3
  moonColor: THREE.Color
  moonIntensity: number
  activeLightDir: THREE.Vector3
  activeLightColor: THREE.Color
  activeLightIntensity: number
  hemiSky: THREE.Color
  hemiGround: THREE.Color
  hemiIntensity: number
  interiorFillColor: THREE.Color
  interiorFillIntensity: number
  starsOpacity: number
  moonOpacity: number
}

export function createDayNightSnapshot(): DayNightSnapshot {
  return {
    t: 0.5,
    phase: 'Evening',
    skyZenith: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyHorizon: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogNear: 24,
    fogFar: 165,
    sunDir: new THREE.Vector3(-0.3, 0.25, -0.9),
    sunColor: new THREE.Color(),
    sunIntensity: 1.85,
    moonDir: new THREE.Vector3(0.3, 0.35, -0.85),
    moonColor: new THREE.Color('#9eb2ff'),
    moonIntensity: 0,
    activeLightDir: new THREE.Vector3(-0.3, 0.25, -0.9),
    activeLightColor: new THREE.Color(),
    activeLightIntensity: 1.85,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0.95,
    interiorFillColor: new THREE.Color(),
    interiorFillIntensity: 0.95,
    starsOpacity: 0,
    moonOpacity: 0,
  }
}
