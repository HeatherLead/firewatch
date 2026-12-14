import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Leva } from 'leva'
import { Perf } from 'r3f-perf'
import { LookoutScene } from '@/scene/LookoutScene'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const showDebug =
  import.meta.env.DEV ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug'))

export function App() {
  const quality = usePortfolioStore((s) => s.quality)

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#120d1d] text-[#f7ebd9]">
      <Leva collapsed hidden={!showDebug} />

      <Canvas
        shadows={quality === 'high'}
        dpr={quality === 'high' ? [1, 1.5] : [1, 1]}
        camera={{ position: [0, 1.8, 4], fov: 50, near: 0.1, far: 250 }}
        gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <LookoutScene />
        </Suspense>
        {showDebug && <Perf position="top-left" />}
      </Canvas>

      <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg border border-amber-300/20 bg-[#1b1218]/75 px-3 py-2 text-xs text-amber-100/80 backdrop-blur-sm">
        Phase 0 Setup Ready — Cabin Greybox starts in Phase 1
      </div>
    </div>
  )
}

export default App
