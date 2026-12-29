import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { CAMERA_FOCUS_PRESETS } from '@/content/cameraPresets'
import {
  FOCUSABLE_ORDER,
  usePortfolioStore,
} from '@/stores/usePortfolioStore'

/**
 * Hover label, back bar and global keyboard navigation:
 * - Esc returns from any focused station back to the seated view
 * - L toggles the desk lamp and M the sound
 * - 1-4 quick-focus stations from idle
 */
export function FocusHud() {
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const hoveredTarget = usePortfolioStore((s) => s.hoveredTarget)
  const hoveredLabel = usePortfolioStore((s) => s.hoveredLabel)
  const focusTarget = usePortfolioStore((s) => s.focusTarget)
  const requestReturn = usePortfolioStore((s) => s.requestReturn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)
  const toggleMuted = usePortfolioStore((s) => s.toggleMuted)
  const creditsOpen = usePortfolioStore((s) => s.creditsOpen)

  // Single centralized pointer cursor manager for all interactive 3D objects
  useEffect(() => {
    document.body.style.cursor = hoveredTarget ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hoveredTarget])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Leave browser shortcuts alone, and Escape to the open credits dialog
      if (e.ctrlKey || e.metaKey || e.altKey || creditsOpen) return
      if (e.key === 'Escape') {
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

      if (e.key === 'l' || e.key === 'L') {
        toggleLamp()
        return
      }

      if (e.key === 'm' || e.key === 'M') {
        toggleMuted()
        return
      }

      const idx = ['1', '2', '3', '4'].indexOf(e.key)
      if (idx !== -1 && status === 'idle') {
        focusTarget(FOCUSABLE_ORDER[idx])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [status, creditsOpen, focusTarget, requestReturn, toggleLamp, toggleMuted])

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
    </>
  )
}
