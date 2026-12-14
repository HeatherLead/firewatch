import { Suspense, lazy, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Leva } from 'leva'
import { Perf } from 'r3f-perf'
import { LookoutScene } from '@/scene/LookoutScene'
import { SEATED_CAMERA_POSITION } from '@/content/cameraPresets'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { BookReaderOverlay } from '@/ui/BookReaderOverlay'
import { ContactPaperOverlay } from '@/ui/ContactPaperOverlay'
import { FocusHud } from '@/ui/FocusHud'

const TrackerDashboard = lazy(() =>
  import('@/ui/TrackerDashboard').then((m) => ({ default: m.TrackerDashboard })),
)

const showDebug =
  import.meta.env.DEV ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug'))

function isTrackerRoute(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.pathname.replace(/\/+$/, '') === '/tracker'
}

export function App() {
  const quality = usePortfolioStore((s) => s.quality)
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

  if (onTracker) {
    return (
      <Suspense
        fallback={
          <div className="flex h-screen w-screen items-center justify-center bg-[#120d18] text-sm text-amber-200">
            Loading implementation tracker...
          </div>
        }
      >
        <TrackerDashboard onNavigateHome={() => navigateTo('/')} />
      </Suspense>
    )
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#120d1d] text-[#f7ebd9]">
      <Leva collapsed hidden={!showDebug} />

      <Canvas
        shadows={quality === 'high'}
        dpr={quality === 'high' ? [1, 1.5] : [1, 1]}
        camera={{ position: SEATED_CAMERA_POSITION, fov: 56, near: 0.08, far: 400 }}
        gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <LookoutScene />
        </Suspense>
        {showDebug && <Perf position="top-left" />}
      </Canvas>

      <FocusHud />
      <BookReaderOverlay />
      <ContactPaperOverlay />

      <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-amber-300/20 bg-[#1b1218]/80 px-3 py-2 text-xs text-amber-100/85 backdrop-blur-sm">
        <span className="pointer-events-none">
          Phase 3 Interactions — Click objects or press 1–4 · L for Lamp · Esc to return
        </span>
        {showDebug && (
          <button
            type="button"
            onClick={() => navigateTo('/tracker')}
            className="cursor-pointer rounded bg-amber-500/20 px-2 py-0.5 font-medium text-amber-300 transition hover:bg-amber-500/35"
          >
            /tracker
          </button>
        )}
      </div>
    </div>
  )
}

export default App
