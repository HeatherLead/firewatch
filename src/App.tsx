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
import { MapOverlay } from '@/ui/MapOverlay'
import { PinboardOverlay } from '@/ui/PinboardOverlay'
import { QuickViewDrawer } from '@/ui/QuickViewDrawer'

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

function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return true
  try {
    const testCanvas = document.createElement('canvas')
    return Boolean(testCanvas.getContext('webgl2') ?? testCanvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function App() {
  const quality = usePortfolioStore((s) => s.quality)
  const setQuickViewOpen = usePortfolioStore((s) => s.setQuickViewOpen)
  const [onTracker, setOnTracker] = useState<boolean>(isTrackerRoute)
  const [webglFailed] = useState<boolean>(() => !isWebGLAvailable())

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

      {webglFailed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm text-amber-100/85">
            WebGL is unavailable in this browser. Open Quick View to read the full portfolio.
          </p>
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="cursor-pointer rounded-lg bg-[#d9532f] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#be4423]"
          >
            Open Quick View
          </button>
        </div>
      ) : (
        <Canvas
          shadows={quality === 'high' && 'percentage'}
          dpr={quality === 'high' ? [1, 1.5] : [1, 1]}
          camera={{ position: SEATED_CAMERA_POSITION, fov: 56, near: 0.08, far: 400 }}
          gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <LookoutScene />
          </Suspense>
          {showDebug && <Perf position="top-left" />}
        </Canvas>
      )}

      <FocusHud />
      <PinboardOverlay />
      <MapOverlay />
      <BookReaderOverlay />
      <ContactPaperOverlay />
      <QuickViewDrawer />

      <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-amber-300/20 bg-[#1b1218]/80 px-3 py-2 text-xs text-amber-100/85 backdrop-blur-sm">
        <span className="pointer-events-none">
          Phase 4 Content — 1–4 stations · Q Quick View · L Lamp · Esc back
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
