import { useState, type FormEvent } from 'react'
import {
  BookOpen,
  Code2,
  ExternalLink,
  Mail,
  MapPin,
  Mountain,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { CREDITS } from '@/content/credits'
import { EXPERIENCE_STOPS } from '@/content/experience'
import { PROFILE } from '@/content/profile'
import { PROJECTS } from '@/content/projects'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Accessible 2D fallback / Quick View portfolio drawer for recruiters in a hurry,
 * screen-reader users, reduced-motion environments, or WebGL fallback.
 */
export function QuickViewDrawer() {
  const quickViewOpen = usePortfolioStore((s) => s.quickViewOpen)
  const setQuickViewOpen = usePortfolioStore((s) => s.setQuickViewOpen)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  if (!quickViewOpen) return null

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFeedback({ kind: 'err', text: 'Please fill in your name, email, and message.' })
      return
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setFeedback({ kind: 'err', text: 'Please enter a valid email address.' })
      return
    }

    setSubmitting(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          website,
        }),
      })

      if (res.status === 404 || res.status === 503) {
        setFeedback({
          kind: 'ok',
          text: 'Dispatch validated locally (configure RESEND_API_KEY on Vercel to deliver live emails).',
        })
      } else if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setFeedback({ kind: 'err', text: data.error ?? 'Failed to send message.' })
      } else {
        setFeedback({ kind: 'ok', text: 'Dispatch sent successfully!' })
        setName('')
        setEmail('')
        setMessage('')
      }
    } catch {
      setFeedback({ kind: 'err', text: 'Network error while sending dispatch.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-amber-400/30 bg-[#1a1016] text-[#f7ebd9] shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/20 bg-[#24151c] px-5 py-3.5">
          <div>
            <h1 id="quick-view-title" className="font-serif text-lg font-bold text-amber-100">
              {PROFILE.name} — Quick View Portfolio
            </h1>
            <p className="text-xs text-amber-200/75">{PROFILE.title}</p>
          </div>

          <nav aria-label="Quick view sections" className="flex flex-wrap items-center gap-2 text-xs">
            <a href="#qv-profile" className="rounded px-2 py-1 text-amber-100/80 hover:bg-white/10">
              Profile
            </a>
            <a href="#qv-experience" className="rounded px-2 py-1 text-amber-100/80 hover:bg-white/10">
              Experience
            </a>
            <a href="#qv-projects" className="rounded px-2 py-1 text-amber-100/80 hover:bg-white/10">
              Projects
            </a>
            <a href="#qv-contact" className="rounded px-2 py-1 text-amber-100/80 hover:bg-white/10">
              Contact
            </a>
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close Quick View"
              className="ml-1 cursor-pointer rounded-full bg-amber-500/20 p-1.5 text-amber-200 transition hover:bg-amber-500/35"
            >
              <X className="h-4 w-4" />
            </button>
          </nav>
        </header>

        {/* Scrollable Content */}
        <div className="space-y-8 overflow-y-auto px-5 py-6 sm:px-8">
          {/* Profile & Skills */}
          <section id="qv-profile" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <User className="h-4 w-4" />
                <span>About & Links</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
                <Sparkles className="h-3 w-3" />
                {PROFILE.availability}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-amber-50/90">{PROFILE.bio}</p>

            <div className="flex flex-wrap gap-2">
              {PROFILE.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:border-amber-300/55 hover:bg-amber-500/20"
                >
                  {link.label}
                  <ExternalLink className="h-3 w-3 text-amber-300" />
                </a>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {PROFILE.skills.map((group) => (
                <div
                  key={group.category}
                  className="rounded-xl border border-amber-300/15 bg-[#25171e] p-3.5"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {group.category}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded bg-white/8 px-2 py-0.5 text-[11px] font-medium text-amber-100/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section id="qv-experience" className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Mountain className="h-4 w-4" />
              <span>Career Trail</span>
            </div>

            <div className="space-y-3">
              {[...EXPERIENCE_STOPS].reverse().map((stop) => (
                <article
                  key={stop.id}
                  className="rounded-xl border border-amber-300/15 bg-[#25171e] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-base font-bold text-amber-50">
                        {stop.role} · {stop.organization}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-amber-200/75">
                        <MapPin className="h-3 w-3 text-[#e85d2a]" />
                        {stop.stationName} ({stop.location})
                      </p>
                    </div>
                    <span className="rounded bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                      {stop.period}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-amber-50/85">{stop.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs text-amber-100/80">
                    {stop.highlights.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stop.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-amber-300/20 bg-black/20 px-2 py-0.5 text-[11px] text-amber-200/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section id="qv-projects" className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <BookOpen className="h-4 w-4" />
              <span>Projects</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="flex flex-col justify-between rounded-xl border border-amber-300/15 bg-[#25171e] p-4"
                >
                  <div>
                    <h3 className="font-serif text-base font-bold text-amber-50">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-amber-300/90">
                      {project.tagline}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-amber-50/85">
                      {project.description}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-amber-100/75">
                      <strong className="text-amber-200">Approach:</strong> {project.implementation}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-white/8 px-2 py-0.5 text-[11px] font-medium text-amber-100/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 pt-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-amber-300/25 px-2.5 py-1 text-xs font-semibold text-amber-100 hover:bg-white/10"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        Source
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-[#d9532f] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#be4423]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Contact */}
          <section id="qv-contact" className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Mail className="h-4 w-4" />
              <span>Send a Dispatch</span>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-xl border border-amber-300/15 bg-[#25171e] p-4"
            >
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
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-amber-200/85">Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-amber-300/20 bg-[#170e13] px-3 py-2 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-amber-200/85">Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-amber-300/20 bg-[#170e13] px-3 py-2 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-amber-200/85">Message</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a message..."
                  className="w-full rounded-lg border border-amber-300/20 bg-[#170e13] px-3 py-2 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
                />
              </label>

              {feedback && (
                <p
                  className={`text-xs font-medium ${
                    feedback.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#d9532f] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#be4423] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Sending...' : 'Send Dispatch'}
              </button>
            </form>
          </section>

          {/* Credits */}
          <section className="border-t border-amber-300/15 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300/90">
              Credits & Attributions
            </h2>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {CREDITS.map((credit) => (
                <div
                  key={credit.name}
                  className="rounded-lg border border-amber-300/10 bg-[#22141b] px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 font-semibold text-amber-100">
                    <span>{credit.name}</span>
                    <span className="text-[10px] font-normal text-amber-300/80">
                      {credit.license}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-amber-100/70">{credit.notes}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
