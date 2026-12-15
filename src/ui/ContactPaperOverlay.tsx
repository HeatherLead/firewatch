import { useCallback, useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { CONTACT_FOLD_DURATION_MS } from '@/scene/objects/contact/contactConstants'
import { usePortfolioStore, type ContactField } from '@/stores/usePortfolioStore'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

/**
 * Paper-styled contact form synced with the 3D quill writing animation
 * and 3D fold-paper -> insert-envelope -> stamp sequence.
 */
export function ContactPaperOverlay() {
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const status = usePortfolioStore((s) => s.status)
  const contactStage = usePortfolioStore((s) => s.contactStage)
  const setContactStage = usePortfolioStore((s) => s.setContactStage)
  const notifyTyping = usePortfolioStore((s) => s.notifyTyping)
  const requestReturn = usePortfolioStore((s) => s.requestReturn)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [statusNote, setStatusNote] = useState<string | null>(null)

  const isVisible = activeTarget === 'contact' && (status === 'focused' || status === 'flying')

  const handleFieldChange = (field: ContactField, value: string) => {
    if (error) setError(null)
    if (field === 'name') setName(value)
    else if (field === 'email') setEmail(value)
    else setMessage(value)
    notifyTyping(field)
  }

  const submitForm = useCallback(async () => {
    if (usePortfolioStore.getState().contactStage !== 'writing') return

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()
    const allEmpty = !trimmedName && !trimmedEmail && !trimmedMessage

    if (!allEmpty) {
      if (!trimmedName || !trimmedEmail || !trimmedMessage) {
        setError('Please fill in your name, email, and message.')
        return
      }
      if (!EMAIL_RE.test(trimmedEmail)) {
        setError('Please enter a valid email address.')
        return
      }
    }

    setError(null)
    setContactStage('folding')

    if (allEmpty) {
      await wait(CONTACT_FOLD_DURATION_MS)
      setStatusNote('Paper folded, placed in envelope & stamped (preview mode).')
      setContactStage('sent')
      return
    }

    let nextNote = 'Folded, enveloped, stamped & sent.'
    try {
      const [response] = await Promise.all([
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
            website,
          }),
        }),
        wait(CONTACT_FOLD_DURATION_MS),
      ])

      if (response.status === 404 || response.status === 503) {
        nextNote = 'Folded, enveloped & stamped locally (configure Resend on Vercel for email delivery).'
      } else if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string }
        setContactStage('writing')
        setError(data.error ?? 'Could not send dispatch. Please try again.')
        return
      }
    } catch {
      await wait(CONTACT_FOLD_DURATION_MS)
      nextNote = 'Folded, enveloped & stamped locally.'
    }

    setStatusNote(nextNote)
    setContactStage('sent')
  }, [name, email, message, website, setContactStage])

  // Allow pressing Enter whenever Contact is selected to fold, envelope & stamp
  useEffect(() => {
    if (!isVisible || contactStage !== 'writing') return

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Enter') return
      const el = e.target as HTMLElement | null
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'BUTTON' ||
          el.isContentEditable)
      ) {
        return
      }
      e.preventDefault()
      void submitForm()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isVisible, contactStage, submitForm])

  if (!isVisible) return null

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void submitForm()
  }

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void submitForm()
    }
  }

  const handleReset = () => {
    setName('')
    setEmail('')
    setMessage('')
    setWebsite('')
    setError(null)
    setStatusNote(null)
    setContactStage('writing')
    notifyTyping('name')
  }

  if (contactStage === 'folding') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-4">
        <div className="rounded-full border border-amber-300/35 bg-[#1b1218]/90 px-3.5 py-1.5 text-[11px] font-medium text-amber-100 shadow-lg backdrop-blur-md">
          Folding paper into envelope & stamping…
        </div>
      </div>
    )
  }

  if (contactStage === 'sent') {
    return (
      <div className="pointer-events-auto fixed inset-x-0 bottom-16 z-20 flex justify-center px-4">
        <div className="flex max-w-sm flex-col items-center gap-2.5 rounded-xl border border-amber-300/30 bg-[#1b1218]/92 px-4 py-3 text-center text-[#f7ebd9] shadow-2xl backdrop-blur-md">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-300">
            Enveloped & Stamped
          </div>
          <p className="text-xs leading-relaxed text-amber-100/85">
            {statusNote ?? 'Letter folded into envelope and stamped.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-md bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/35"
            >
              Write Another Note
            </button>
            <button
              type="button"
              onClick={requestReturn}
              className="cursor-pointer rounded-md border border-amber-300/25 px-3 py-1.5 text-xs font-medium text-amber-100/80 transition hover:bg-amber-300/10"
            >
              Back (Esc)
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`pointer-events-none fixed inset-y-16 left-4 z-20 flex items-center transition-opacity duration-300 sm:left-6 ${
        status === 'focused' ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto relative w-72 rounded-sm border border-[#cbb389] bg-[#f4e6cc]/95 p-4 text-[#2b1d14] shadow-[0_18px_40px_rgba(12,7,9,0.5)] backdrop-blur-sm sm:w-80"
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-[#d9c49d] pb-1.5">
          <h2 className="font-serif text-base font-semibold text-[#23150e]">
            Lookout Dispatch
          </h2>
          <span className="rounded bg-[#e8d5b3] px-2 py-0.5 text-[10px] font-medium text-[#6f4425]">
            Press Enter
          </span>
        </div>

        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="space-y-2.5">
          <label className="block">
            <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wider text-[#6e472b]">
              From (Name)
            </span>
            <input
              type="text"
              value={name}
              onFocus={() => notifyTyping('name')}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              placeholder="Henry / Visitor…"
              className="w-full border-b border-[#b99c6b] bg-transparent py-1 font-serif text-xs text-[#24160e] placeholder-[#9b8059] focus:border-[#9e3f1f] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wider text-[#6e472b]">
              Email
            </span>
            <input
              type="email"
              value={email}
              onFocus={() => notifyTyping('email')}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="you@example.com"
              className="w-full border-b border-[#b99c6b] bg-transparent py-1 font-serif text-xs text-[#24160e] placeholder-[#9b8059] focus:border-[#9e3f1f] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wider text-[#6e472b]">
              Message
            </span>
            <textarea
              rows={3}
              value={message}
              onFocus={() => notifyTyping('message')}
              onChange={(e) => handleFieldChange('message', e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Type a note, or hit Enter to test fold & stamp…"
              className="w-full resize-none rounded border border-[#ccb389] bg-[#f8eedb]/80 p-2 font-serif text-xs leading-relaxed text-[#24160e] placeholder-[#9b8059] focus:border-[#9e3f1f] focus:outline-none"
            />
          </label>
        </div>

        {error && (
          <p className="mt-2 text-[11px] font-medium text-[#9d261d]">{error}</p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#d9c49d] pt-2.5">
          <span className="text-[10px] text-[#785337]">
            Enter folds & stamps
          </span>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-[#9e3f1f] px-3 py-1 text-[11px] font-semibold text-[#fdf4e7] shadow-sm transition hover:bg-[#823117]"
          >
            Fold & Stamp
          </button>
        </div>
      </form>
    </div>
  )
}
