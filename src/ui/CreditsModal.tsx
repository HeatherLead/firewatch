import { useEffect, useRef } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { CREDITS } from '@/content/credits'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

/** Every asset, author and license. */
export function CreditsModal() {
  const open = usePortfolioStore((s) => s.creditsOpen)
  const setOpen = usePortfolioStore((s) => s.setCreditsOpen)
  const dialogRef = useRef<HTMLDialogElement>(null)

  // The native dialog traps focus, closes on Escape and hands focus back
  useEffect(() => {
    if (open) dialogRef.current?.showModal()
    else dialogRef.current?.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="credits-title"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      className="m-auto w-[min(40rem,calc(100vw-1.5rem))] rounded-2xl border-2 border-amber-400/30 bg-[#1a1016] p-0 text-[#f7ebd9] shadow-2xl backdrop:bg-black/70"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <header className="flex items-center justify-between border-b border-amber-300/20 bg-[#24151c] px-5 py-3.5">
          <h2 id="credits-title" className="font-serif text-lg font-bold text-amber-100">
            Credits
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close credits"
            className="cursor-pointer rounded-full bg-amber-500/20 p-2 text-amber-200 transition hover:bg-amber-500/35"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-4">
          <p className="text-sm text-amber-100/85">
            Visual style inspired by Firewatch by Campo Santo. Not affiliated.
          </p>
          <ul className="mt-4 divide-y divide-amber-300/10">
            {CREDITS.map((credit) => (
              <li key={credit.name} className="py-3 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  {credit.url ? (
                    <a
                      href={credit.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-amber-100 underline-offset-2 hover:underline"
                    >
                      {credit.name}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="font-semibold text-amber-100">{credit.name}</span>
                  )}
                  <span className="text-xs text-amber-300/85">{credit.license}</span>
                </div>
                <p className="mt-0.5 text-xs text-amber-100/70">
                  {credit.author}. {credit.notes}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  )
}
