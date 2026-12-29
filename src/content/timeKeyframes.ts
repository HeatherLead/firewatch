import * as THREE from 'three'

export type DayPhaseName = 'Morning' | 'Afternoon' | 'Evening' | 'Night'

export interface TimeKeyframe {
  /** Normalized progress in [0, 1) across the 240s cycle (4 equal 60s phases) */
  t: number
  phase: DayPhaseName
  skyZenith: string
  skyMid: string
  skyHorizon: string
  /** Atmospheric depth ramp for the vista: hazy far range -> mid range -> near ridge -> foreground pines */
  ridgeFar: string
  ridgeMid: string
  ridgeNear: string
  foreground: string
  /** Key-light tint on sunlit slopes, and bare stone tint on cliffs & peaks */
  ridgeLight: string
  rock: string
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
    skyZenith: '#6fa3c4',
    skyMid: '#f3c9a4',
    skyHorizon: '#ffe3ae',
    ridgeFar: '#f0c49c',
    ridgeMid: '#c48a84',
    ridgeNear: '#6b5468',
    foreground: '#1d2736',
    ridgeLight: '#ffd296',
    rock: '#b98a7c',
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
    starsOpacity: 0.0,
  },
  {
    // 0.25 — Afternoon (bright blue sky, strongest daylight, clear mountain visibility)
    t: 0.25,
    phase: 'Afternoon',
    skyZenith: '#9fd08c',
    skyMid: '#c6e68e',
    skyHorizon: '#dbe998',
    ridgeFar: '#8cc793',
    ridgeMid: '#4c9a7c',
    ridgeNear: '#15534d',
    foreground: '#081821',
    ridgeLight: '#e0ec9c',
    rock: '#3f7f6c',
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
    starsOpacity: 0.0,
  },
  {
    // 0.50 — Evening (classic Firewatch orange & red sunset, warm interior)
    t: 0.5,
    phase: 'Evening',
    skyZenith: '#5d2c5a',
    skyMid: '#dc573c',
    skyHorizon: '#ffb84f',
    ridgeFar: '#f3924b',
    ridgeMid: '#bd4b40',
    ridgeNear: '#6b2742',
    foreground: '#210f25',
    ridgeLight: '#ffb35c',
    rock: '#a5503f',
    fogColor: '#ce6844',
    fogNear: 24,
    fogFar: 165,
    sunColor: '#ff823d',
    sunIntensity: 1.95,
    moonColor: '#b5c2f2',
    moonIntensity: 0.06,
    hemiSky: '#ffd2a6',
    hemiGround: '#54384a',
    hemiIntensity: 1.06,
    starsOpacity: 0.0,
  },
  {
    // 0.75 — Night (deep blue & purple sky, stars + moon, dim room illumination)
    t: 0.75,
    phase: 'Night',
    skyZenith: '#070b22',
    skyMid: '#142450',
    skyHorizon: '#335582',
    ridgeFar: '#2b4a75',
    ridgeMid: '#1b325b',
    ridgeNear: '#101e3e',
    foreground: '#070c1b',
    ridgeLight: '#6484bd',
    rock: '#20345a',
    fogColor: '#231b42',
    fogNear: 22,
    fogFar: 155,
    sunColor: '#ff6e3b',
    sunIntensity: 0.0,
    moonColor: '#9eb2ff',
    moonIntensity: 0.42,
    hemiSky: '#5d69a8',
    hemiGround: '#2f2848',
    hemiIntensity: 0.8,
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
  ridgeFar: THREE.Color
  ridgeMid: THREE.Color
  ridgeNear: THREE.Color
  foreground: THREE.Color
  ridgeLight: THREE.Color
  rock: THREE.Color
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
    ridgeFar: new THREE.Color(),
    ridgeMid: new THREE.Color(),
    ridgeNear: new THREE.Color(),
    foreground: new THREE.Color(),
    ridgeLight: new THREE.Color(),
    rock: new THREE.Color(),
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
    starsOpacity: 0,
    moonOpacity: 0,
  }
}
