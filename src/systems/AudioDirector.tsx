import { useEffect } from 'react'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { playEffect, setAudible, updateAmbience } from '@/systems/audioManager'
import { dayClockState } from '@/systems/dayClock'

const AMBIENCE_INTERVAL_MS = 400
/** When the stamp lands within the folding sequence (ContactDeskSet) */
const STAMP_DELAY_S = 1.57

/** Turns what happens in the cabin into sound. */
export function AudioDirector() {
  const muted = usePortfolioStore((s) => s.muted)

  useEffect(() => {
    if (muted) return
    const sync = () => setAudible(document.visibilityState === 'visible')
    sync()
    // Sound left on from an earlier visit has to wait for the first click or key
    window.addEventListener('pointerdown', sync, { once: true })
    window.addEventListener('keydown', sync, { once: true })
    document.addEventListener('visibilitychange', sync)
    const timer = window.setInterval(() => updateAmbience(dayClockState.progress), AMBIENCE_INTERVAL_MS)
    return () => {
      window.removeEventListener('pointerdown', sync)
      window.removeEventListener('keydown', sync)
      document.removeEventListener('visibilitychange', sync)
      window.clearInterval(timer)
      setAudible(false)
    }
  }, [muted])

  useEffect(
    () =>
      usePortfolioStore.subscribe((now, before) => {
        if (now.lampOn !== before.lampOn) playEffect('lamp')
        if (now.bookStage !== before.bookStage && now.bookStage !== 'stacked') playEffect('page')
        if (now.status !== before.status && (now.status === 'flying' || now.status === 'returning')) playEffect('move')
        if (now.contactStage === 'folding' && before.contactStage !== 'folding') {
          playEffect('fold')
          playEffect('stamp', STAMP_DELAY_S)
        }
      }),
    [],
  )

  return null
}
