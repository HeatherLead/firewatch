import { Leva, useControls } from 'leva'
import { cameraTuning } from '@/systems/cameraTuning'
import { dayClockState } from '@/systems/dayClock'

/** Tuning sliders, only loaded in development or with ?debug. */
export default function DebugPanel() {
  useControls(
    'Seated Camera',
    {
      eyeHeight: { value: cameraTuning.eyeHeight, min: 1, max: 1.5, step: 0.01, onChange: (v: number) => void (cameraTuning.eyeHeight = v) },
      damping: { value: cameraTuning.damping, min: 1.5, max: 14, step: 0.5, onChange: (v: number) => void (cameraTuning.damping = v) },
      maxYawDeg: { value: cameraTuning.maxYawDeg, min: 45, max: 130, step: 1, onChange: (v: number) => void (cameraTuning.maxYawDeg = v) },
    },
    { collapsed: true },
  )
  useControls('Day / Night Cycle', {
    cycleSeconds: { value: dayClockState.cycleSeconds, min: 20, max: 480, step: 10, onChange: (v: number) => void (dayClockState.cycleSeconds = v) },
  })
  return <Leva collapsed />
}
