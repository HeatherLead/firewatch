import { useCallback, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { usePortfolioStore, type QualityMode } from '@/stores/usePortfolioStore'
import { SceneWarmup } from '@/systems/SceneWarmup'

/** The first frames still upload textures and geometry, so the intro waits for a few */
const FRAMES_BEFORE_SHOWING = 4

function ReportDrawn() {
  const markSceneReady = usePortfolioStore((s) => s.markSceneReady)
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === FRAMES_BEFORE_SHOWING) markSceneReady()
  })
  return null
}

const SAMPLE_SECONDS = 5
const SLOW_FPS = 27

/** Switches to low quality when the computer clearly cannot keep up. */
function AdaptiveQuality() {
  const lowerQuality = usePortfolioStore((s) => s.lowerQuality)
  const sample = useRef({ seconds: 0, frames: 0, slow: 0 })
  useFrame((_, delta) => {
    // Long gaps are a hidden tab or a pause, not a slow frame rate
    if (delta > 0.5 || usePortfolioStore.getState().introStage !== 'done') return
    const s = sample.current
    s.seconds += delta
    s.frames++
    if (s.seconds < SAMPLE_SECONDS) return
    s.slow = s.frames / s.seconds < SLOW_FPS ? s.slow + 1 : 0
    s.seconds = s.frames = 0
    if (s.slow === 2) lowerQuality()
  })
  return null
}

/**
 * Post-processing. Low quality keeps only the color grading pass, so both settings share the same
 * colors; bloom, vignette, antialiasing and sun shadows are dropped.
 */
export function Effects() {
  const quality = usePortfolioStore((s) => s.quality)
  const reportProgress = usePortfolioStore((s) => s.reportProgress)
  const [warmFor, setWarmFor] = useState<QualityMode | null>(null)
  const onReady = useCallback(() => {
    setWarmFor(quality)
    reportProgress(0.95)
  }, [quality, reportProgress])

  return (
    <>
      {/* Each setting has its own shaders. The last picture stays up while they compile. */}
      <SceneWarmup key={quality} onReady={onReady} />
      {warmFor === quality && (
        <>
          <ReportDrawn />
          {quality === 'high' ? (
            <EffectComposer multisampling={4}>
              <Bloom mipmapBlur luminanceThreshold={0.76} luminanceSmoothing={0.28} intensity={0.42} radius={0.62} />
              <Vignette offset={0.34} darkness={0.35} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          ) : (
            <EffectComposer multisampling={0}>
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          )}
          {quality === 'high' && <AdaptiveQuality />}
        </>
      )}
    </>
  )
}
