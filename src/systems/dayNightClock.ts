import * as THREE from 'three'
import {
  DAY_CYCLE_DURATION_SECONDS,
  TIME_KEYFRAMES,
  type DayNightSnapshot,
  type DayPhaseName,
  type TimeKeyframe,
} from '@/content/timeKeyframes'

/**
 * Centralized mutable day/night clock state read directly in useFrame
 * (zero React state re-renders per frame).
 * Initial t = 0.48 starts just as Afternoon enters Firewatch Evening sunset.
 */
export const dayClockState = {
  progress: 0.48,
  paused: false,
  cycleSeconds: DAY_CYCLE_DURATION_SECONDS,
}

/** Normalized clock times at which the sun crosses the horizon. */
const SUNRISE_T = 0.964
const SUNSET_T = 0.56

export function setDayProgress(t: number) {
  dayClockState.progress = ((t % 1) + 1) % 1
}

export function getPhaseForProgress(t: number): DayPhaseName {
  const norm = ((t % 1) + 1) % 1
  if (norm < 0.25) return 'Morning'
  if (norm < 0.5) return 'Afternoon'
  if (norm < 0.75) return 'Evening'
  return 'Night'
}

// Pre-allocated scratch objects so sampling never allocates inside useFrame
const scratchColorA = new THREE.Color()
const scratchColorB = new THREE.Color()

function lerpHexInto(hexA: string, hexB: string, alpha: number, out: THREE.Color) {
  scratchColorA.set(hexA)
  scratchColorB.set(hexB)
  out.copy(scratchColorA).lerp(scratchColorB, alpha)
}

/**
 * Samples and linearly interpolates all environment colors, sun/moon directions,
 * and lighting intensities for normalized progress t in [0, 1).
 */
export function sampleDayNightState(t: number, out: DayNightSnapshot): DayNightSnapshot {
  const norm = ((t % 1) + 1) % 1
  const frames = TIME_KEYFRAMES
  const count = frames.length

  let currIdx = count - 1
  for (let i = 0; i < count; i++) {
    if (norm >= frames[i].t) {
      currIdx = i
    } else {
      break
    }
  }

  const nextIdx = (currIdx + 1) % count
  const a: TimeKeyframe = frames[currIdx]
  const b: TimeKeyframe = frames[nextIdx]

  const span = nextIdx === 0 ? 1 - a.t + b.t : b.t - a.t
  const rawElapsed = norm >= a.t ? norm - a.t : 1 - a.t + norm
  // Linear interpolation across phases for uniform continuous transitions
  const alpha = span > 0 ? THREE.MathUtils.clamp(rawElapsed / span, 0, 1) : 0

  out.t = norm
  out.phase = getPhaseForProgress(norm)

  lerpHexInto(a.skyZenith, b.skyZenith, alpha, out.skyZenith)
  lerpHexInto(a.skyMid, b.skyMid, alpha, out.skyMid)
  lerpHexInto(a.skyHorizon, b.skyHorizon, alpha, out.skyHorizon)
  lerpHexInto(a.ridgeFar, b.ridgeFar, alpha, out.ridgeFar)
  lerpHexInto(a.ridgeMid, b.ridgeMid, alpha, out.ridgeMid)
  lerpHexInto(a.ridgeNear, b.ridgeNear, alpha, out.ridgeNear)
  lerpHexInto(a.foreground, b.foreground, alpha, out.foreground)
  lerpHexInto(a.ridgeLight, b.ridgeLight, alpha, out.ridgeLight)
  lerpHexInto(a.rock, b.rock, alpha, out.rock)
  lerpHexInto(a.fogColor, b.fogColor, alpha, out.fogColor)
  lerpHexInto(a.sunColor, b.sunColor, alpha, out.sunColor)
  lerpHexInto(a.moonColor, b.moonColor, alpha, out.moonColor)
  lerpHexInto(a.hemiSky, b.hemiSky, alpha, out.hemiSky)
  lerpHexInto(a.hemiGround, b.hemiGround, alpha, out.hemiGround)

  out.fogNear = THREE.MathUtils.lerp(a.fogNear, b.fogNear, alpha)
  out.fogFar = THREE.MathUtils.lerp(a.fogFar, b.fogFar, alpha)
  out.hemiIntensity = THREE.MathUtils.lerp(a.hemiIntensity, b.hemiIntensity, alpha)
  out.starsOpacity = THREE.MathUtils.lerp(a.starsOpacity, b.starsOpacity, alpha)

  // Continuous solar arc across the front window:
  // SUNRISE_T (left) -> high afternoon -> low over the ridgeline at 0.50 -> SUNSET_T (right) -> night
  const sunOrbitAngle = (norm - 0.02) * Math.PI * 2
  const sinceSunrise = (norm - SUNRISE_T + 1) % 1
  const dayLength = SUNSET_T - SUNRISE_T + 1
  const sunArc =
    sinceSunrise < dayLength
      ? Math.sin((sinceSunrise / dayLength) * Math.PI)
      : -Math.sin(((sinceSunrise - dayLength) / (1 - dayLength)) * Math.PI)
  const sunElevation = sunArc * 0.72 // peaks ~41 deg in Afternoon, dips below horizon at Night
  const sunAzimuth = THREE.MathUtils.lerp(-0.68, 0.72, norm < 0.75 ? norm / 0.75 : 1 - (norm - 0.75) / 0.25)
  const cosSunEl = Math.cos(sunElevation)
  out.sunDir
    .set(Math.sin(sunAzimuth) * cosSunEl, Math.sin(sunElevation), -Math.cos(sunAzimuth) * cosSunEl)
    .normalize()

  // Continuous lunar arc opposite the sun: visible across the front/right night sky
  const moonElevation = Math.sin(sunOrbitAngle + Math.PI + 0.25) * 0.58
  const moonAzimuth = THREE.MathUtils.lerp(-0.45, 0.52, norm >= 0.55 ? (norm - 0.55) / 0.45 : (norm + 0.45) / 0.45)
  const cosMoonEl = Math.cos(moonElevation)
  out.moonDir
    .set(Math.sin(moonAzimuth) * cosMoonEl, Math.sin(moonElevation), -Math.cos(moonAzimuth) * cosMoonEl)
    .normalize()

  // Scale sun & moon directional intensity by keyframe + horizon height
  const sunVis = THREE.MathUtils.smoothstep(out.sunDir.y, -0.04, 0.22)
  const moonVis = THREE.MathUtils.smoothstep(out.moonDir.y, 0.02, 0.25)

  out.sunIntensity = THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, alpha) * sunVis
  out.moonIntensity = THREE.MathUtils.lerp(a.moonIntensity, b.moonIntensity, alpha) * moonVis
  out.moonOpacity = moonVis

  // Blend active directional shadow light smoothly between Sun (day) and Moon (night)
  if (out.sunIntensity >= out.moonIntensity) {
    out.activeLightDir.copy(out.sunDir)
    out.activeLightColor.copy(out.sunColor)
    out.activeLightIntensity = out.sunIntensity
  } else {
    out.activeLightDir.copy(out.moonDir)
    out.activeLightColor.copy(out.moonColor)
    out.activeLightIntensity = out.moonIntensity
  }

  return out
}
