export type TrackerStatus =
  | 'DONE'
  | 'IN_PROGRESS'
  | 'NEEDS_REVIEW'
  | 'CHANGED'
  | 'BLOCKED'
  | 'TODO'
  | 'APPROVED'
  | 'OPEN'
  | string

export interface PhaseSummary {
  phase: string
  progress: string
  status: TrackerStatus
}

export interface SubPhaseItem {
  phaseTitle: string
  id: string
  title: string
  status: TrackerStatus
  files: string
  doneWhen: string
}

export interface ChangeRequestItem {
  id: string
  date: string
  change: string
  targetPhase: string
  status: TrackerStatus
  notes: string
}

export interface DecisionItem {
  id: string
  topic: string
  decision: string
  rationale: string
}

export interface BenchmarkItem {
  milestone: string
  date: string
  fps: string
  drawCalls: string
  triangles: string
  payload: string
  notes: string
}

export interface ParsedTracker {
  lastUpdated: string
  currentPhase: string
  nextUp: string
  overallProgress: string
  overallPercent: number
  phases: PhaseSummary[]
  changeRequests: ChangeRequestItem[]
  decisions: DecisionItem[]
  subPhases: SubPhaseItem[]
  benchmarks: BenchmarkItem[]
  handoffNotes: string[]
}

function stripMarkdown(value: string): string {
  return value.replace(/\*\*/g, '').replace(/`/g, '').trim()
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => stripMarkdown(cell))
}

function isSeparatorRow(line: string): boolean {
  return /^\|[\s:-]+(\|[\s:-]+)*\|?$/.test(line.trim())
}

function extractSection(markdown: string, headingPrefix: string): string {
  const lines = markdown.split(/\r?\n/)
  const startIdx = lines.findIndex((line) => line.startsWith(headingPrefix))
  if (startIdx === -1) return ''

  const collected: string[] = []
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i])) break
    collected.push(lines[i])
  }
  return collected.join('\n')
}

function parseTables(sectionText: string): Array<{ heading: string; rows: string[][] }> {
  const lines = sectionText.split(/\r?\n/)
  const tables: Array<{ heading: string; rows: string[][] }> = []
  let currentHeading = ''
  let currentRows: string[][] = []
  let inTable = false

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('### ')) {
      if (inTable && currentRows.length > 0) {
        tables.push({ heading: currentHeading, rows: currentRows })
        currentRows = []
        inTable = false
      }
      currentHeading = stripMarkdown(trimmed.replace(/^###\s+/, ''))
      continue
    }

    if (trimmed.startsWith('|')) {
      if (isSeparatorRow(trimmed)) continue
      inTable = true
      currentRows.push(parseTableRow(trimmed))
    } else if (inTable) {
      tables.push({ heading: currentHeading, rows: currentRows })
      currentRows = []
      inTable = false
    }
  }

  if (inTable && currentRows.length > 0) {
    tables.push({ heading: currentHeading, rows: currentRows })
  }

  return tables
}

export function parseTrackerMarkdown(markdown: string): ParsedTracker {
  const lastUpdatedMatch = markdown.match(/\*\*Last Updated:\*\*\s*(.+)/)
  const currentPhaseMatch = markdown.match(/\*\*Current Phase:\*\*\s*(.+)/)
  const nextUpMatch = markdown.match(/\*\*Next Up:\*\*\s*(.+)/)
  const progressMatch = markdown.match(/\*\*Overall Progress:\*\*\s*([^\n(]+)\((\d+)%\)/)

  const sectionA = extractSection(markdown, '## A.')
  const phaseTables = parseTables(sectionA)
  const phases: PhaseSummary[] =
    phaseTables[0]?.rows.slice(1).map((r) => ({
      phase: r[0] ?? '',
      progress: r[1] ?? '',
      status: r[2] ?? 'TODO',
    })) ?? []

  const sectionC = extractSection(markdown, '## C.')
  const crTables = parseTables(sectionC)
  const changeRequests: ChangeRequestItem[] =
    crTables[0]?.rows.slice(1).map((r) => ({
      id: r[0] ?? '',
      date: r[1] ?? '',
      change: r[2] ?? '',
      targetPhase: r[3] ?? '',
      status: r[4] ?? '',
      notes: r[5] ?? '',
    })) ?? []

  const sectionD = extractSection(markdown, '## D.')
  const decTables = parseTables(sectionD)
  const decisions: DecisionItem[] =
    decTables[0]?.rows.slice(1).map((r) => ({
      id: r[0] ?? '',
      topic: r[1] ?? '',
      decision: r[2] ?? '',
      rationale: r[3] ?? '',
    })) ?? []

  const sectionE = extractSection(markdown, '## E.')
  const subPhaseTables = parseTables(sectionE)
  const subPhases: SubPhaseItem[] = subPhaseTables.flatMap((table) =>
    table.rows.slice(1).map((r) => ({
      phaseTitle: table.heading,
      id: r[0] ?? '',
      title: r[1] ?? '',
      status: r[2] ?? 'TODO',
      files: r[3] ?? '',
      doneWhen: r[4] ?? '',
    })),
  )

  const sectionG = extractSection(markdown, '## G.')
  const benchTables = parseTables(sectionG)
  const benchmarks: BenchmarkItem[] =
    benchTables[0]?.rows.slice(1).map((r) => ({
      milestone: r[0] ?? '',
      date: r[1] ?? '',
      fps: r[2] ?? '',
      drawCalls: r[3] ?? '',
      triangles: r[4] ?? '',
      payload: r[5] ?? '',
      notes: r[6] ?? '',
    })) ?? []

  const sectionH = extractSection(markdown, '## H.')
  const handoffNotes = sectionH
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '))
    .map((l) => stripMarkdown(l.slice(2)))

  return {
    lastUpdated: stripMarkdown(lastUpdatedMatch?.[1] ?? '—'),
    currentPhase: stripMarkdown(currentPhaseMatch?.[1] ?? '—'),
    nextUp: stripMarkdown(nextUpMatch?.[1] ?? '—'),
    overallProgress: stripMarkdown(progressMatch?.[1] ?? '—'),
    overallPercent: Number(progressMatch?.[2] ?? 0),
    phases,
    changeRequests,
    decisions,
    subPhases,
    benchmarks,
    handoffNotes,
  }
}
