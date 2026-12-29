import { Suspense, lazy, useEffect } from 'react'
import { useProgress } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { SEATED_CAMERA_POSITION } from '@/content/cameraPresets'
import { LookoutScene } from '@/scene/LookoutScene'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })))

/** Everything that needs three.js. Loaded on its own, so the loading screen shows first. */
export default function CabinCanvas({ debug }: { debug: boolean }) {
  const quality = usePortfolioStore((s) => s.quality)
  const reportProgress = usePortfolioStore((s) => s.reportProgress)

  useEffect(() => {
    reportProgress(0.25)
    return useProgress.subscribe(({ progress }) => reportProgress(0.25 + (progress / 100) * 0.5))
  }, [reportProgress])

  return (
    <Canvas
      className="touch-none"
      shadows="percentage"
      dpr={quality === 'high' ? [1, 1.5] : 1}
      camera={{ position: SEATED_CAMERA_POSITION, fov: 56, near: 0.08, far: 400 }}
      // The scene is antialiased in the effect composer's own buffer
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <LookoutScene />
      </Suspense>
      {debug && (
        <Suspense fallback={null}>
          <Perf position="top-left" />
        </Suspense>
      )}
    </Canvas>
  )
}
