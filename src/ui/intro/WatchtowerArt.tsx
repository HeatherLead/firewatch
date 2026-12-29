import type { CSSProperties, ReactNode } from 'react'
import { pines, range } from '@/ui/intro/silhouettes'

const FAR = range(11, [[-120, 520], [120, 400], [330, 470], [560, 330], [760, 450], [1010, 360], [1230, 300], [1420, 420], [1720, 340]], 26)
const MID = range(29, [[-120, 560], [160, 500], [420, 590], [700, 540], [980, 600], [1260, 480], [1500, 560], [1720, 500]], 22)
const FOREST = pines({ seed: 7, spacing: 26, height: [46, 104], ground: (x) => 690 + Math.sin(x / 210) * 22 })
const HILL = pines({ seed: 41, spacing: 44, height: [60, 128], ground: (x) => 800 - 62 * Math.exp(-(((x - 800) / 250) ** 2)) + Math.abs(x - 800) * 0.03 })
// Taller toward the edges, leaving the tower clear
const NEAR = pines({ seed: 97, spacing: 84, height: [150, 260], ground: (x) => 985 - Math.min(Math.abs(x - 800) / 800, 1.1) ** 2 * 150 })

const WOOD = '#3a1a26'
const WOOD_LIT = '#6b2c2d'
const GLOW = '#ffd98a'

/** The lookout. Its lit window sits exactly at the middle of the canvas, where the flight aims. */
function Tower() {
  const legs = [[-88, -122], [-34, -44], [34, 44], [88, 122]]
  return (
    <g transform="translate(800 450)" fill={WOOD}>
      <g stroke={WOOD} fill="none" strokeWidth="7">
        {legs.map(([top, bottom]) => (
          <path key={top} d={`M${top} 48L${bottom} 330`} />
        ))}
        <g strokeWidth="4">
          <path d="M-93 80L103 172M93 80L-103 172M-104 176L115 268M104 176L-115 268M-103 172H103M-115 268H115" />
        </g>
      </g>
      {/* Catwalk and railing */}
      <rect x="-124" y="42" width="248" height="11" />
      <path d="M-122 16H122M-122 28H122" stroke={WOOD} strokeWidth="3.5" />
      <path d="M-120 14V44M-90 14V44M90 14V44M120 14V44" stroke={WOOD} strokeWidth="4" />
      {/* Cabin */}
      <rect x="-84" y="-34" width="168" height="78" fill={WOOD_LIT} />
      <path d="M-84 -20H84M-84 24H84M-84 34H84" stroke={WOOD} strokeWidth="2" opacity="0.55" />
      <rect x="-76" y="-19" width="38" height="38" fill="#f2a05a" />
      <rect x="38" y="-19" width="38" height="38" fill="#f2a05a" />
      <rect x="-32" y="-21" width="64" height="42" fill={GLOW} />
      <path d="M-32 0H32M0 -21V21M-57 -19V19M57 -19V19M-76 0H-38M38 0H76" stroke={WOOD} strokeWidth="2.5" />
      <path d="M-32 -21H32V21H-32Z" fill="none" stroke={WOOD} strokeWidth="4" />
      {/* Roof and stovepipe */}
      <rect x="46" y="-96" width="9" height="46" />
      <path d="M-112 -33L-62 -74H62L112 -33Z" />
      <path d="M-112 -33L-62 -74H-8L-30 -33Z" fill="#54222a" />
    </g>
  )
}

interface LayerProps {
  /** How far it grows during the flight; nearer layers grow more */
  zoom: number
  /** Pixels it follows the pointer */
  drift: number
  fade?: boolean
  children: ReactNode
}

function Layer({ zoom, drift, fade = false, children }: LayerProps) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`intro-layer ${fade ? 'intro-layer-fade' : ''}`}
      style={{ '--zoom': zoom, '--drift': `${drift}px` } as CSSProperties}
    >
      {children}
    </svg>
  )
}

/** Original layered artwork of a fire lookout at sunset, drawn in code so it shows at once. */
export function WatchtowerArt() {
  return (
    <>
      <Layer zoom={1.12} drift={2}>
        <defs>
          <linearGradient id="intro-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8f3a4d" />
            <stop offset="0.3" stopColor="#d8583f" />
            <stop offset="0.52" stopColor="#f58f45" />
            <stop offset="0.72" stopColor="#ffc56b" />
          </linearGradient>
          <radialGradient id="intro-sun">
            <stop offset="0" stopColor="#fff0c0" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffd07a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-200" y="-200" width="2000" height="1300" fill="url(#intro-sky)" />
        <circle cx="1010" cy="392" r="260" fill="url(#intro-sun)" />
        <circle cx="1010" cy="392" r="58" fill="#fff3cf" />
        <g fill="#ffd9a0" opacity="0.5">
          <path d="M120 250Q360 226 620 246Q380 256 120 250Z" />
          <path d="M980 176Q1240 150 1500 182Q1230 188 980 176Z" />
          <path d="M420 132Q600 116 760 134Q590 142 420 132Z" />
        </g>
      </Layer>
      <Layer zoom={1.35} drift={5}>
        <path d={FAR} fill="#d9694a" />
      </Layer>
      <Layer zoom={1.7} drift={9}>
        <path d={MID} fill="#b04a48" />
        <path d={FOREST} fill="#86374a" />
      </Layer>
      <Layer zoom={24} drift={15}>
        <g className="intro-smoke" fill="#ffd9a8">
          <circle cx="851" cy="340" r="9" />
          <circle cx="851" cy="340" r="12" />
          <circle cx="851" cy="340" r="10" />
        </g>
        <path d={HILL} fill="#4d2138" />
        <Tower />
      </Layer>
      <Layer zoom={5} drift={28} fade>
        <path d={NEAR} fill="#26122a" />
      </Layer>
    </>
  )
}
