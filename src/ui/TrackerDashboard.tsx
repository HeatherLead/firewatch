import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ClipboardCopy,
  FileText,
  Flame,
  Gauge,
  GitBranch,
  Lightbulb,
  ListChecks,
} from 'lucide-react'
import trackerRaw from '../../IMPLEMENTATION_TRACKER.md?raw'
import { parseTrackerMarkdown, type TrackerStatus } from '@/utils/parseTracker'

interface TrackerDashboardProps {
  onNavigateHome: () => void
}

const STATUS_STYLES: Record<string, string> = {
  DONE: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  APPROVED: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  IN_PROGRESS: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
  NEEDS_REVIEW: 'border-orange-400/45 bg-orange-500/20 text-orange-200',
  CHANGED: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  BLOCKED: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
  OPEN: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
  TODO: 'border-stone-500/35 bg-stone-700/25 text-stone-300',
}

function StatusBadge({ status }: { status: TrackerStatus }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.TODO
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      {status}
    </span>
  )
}

export function TrackerDashboard({ onNavigateHome }: TrackerDashboardProps) {
  const tracker = useMemo(() => parseTrackerMarkdown(trackerRaw), [])
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [showRaw, setShowRaw] = useState(false)
  const [draftChange, setDraftChange] = useState('')
  const [draftPhase, setDraftPhase] = useState('Phase 1')
  const [copiedCr, setCopiedCr] = useState(false)

  const filteredSubPhases = useMemo(() => {
    if (statusFilter === 'ALL') return tracker.subPhases
    return tracker.subPhases.filter((item) => item.status === statusFilter)
  }, [tracker.subPhases, statusFilter])

  const nextCrNumber = String(tracker.changeRequests.length + 1).padStart(2, '0')

  async function handleCopyCr() {
    if (!draftChange.trim()) return
    const today = new Date().toISOString().slice(0, 10)
    const formattedCrSnippet = `| \`CR-${nextCrNumber}\` | ${today} | ${draftChange.trim()} | ${draftPhase} | \`OPEN\` | Requested from /tracker |`
    await navigator.clipboard.writeText(formattedCrSnippet)
    setCopiedCr(true)
    setTimeout(() => setCopiedCr(false), 2000)
  }

  return (
    <div className="h-screen w-screen overflow-y-auto bg-gradient-to-b from-[#160f1d] via-[#1c1322] to-[#120d18] text-[#f7ebd9]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <header className="mb-8 flex flex-col gap-4 border-b border-amber-200/15 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-amber-400/90">
              <Flame className="h-4 w-4" />
              <span>Firewatch Lookout Portfolio · Live Implementation Tracker</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-amber-50 sm:text-3xl">
              Project Progress &amp; Change Hub
            </h1>
            <p className="mt-1 text-sm text-amber-100/70">
              Live-synced with <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">IMPLEMENTATION_TRACKER.md</code>{' '}
              · Last updated {tracker.lastUpdated}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowRaw((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200/20 bg-white/5 px-3 py-2 text-xs font-medium text-amber-100 transition hover:bg-white/10"
            >
              <FileText className="h-3.5 w-3.5" />
              {showRaw ? 'Hide Raw Markdown' : 'View Raw Markdown'}
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-[#1a1016] transition hover:bg-amber-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Open 3D Cabin
            </button>
          </div>
        </header>

        {/* Overview Banner */}
        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-amber-200/15 bg-white/[0.04] p-5 md:col-span-2">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-amber-200/70">
              <span>Current Focus</span>
              <span>{tracker.overallProgress}</span>
            </div>
            <p className="mt-2 text-base font-semibold text-amber-50">{tracker.currentPhase}</p>
            <p className="mt-1 text-sm text-amber-100/75">
              <span className="font-medium text-amber-300">Next Up:</span> {tracker.nextUp}
            </p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 transition-all duration-500"
                style={{ width: `${tracker.overallPercent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-amber-200/15 bg-white/[0.04] p-5">
            <span className="text-xs uppercase tracking-wider text-amber-200/70">
              Completion
            </span>
            <div className="my-2 text-4xl font-bold text-amber-400">{tracker.overallPercent}%</div>
            <span className="text-xs text-amber-100/65">
              {tracker.subPhases.filter((s) => s.status === 'DONE').length} of {tracker.subPhases.length} sub-phases done
            </span>
          </div>
        </section>

        {/* Phase Cards */}
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
            <ListChecks className="h-4 w-4" />
            Phase Overview
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tracker.phases.map((p) => (
              <div
                key={p.phase}
                className="rounded-xl border border-amber-200/12 bg-white/[0.03] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-amber-50">{p.phase}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="mt-2 text-xs text-amber-100/65">Sub-phases: {p.progress}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sub-Phases Checklist */}
        <section className="mb-8 rounded-xl border border-amber-200/15 bg-white/[0.03] p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-amber-50">Sub-Phase Breakdown</h2>
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'IN_PROGRESS', 'NEEDS_REVIEW', 'TODO', 'DONE', 'BLOCKED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    statusFilter === st
                      ? 'bg-amber-500 text-[#1a1016]'
                      : 'bg-white/5 text-amber-100/75 hover:bg-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-amber-200/15 text-xs uppercase tracking-wider text-amber-200/60">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 pr-3">Phase</th>
                  <th className="py-2.5 pr-3">Sub-Phase</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3">Files</th>
                  <th className="py-2.5">Done When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-200/10">
                {filteredSubPhases.map((item) => (
                  <tr key={`${item.id}-${item.title}`} className="align-top hover:bg-white/[0.02]">
                    <td className="py-3 pr-3 font-mono text-xs text-amber-300">{item.id}</td>
                    <td className="py-3 pr-3 text-xs text-amber-100/65">{item.phaseTitle}</td>
                    <td className="py-3 pr-3 font-medium text-amber-50">{item.title}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-amber-100/70">{item.files}</td>
                    <td className="py-3 text-xs text-amber-100/75">{item.doneWhen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Change Requests & Draft Helper */}
        <section className="mb-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-amber-200/15 bg-white/[0.03] p-5 lg:col-span-2">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-amber-50">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              Change Requests &amp; Ideas (`CR-xx`)
            </h2>
            <div className="space-y-3">
              {tracker.changeRequests.map((cr) => (
                <div
                  key={cr.id}
                  className="rounded-lg border border-amber-200/10 bg-black/20 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-amber-300">{cr.id}</span>
                      <span className="text-xs text-amber-100/60">{cr.date}</span>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-amber-100/80">
                        {cr.targetPhase}
                      </span>
                    </div>
                    <StatusBadge status={cr.status} />
                  </div>
                  <p className="mt-2 text-sm text-amber-50">{cr.change}</p>
                  {cr.notes && <p className="mt-1 text-xs text-amber-100/65">{cr.notes}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/15 bg-white/[0.03] p-5">
            <h3 className="text-sm font-semibold text-amber-50">Draft a New Change Request</h3>
            <p className="mt-1 text-xs text-amber-100/65">
              Format a <code className="text-amber-300">CR-{nextCrNumber}</code> entry to paste into chat or{' '}
              <code>IMPLEMENTATION_TRACKER.md</code>.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-amber-200/75">Target Phase</label>
                <select
                  value={draftPhase}
                  onChange={(e) => setDraftPhase(e.target.value)}
                  className="w-full rounded-lg border border-amber-200/20 bg-[#140e1a] px-3 py-2 text-xs text-amber-50"
                >
                  <option>Phase 1</option>
                  <option>Phase 2</option>
                  <option>Phase 3</option>
                  <option>Phase 4</option>
                  <option>Phase 5</option>
                  <option>Phase 6</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-amber-200/75">Change or New Idea</label>
                <textarea
                  rows={3}
                  value={draftChange}
                  onChange={(e) => setDraftChange(e.target.value)}
                  placeholder="e.g., Add rain droplets on the cabin window during Evening..."
                  className="w-full rounded-lg border border-amber-200/20 bg-[#140e1a] p-2.5 text-xs text-amber-50 placeholder:text-amber-100/35"
                />
              </div>

              <button
                type="button"
                onClick={handleCopyCr}
                disabled={!draftChange.trim()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-[#1a1016] transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedCr ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copiedCr ? 'Copied CR Markdown Row!' : `Copy CR-${nextCrNumber} Row`}
              </button>
            </div>
          </div>
        </section>

        {/* Locked Decisions & Benchmarks */}
        <section className="mb-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-amber-200/15 bg-white/[0.03] p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-amber-50">
              <GitBranch className="h-4 w-4 text-amber-400" />
              Locked Decisions (`DEC-xx`)
            </h2>
            <div className="space-y-3">
              {tracker.decisions.map((d) => (
                <div key={d.id} className="rounded-lg border border-amber-200/10 bg-black/20 p-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-amber-300">{d.id}</span>
                    <span className="text-sm font-semibold text-amber-50">{d.topic}</span>
                  </div>
                  <p className="mt-1 text-xs text-amber-100/85">{d.decision}</p>
                  <p className="mt-1 text-[11px] text-amber-100/55">{d.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/15 bg-white/[0.03] p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-amber-50">
              <Gauge className="h-4 w-4 text-amber-400" />
              Iris Xe Performance Log &amp; Handoff
            </h2>
            <div className="mb-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-amber-200/15 text-amber-200/60">
                    <th className="py-2 pr-2">Milestone</th>
                    <th className="py-2 pr-2">FPS</th>
                    <th className="py-2 pr-2">Draws</th>
                    <th className="py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-200/10">
                  {tracker.benchmarks.map((b) => (
                    <tr key={b.milestone}>
                      <td className="py-2 pr-2 font-medium text-amber-50">{b.milestone}</td>
                      <td className="py-2 pr-2 text-amber-200">{b.fps}</td>
                      <td className="py-2 pr-2 text-amber-100/70">{b.drawCalls}</td>
                      <td className="py-2 text-amber-100/70">{b.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-300/80">
              Latest Session Notes
            </h3>
            <ul className="space-y-1.5 text-xs text-amber-100/75">
              {tracker.handoffNotes.map((note, idx) => (
                <li key={idx} className="rounded bg-black/20 px-3 py-2">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {showRaw && (
          <section className="rounded-xl border border-amber-200/15 bg-black/40 p-5">
            <h2 className="mb-3 text-sm font-semibold text-amber-300">
              Raw IMPLEMENTATION_TRACKER.md
            </h2>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs text-amber-100/80">
              {trackerRaw}
            </pre>
          </section>
        )}
      </div>
    </div>
  )
}
