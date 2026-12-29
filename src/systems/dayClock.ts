import type { DayPhaseName } from '@/content/timeKeyframes'

/** Time of day, read directly in useFrame. Free of three.js, so the HUD loads before the 3D code. */
export const dayClockState = {
  /** 0 to 1 over one day. 0.27 opens early in the afternoon. */
  progress: 0.27,
  paused: false,
  cycleSeconds: 240,
}

const TRAVEL_SECONDS = 2.6
let travel: { from: number; distance: number; elapsed: number } | null = null

const wrap = (t: number) => ((t % 1) + 1) % 1

export function setDayProgress(t: number) {
  travel = null
  dayClockState.progress = wrap(t)
}

/** Lets the sky run forward to a time of day instead of cutting to it. */
export function travelToTime(t: number) {
  const from = dayClockState.progress
  travel = { from, distance: wrap(t - from), elapsed: 0 }
}

/** Moves the clock on by one frame. */
export function tickDayClock(delta: number) {
  if (travel) {
    travel.elapsed += delta
    const x = Math.min(travel.elapsed / TRAVEL_SECONDS, 1)
    dayClockState.progress = wrap(travel.from + travel.distance * x * x * (3 - 2 * x))
    if (x === 1) travel = null
  } else if (!dayClockState.paused) {
    dayClockState.progress = wrap(dayClockState.progress + delta / dayClockState.cycleSeconds)
  }
}

export function getPhaseForProgress(t: number): DayPhaseName {
  const norm = wrap(t)
  if (norm < 0.25) return 'Morning'
  if (norm < 0.5) return 'Afternoon'
  if (norm < 0.75) return 'Evening'
  return 'Night'
}
