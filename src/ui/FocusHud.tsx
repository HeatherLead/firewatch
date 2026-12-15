import { useEffect } from 'react'
import { ArrowLeft, FileText, LampDesk } from 'lucide-react'
import { CAMERA_FOCUS_PRESETS } from '@/content/cameraPresets'
import {
  FOCUSABLE_ORDER,
  usePortfolioStore,
  type FocusableTarget,
} from '@/stores/usePortfolioStore'

const SHORT_LABELS: Record<FocusableTarget, string> = {
  pinboard: '1 · Pinboard',
  map: '2 · Map',
  books: '3 · Books',
  contact: '4 · Contact',
}

/**
 * Minimal Phase 3 interaction HUD & global keyboard navigation:
 * - Esc returns from any focused station back to the seated view
 * - L toggles the desk lamp anytime
 * - 1-4 quick-focus stations from idle
 */
export function FocusHud() {
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const hoveredTarget = usePortfolioStore((s) => s.hoveredTarget)
  const hoveredLabel = usePortfolioStore((s) => s.hoveredLabel)
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const quickViewOpen = usePortfolioStore((s) => s.quickViewOpen)
  const focusTarget = usePortfolioStore((s) => s.focusTarget)
  const requestReturn = usePortfolioStore((s) => s.requestReturn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)
  const setQuickViewOpen = usePortfolioStore((s) => s.setQuickViewOpen)

  // Single centralized pointer cursor manager for all interactive 3D objects
  useEffect(() => {
    document.body.style.cursor = hoveredTarget ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hoveredTarget])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quickViewOpen) {
          setQuickViewOpen(false)
          return
        }
        requestReturn()
        return
      }

      const targetEl = e.target as HTMLElement | null
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.isContentEditable)
      ) {
        return
      }

      if (e.key === 'q' || e.key === 'Q') {
        setQuickViewOpen(!quickViewOpen)
        return
      }

      if (quickViewOpen) return

      if (e.key === 'l' || e.key === 'L') {
        toggleLamp()
        return
      }

      const idx = ['1', '2', '3', '4'].indexOf(e.key)
      if (idx !== -1 && status === 'idle') {
        focusTarget(FOCUSABLE_ORDER[idx])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [status, quickViewOpen, focusTarget, requestReturn, toggleLamp, setQuickViewOpen])

  const preset = activeTarget ? CAMERA_FOCUS_PRESETS[activeTarget] : null

  return (
    <>
      {/* Top-Middle Compact Hover Info Pill OR Focused Station Bar */}
      {preset && (status === 'flying' || status === 'focused') ? (
        <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-300/25 bg-[#1b1218]/85 px-3 py-1.5 text-amber-50 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={requestReturn}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-[#1a1016] transition hover:bg-amber-400"
            >
              <ArrowLeft className="h-3 w-3" />
              Back (Esc)
            </button>
            <span className="pr-1 text-[11px] font-medium text-amber-200">
              {hoveredLabel ?? preset.title}
            </span>
          </div>
        </div>
      ) : (
        hoveredLabel && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
            <div className="rounded-full border border-amber-300/30 bg-[#1b1218]/85 px-3 py-1 text-[11px] font-medium text-amber-100 shadow-lg backdrop-blur-md">
              {hoveredLabel}
            </div>
          </div>
        )
      )}

      {/* Bottom-Right Quick Controls (Lamp + Station Shortcuts) */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-wrap items-center justify-end gap-1.5">
        {status === 'idle' &&
          FOCUSABLE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => focusTarget(id)}
              className="cursor-pointer rounded-lg border border-amber-300/20 bg-[#1b1218]/75 px-2.5 py-1.5 text-[11px] font-medium text-amber-100/85 backdrop-blur-sm transition hover:border-amber-300/45 hover:bg-[#2a1b22]"
            >
              {SHORT_LABELS[id]}
            </button>
          ))}

        <button
          type="button"
          onClick={toggleLamp}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-sm transition ${
            lampOn
              ? 'border-amber-400/60 bg-amber-500/25 text-amber-200'
              : 'border-amber-300/20 bg-[#1b1218]/75 text-amber-100/80 hover:border-amber-300/45'
          }`}
          title="Toggle Desk Lamp (L)"
        >
          <LampDesk className="h-3.5 w-3.5" />
          Lamp {lampOn ? 'On' : 'Off'} (L)
        </button>

        <button
          type="button"
          onClick={() => setQuickViewOpen(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300/25 bg-[#1b1218]/80 px-2.5 py-1.5 text-[11px] font-medium text-amber-100 backdrop-blur-sm transition hover:border-amber-300/55 hover:bg-[#2a1b22]"
          title="Accessible 2D Quick View (Q)"
        >
          <FileText className="h-3.5 w-3.5 text-amber-300" />
          Quick View (Q)
        </button>
      </div>
    </>
  )
}
