import { useEffect, useRef, useState } from 'react'
import { PROFILE } from '@/content/profile'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { prefersReducedMotion } from '@/systems/preferences'

/** Long enough to take in the picture when everything is already cached */
const MIN_SHOW_MS = 1800
const ZOOM_MS = 1700
const FADE_MS = 900

const skipRequested = () => new URLSearchParams(window.location.search).get('skipIntro') === '1'

/**
 * The lookout tower while the cabin loads, then a flight through one of its windows into the
 * chair. Skipping, or a system set to reduced motion, fades straight to the cabin.
 */
export function LoadingOverlay() {
  const stage = usePortfolioStore((s) => s.introStage)
  const setStage = usePortfolioStore((s) => s.setIntroStage)
  const progress = usePortfolioStore((s) => s.loadProgress)
  const ready = usePortfolioStore((s) => s.sceneReady)
  const [skipped, setSkipped] = useState(skipRequested)
  /** Stays set after the zoom, so the picture does not shrink back while it fades */
  const [flown, setFlown] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (stage === 'loading') {
      if (!ready) return
      const wait = skipped ? 0 : Math.max(MIN_SHOW_MS - performance.now(), 0)
      const timer = window.setTimeout(() => {
        const fly = !skipped && !prefersReducedMotion()
        setFlown(fly)
        setStage(fly ? 'zooming' : 'arriving')
      }, wait)
      return () => window.clearTimeout(timer)
    }
    if (stage === 'zooming') {
      const timer = window.setTimeout(() => setStage('arriving'), skipped ? 0 : ZOOM_MS)
      return () => window.clearTimeout(timer)
    }
    if (stage === 'arriving') {
      const timer = window.setTimeout(() => setStage('done'), FADE_MS)
      return () => window.clearTimeout(timer)
    }
  }, [stage, ready, skipped, setStage])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      rootRef.current?.style.setProperty('--px', String(1 - (e.clientX / window.innerWidth) * 2))
      rootRef.current?.style.setProperty('--py', String(1 - (e.clientY / window.innerHeight) * 2))
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  if (stage === 'done') return null

  return (
    <div
      ref={rootRef}
      data-stage={stage}
      data-flown={flown}
      className={`intro fixed inset-0 z-30 overflow-hidden bg-[#1583cf] ${stage === 'arriving' ? 'pointer-events-none' : ''}`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <img src="/loading.jpg" alt="" fetchPriority="high" draggable={false} className="intro-picture" />
      <div className="intro-shade absolute inset-0" />
      {/* Light that fills the view as the flight passes through the window */}
      <div className="intro-light absolute inset-0" />

      <div className="intro-ui absolute inset-0 flex flex-col items-center justify-between px-6 pb-8 pt-[9vh] text-center sm:pb-12">
        <div>
          <h1 className="font-poppins text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(6,40,80,0.5)] sm:text-6xl">
            {PROFILE.name}
          </h1>
        </div>

        <div className="flex w-full max-w-xs flex-col items-center gap-4">
          <div className="w-full">
            <div
              role="progressbar"
              aria-label="Loading the cabin"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className="h-1 w-full overflow-hidden rounded-full bg-white/25"
            >
              <div
                className="h-full w-full origin-left rounded-full bg-[#ffc46b] transition-transform duration-500 ease-out"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/90">
              {skipped && !ready ? 'Opening as soon as the cabin is ready' : 'Climbing up to the lookout'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#ffeed3]">
            <button
              type="button"
              onClick={() => setSkipped(true)}
              disabled={skipped}
              className="cursor-pointer rounded-lg border border-white/20 bg-black/25 px-3.5 py-2 transition hover:bg-black/45 disabled:cursor-default disabled:opacity-50"
            >
              Skip intro
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
