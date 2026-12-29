import { Suspense, lazy, useEffect, useState } from 'react'
import { PROFILE } from '@/content/profile'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { AudioDirector } from '@/systems/AudioDirector'
import { GRAPHICS } from '@/systems/preferences'
import { BookReaderOverlay } from '@/ui/BookReaderOverlay'
import { ContactPaperOverlay } from '@/ui/ContactPaperOverlay'
import { CreditsModal } from '@/ui/CreditsModal'
import { FocusHud } from '@/ui/FocusHud'
import { Hud } from '@/ui/Hud'
import { LoadingOverlay } from '@/ui/LoadingOverlay'
import { MapOverlay } from '@/ui/MapOverlay'
import { PinboardOverlay } from '@/ui/PinboardOverlay'
import { SceneBoundary } from '@/ui/SceneBoundary'

const CabinCanvas = lazy(() => import('@/scene/CabinCanvas'))
const DebugPanel = lazy(() => import('@/ui/DebugPanel'))
// Development only: the build leaves the dashboard and its notes out altogether
const TrackerDashboard = import.meta.env.DEV
  ? lazy(() => import('@/ui/TrackerDashboard').then((m) => ({ default: m.TrackerDashboard })))
  : null

const showDebug = import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug')

function isTrackerRoute(): boolean {
  return import.meta.env.DEV && window.location.pathname.replace(/\/+$/, '') === '/tracker'
}

/** Shown when the 3D cabin cannot run at all. */
function NoScene() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="font-poppins text-3xl font-bold">{PROFILE.name}</h1>
      <p className="max-w-sm text-sm text-amber-100/85">
        This portfolio is a 3D cabin, which can't run in this browser. Please try another one, or write to me.
      </p>
      <a
        href={`mailto:${PROFILE.email}`}
        className="rounded-lg bg-[#d9532f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be4423]"
      >
        {PROFILE.email}
      </a>
    </div>
  )
}

export function App() {
  const markSceneFailed = usePortfolioStore((s) => s.markSceneFailed)
  const [onTracker, setOnTracker] = useState<boolean>(isTrackerRoute)

  useEffect(() => {
    const handlePopState = () => setOnTracker(isTrackerRoute())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function navigateTo(path: string) {
    if (window.location.pathname === path) return
    window.history.pushState({}, '', path)
    setOnTracker(isTrackerRoute())
  }

  if (TrackerDashboard && onTracker) {
    return (
      <Suspense
        fallback={
          <div className="flex h-dvh w-screen items-center justify-center bg-[#120d18] text-sm text-amber-200">
            Loading implementation tracker...
          </div>
        }
      >
        <TrackerDashboard onNavigateHome={() => navigateTo('/')} />
      </Suspense>
    )
  }

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#120d1d] text-[#f7ebd9]">
      {GRAPHICS.webgl ? (
        <SceneBoundary onError={markSceneFailed} fallback={<NoScene />}>
          <Suspense fallback={null}>
            <CabinCanvas debug={showDebug} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <NoScene />
      )}

      <Hud />
      <FocusHud />
      <PinboardOverlay />
      <MapOverlay />
      <BookReaderOverlay />
      <ContactPaperOverlay />
      <LoadingOverlay />
      <CreditsModal />
      <AudioDirector />

      {showDebug && (
        <Suspense fallback={null}>
          <DebugPanel />
        </Suspense>
      )}
      {import.meta.env.DEV && (
        <button type="button" onClick={() => navigateTo('/tracker')} className="hud-button absolute bottom-16 left-4 z-20">
          /tracker
        </button>
      )}
    </main>
  )
}

export default App
