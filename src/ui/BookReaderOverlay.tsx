import { BookOpen, ChevronLeft, ChevronRight, Code2, ExternalLink, X } from 'lucide-react'
import { PROJECTS } from '@/content/projects'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

/**
 * Open two-page project reader styled like a Firewatch field journal.
 * Fades in once the grabbed 3D book finishes opening on the desk.
 */
export function BookReaderOverlay() {
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const selectedBookId = usePortfolioStore((s) => s.selectedBookId)
  const bookStage = usePortfolioStore((s) => s.bookStage)
  const openBook = usePortfolioStore((s) => s.openBook)
  const requestReturn = usePortfolioStore((s) => s.requestReturn)

  if (activeTarget !== 'books' || (status !== 'focused' && status !== 'flying')) {
    return null
  }

  // If visitor pressed '3' without clicking a specific volume yet, offer quick selector pills
  if (!selectedBookId) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-300/25 bg-[#1b1218]/90 px-4 py-3 shadow-2xl backdrop-blur-md">
          <span className="mr-1 text-xs font-medium text-amber-200">
            Click a book on the desk or pick a volume:
          </span>
          {PROJECTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openBook(p.id)}
              className="cursor-pointer rounded-lg border border-amber-200/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-50 transition hover:border-amber-300/60 hover:bg-amber-500/20"
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (bookStage !== 'open') return null

  const currentIdx = PROJECTS.findIndex((p) => p.id === selectedBookId)
  const project = PROJECTS[currentIdx] ?? PROJECTS[0]
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length]

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-3 pt-14 sm:p-4 sm:pb-16 sm:pt-20">
      <div className="pointer-events-auto relative grid max-h-full w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border-4 border-[#4e2c1d] bg-[#f4e5c8] text-[#2b1a14] shadow-[0_25px_70px_rgba(0,0,0,0.65)] md:grid-cols-2">
        {/* Center spine crease shadow */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-black/10 via-black/20 to-black/10 md:block" />

        {/* Close button */}
        <button
          type="button"
          onClick={requestReturn}
          aria-label="Close book"
          className="absolute right-3 top-3 z-10 cursor-pointer rounded-full bg-[#3a2016]/10 p-1.5 text-[#3a2016] transition hover:bg-[#3a2016]/20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Page: Overview, Problem Solved, Stack & Links */}
        <div className="flex flex-col justify-between border-b border-[#b99c74]/40 p-5 sm:p-8 md:border-b-0 md:border-r">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#8f302b]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                Volume {currentIdx + 1} of {PROJECTS.length}
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold leading-tight text-[#23130d]">
              {project.title}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#6b4433]">{project.tagline}</p>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
                Problem Solved
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#3a251c]">
                {project.problemSolved}
              </p>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
                Tech Stack
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#8f5e3c]/35 bg-[#e6d0a8] px-2.5 py-0.5 text-xs font-semibold text-[#3c2318]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2e1b14] px-3.5 py-2 text-xs font-semibold text-[#f7ebd9] transition hover:bg-[#492c21]"
              >
                <Code2 className="h-3.5 w-3.5" />
                Source Code
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#d9532f] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#c24523]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}
          </div>
        </div>

        {/* Right Page: Description, Implementation, Highlights & Page Navigation */}
        <div className="flex flex-col justify-between bg-[#efe0c0]/70 p-5 sm:p-8">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
              Project Overview
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#3a251c]">{project.description}</p>

            <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
              Technical Implementation
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#3a251c]">{project.implementation}</p>

            <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
              Key Highlights
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#3a251c]">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c95b2b]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#b99c74]/40 pt-4">
            <button
              type="button"
              onClick={() => openBook(prevProject.id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#8f5e3c]/30 bg-white/40 px-3 py-1.5 text-xs font-semibold text-[#3a251c] transition hover:bg-white/70"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {prevProject.spineTitle}
            </button>
            <button
              type="button"
              onClick={() => openBook(nextProject.id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#8f5e3c]/30 bg-white/40 px-3 py-1.5 text-xs font-semibold text-[#3a251c] transition hover:bg-white/70"
            >
              {nextProject.spineTitle}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
