import { useEffect, useState } from 'react'
import { CloudSun, Moon, Pause, Play, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react'
import type { DayPhaseName } from '@/content/timeKeyframes'
import { dayClockState, getPhaseForProgress, setDayProgress, travelToTime } from '@/systems/dayClock'

const PHASES: { name: DayPhaseName; at: number; icon: LucideIcon }[] = [
  { name: 'Morning', at: 0.03, icon: Sunrise },
  { name: 'Afternoon', at: 0.27, icon: Sun },
  { name: 'Evening', at: 0.51, icon: Sunset },
  { name: 'Night', at: 0.78, icon: Moon },
]
const REFRESH_MS = 200

/** Shows the time of day in the corner; opens to jump, scrub or stop the clock. */
export function TimeControl() {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(dayClockState.progress)
  const [paused, setPaused] = useState(dayClockState.paused)

  useEffect(() => {
    // The scene owns the clock; the HUD only needs a rough reading
    const timer = window.setInterval(() => setProgress(dayClockState.progress), open ? REFRESH_MS : REFRESH_MS * 5)
    return () => window.clearInterval(timer)
  }, [open])

  const current = getPhaseForProgress(progress)
  const Icon = PHASES.find((p) => p.name === current)?.icon ?? CloudSun

  const togglePaused = () => {
    dayClockState.paused = !paused
    setPaused(!paused)
  }

  return (
    <div className="relative">
      {open && (
        <div
          id="time-panel"
          className="absolute bottom-full left-0 mb-2 w-[17rem] rounded-xl border border-amber-300/25 bg-[#1b1218]/92 p-3 text-amber-50 shadow-2xl backdrop-blur-md"
        >
          <div className="grid grid-cols-4 gap-1">
            {PHASES.map(({ name, at, icon: PhaseIcon }) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === current}
                onClick={() => travelToTime(at)}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-medium transition ${
                  name === current ? 'bg-amber-500/25 text-amber-100' : 'text-amber-100/70 hover:bg-white/10'
                }`}
              >
                <PhaseIcon className="h-4 w-4" />
                {name}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePaused}
              aria-label={paused ? 'Let time pass' : 'Stop time'}
              title={paused ? 'Let time pass' : 'Stop time'}
              className="cursor-pointer rounded-lg bg-white/10 p-2 transition hover:bg-white/20"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={0.999}
              step={0.001}
              value={progress}
              aria-label="Time of day"
              aria-valuetext={current}
              onChange={(e) => {
                const t = Number(e.target.value)
                setDayProgress(t)
                setProgress(t)
              }}
              className="h-6 w-full cursor-pointer accent-amber-400"
            />
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="time-panel"
        aria-label={`Time of day: ${current}`}
        title="Change the time of day"
        className="hud-button"
      >
        <Icon className="h-4 w-4 text-amber-300" />
        <span className="hidden sm:inline">{current}</span>
      </button>
    </div>
  )
}
