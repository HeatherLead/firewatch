import { useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Compass, MapPin, Mountain, X } from 'lucide-react'
import { EXPERIENCE_STOPS } from '@/content/experience'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

function buildTrailPath(coords: Array<[number, number]>): string {
  if (coords.length === 0) return ''
  return coords
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ')
}

/**
 * Interactive Firewatch-inspired topographic trail map & field journal
 * displaying career milestones along a hiking route.
 */
export function MapOverlay() {
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const requestReturn = usePortfolioStore((s) => s.requestReturn)

  const [selectedIdx, setSelectedIdx] = useState(EXPERIENCE_STOPS.length - 1)

  if (activeTarget !== 'map' || (status !== 'focused' && status !== 'flying')) {
    return null
  }

  const activeStop = EXPERIENCE_STOPS[selectedIdx] ?? EXPERIENCE_STOPS[0]
  const allCoords = EXPERIENCE_STOPS.map((s) => s.mapCoords)
  const fullTrailPath = buildTrailPath(allCoords)
  const progressTrailPath = buildTrailPath(allCoords.slice(0, selectedIdx + 1))

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-3 pt-14 transition-opacity duration-300 sm:p-6 sm:py-16 ${
        status === 'focused' ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="pointer-events-auto relative grid max-h-full w-full max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border-[6px] border-[#4e2c1d] bg-[#e9d7b5] text-[#2b1a12] shadow-[0_26px_70px_rgba(8,5,8,0.75)] lg:grid-cols-[1.35fr_1fr]">
        {/* Close button */}
        <button
          type="button"
          onClick={requestReturn}
          aria-label="Close experience map"
          className="absolute right-3 top-3 z-10 cursor-pointer rounded-full bg-[#3a2016]/12 p-1.5 text-[#3a2016] transition hover:bg-[#3a2016]/25"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Topographic Trail Map */}
        <div className="relative border-b border-[#b99b6b]/55 bg-[#e6d2ae] p-3 sm:p-4 lg:border-b-0 lg:border-r">
          <div className="mb-2 flex items-center justify-between pr-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6e3a21]">
              <Compass className="h-4 w-4 text-[#c94a29]" />
              <span>Shoshone Career Trail · Sector Map</span>
            </div>
            <span className="hidden rounded bg-[#d5be95] px-2 py-0.5 text-[10px] font-semibold text-[#4e2d1b] sm:inline">
              Click waypoints to inspect
            </span>
          </div>

          <div className="relative overflow-hidden rounded-xl border-2 border-[#a98b5b]/60 bg-[#eddcb9]">
            <svg viewBox="0 0 560 400" className="block h-auto w-full select-none">
              {/* Faint Ranger Grid */}
              <g stroke="#b69b6c" strokeOpacity="0.28" strokeWidth="1">
                {[112, 224, 336, 448].map((x) => (
                  <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={400} />
                ))}
                {[80, 160, 240, 320].map((y) => (
                  <line key={`gy-${y}`} x1={0} y1={y} x2={560} y2={y} />
                ))}
              </g>

              {/* Topographic Elevation Contours */}
              <g fill="none" stroke="#8fa17a" strokeOpacity="0.55" strokeWidth="1.5">
                <path d="M 30 350 Q 130 280 220 330 T 410 290 T 540 340" />
                <path d="M 18 290 Q 140 210 250 265 T 450 210 T 550 255" />
                <path d="M 60 225 Q 170 140 280 190 T 485 135 T 550 185" />
                <ellipse cx="458" cy="96" rx="95" ry="62" />
                <ellipse cx="458" cy="94" rx="64" ry="40" />
                <ellipse cx="458" cy="92" rx="34" ry="20" />
                <ellipse cx="195" cy="245" rx="78" ry="48" />
                <ellipse cx="195" cy="245" rx="44" ry="26" />
              </g>

              {/* Creek / Valley Feature */}
              <path
                d="M 40 120 Q 130 160 175 130 T 320 110 T 430 40"
                fill="none"
                stroke="#6b8e88"
                strokeOpacity="0.45"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Full Dashed Trail */}
              <path
                d={fullTrailPath}
                fill="none"
                stroke="#7a4c2d"
                strokeOpacity="0.45"
                strokeWidth="3.5"
                strokeDasharray="8 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Completed / Selected Route Highlight */}
              <path
                d={progressTrailPath}
                fill="none"
                stroke="#d9532f"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Compass Rose */}
              <g transform="translate(56, 56)" opacity="0.7">
                <circle cx="0" cy="0" r="22" fill="#f3e5c8" stroke="#7a4c2d" strokeWidth="1.2" />
                <path d="M 0 -17 L 4 0 L 0 17 L -4 0 Z" fill="#b93822" />
                <path d="M -17 0 L 0 -4 L 17 0 L 0 4 Z" fill="#6e442c" />
                <text
                  x="0"
                  y="-25"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#4e2c1d"
                >
                  N
                </text>
              </g>

              {/* Career Waypoint Pins */}
              {EXPERIENCE_STOPS.map((stop, idx) => {
                const [cx, cy] = stop.mapCoords
                const isSelected = idx === selectedIdx
                const isReached = idx <= selectedIdx

                return (
                  <g
                    key={stop.id}
                    transform={`translate(${cx}, ${cy})`}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="22"
                        fill="#e85d2a"
                        fillOpacity="0.2"
                        stroke="#e85d2a"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx="0"
                      cy="0"
                      r={isSelected ? 11 : 9}
                      fill={isReached ? stop.pinColor : '#9b8363'}
                      stroke="#fff7e6"
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {idx + 1}
                    </text>

                    {/* Station Name Label */}
                    <g transform="translate(0, -18)">
                      <rect
                        x="-62"
                        y="-16"
                        width="124"
                        height="18"
                        rx="4"
                        fill={isSelected ? '#2e1a13' : '#f7ebd3'}
                        fillOpacity={isSelected ? 0.94 : 0.88}
                        stroke={isSelected ? '#f59e0b' : '#8f6c45'}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="-4"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill={isSelected ? '#fde68a' : '#2f1c12'}
                      >
                        {stop.stationName}
                      </text>
                    </g>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* Right: Field Journal Card for Active Waypoint */}
        <div className="flex flex-col justify-between bg-[#f4e5c8] p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9c3a1f]">
              <Mountain className="h-3.5 w-3.5" />
              <span>{activeStop.sector}</span>
              <span className="rounded bg-[#e2cda5] px-1.5 py-0.5 text-[10px] text-[#5c3620]">
                Elev. {activeStop.elevation}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-[#23130d]">
              {activeStop.role}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#6a3f28]">
              <span>{activeStop.organization}</span>
              <span className="inline-flex items-center gap-1 text-[#7d5238]">
                <Calendar className="h-3 w-3" />
                {activeStop.period}
              </span>
              <span className="inline-flex items-center gap-1 text-[#7d5238]">
                <MapPin className="h-3 w-3" />
                {activeStop.location}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#382319]">{activeStop.summary}</p>

            <h3 className="mt-4 text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
              Trail Highlights
            </h3>
            <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#382319]">
              {activeStop.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d9532f]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-4 text-xs font-bold uppercase tracking-wider text-[#7a3f28]">
              Gear & Stack
            </h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {activeStop.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-[#8f5e3c]/35 bg-[#e6d0a8] px-2.5 py-0.5 text-xs font-semibold text-[#3c2318]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#b99c74]/45 pt-4">
            <button
              type="button"
              onClick={() =>
                setSelectedIdx((i) => (i - 1 + EXPERIENCE_STOPS.length) % EXPERIENCE_STOPS.length)
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#8f5e3c]/35 bg-white/45 px-3 py-1.5 text-xs font-semibold text-[#3a251c] transition hover:bg-white/75"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev Stop
            </button>
            <span className="text-[11px] font-semibold text-[#785337]">
              Stop {selectedIdx + 1} / {EXPERIENCE_STOPS.length}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIdx((i) => (i + 1) % EXPERIENCE_STOPS.length)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#8f5e3c]/35 bg-white/45 px-3 py-1.5 text-xs font-semibold text-[#3a251c] transition hover:bg-white/75"
            >
              Next Stop
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
