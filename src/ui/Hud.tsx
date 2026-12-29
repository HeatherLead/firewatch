import { useEffect, useState } from 'react'
import { Info, LampDesk, Volume2, VolumeX } from 'lucide-react'
import { FOCUSABLE_ORDER, usePortfolioStore, type FocusableTarget } from '@/stores/usePortfolioStore'
import { TimeControl } from '@/ui/TimeControl'

const STATION_NAMES: Record<FocusableTarget, string> = {
  pinboard: 'Open the pinboard: about and links',
  map: 'Open the map: experience',
  books: 'Open the books: projects',
  contact: 'Open the letter: contact',
}

/** Tells first-time visitors what to do, until it fades or they open something. */
function Hint() {
  const [shown, setShown] = useState(true)

  useEffect(() => usePortfolioStore.subscribe(({ status }) => status !== 'idle' && setShown(false)), [])

  if (!shown) return null
  return (
    <p
      onAnimationEnd={() => setShown(false)}
      className="hint pointer-events-none absolute inset-x-0 top-3 z-10 mx-auto w-fit max-w-[90vw] rounded-full border border-amber-300/25 bg-[#1b1218]/80 px-4 py-1.5 text-center text-xs text-amber-100 backdrop-blur-md"
    >
      <span className="pointer-coarse:hidden">Move the mouse to look around. Click the pinboard, map, books or letter.</span>
      <span className="hidden pointer-coarse:inline">Drag to look around. Tap the pinboard, map, books or letter.</span>
    </p>
  )
}

/** Corner controls. On phones they step aside while a station is open. */
export function Hud() {
  const idle = usePortfolioStore((s) => s.status === 'idle')
  const arrived = usePortfolioStore((s) => s.introStage === 'done')
  const sceneFailed = usePortfolioStore((s) => s.sceneFailed)
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const muted = usePortfolioStore((s) => s.muted)
  const focusTarget = usePortfolioStore((s) => s.focusTarget)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)
  const toggleMuted = usePortfolioStore((s) => s.toggleMuted)
  const setCreditsOpen = usePortfolioStore((s) => s.setCreditsOpen)

  if (!arrived || sceneFailed) return null

  const corner = `absolute bottom-3 z-20 items-center gap-1.5 sm:bottom-4 ${idle ? 'flex' : 'hidden sm:flex'}`

  return (
    <>
      {/* Keyboard and screen reader route to the 3D objects; appears only when tabbed to */}
      {idle && (
        <nav aria-label="Cabin" className="absolute left-3 top-3 z-20">
          {FOCUSABLE_ORDER.map((id) => (
            <button key={id} type="button" onClick={() => focusTarget(id)} className="hud-button sr-only focus-visible:not-sr-only focus-visible:px-2.5!">
              {STATION_NAMES[id]}
            </button>
          ))}
        </nav>
      )}

      <div className={`${corner} left-3 sm:left-4`}>
        <TimeControl />
      </div>

      <div className={`${corner} right-3 sm:right-4`}>
        <button
          type="button"
          onClick={toggleLamp}
          aria-pressed={lampOn}
          aria-label="Desk lamp"
          title="Desk lamp (L)"
          className={`hud-button ${lampOn ? 'hud-button-on' : ''}`}
        >
          <LampDesk className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={toggleMuted}
          aria-pressed={!muted}
          aria-label="Sound"
          title={muted ? 'Turn sound on (M)' : 'Turn sound off (M)'}
          className={`hud-button ${muted ? '' : 'hud-button-on'}`}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button type="button" onClick={() => setCreditsOpen(true)} aria-label="Credits" title="Credits" className="hud-button">
          <Info className="h-4 w-4" />
        </button>
      </div>

      <Hint />
    </>
  )
}
