import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force'
import { ExternalLink, Grip, MapPin, Sparkles, X } from 'lucide-react'
import {
  PINBOARD_EDGES,
  PINBOARD_NODES,
  PROFILE,
  type PinboardNodeData,
} from '@/content/profile'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

interface GraphNode extends SimulationNodeDatum {
  id: string
  data: PinboardNodeData
  x: number
  y: number
}

interface GraphLink extends SimulationLinkDatum<GraphNode> {
  color: string
}

/** Board size in its own units, and how far the cards keep apart */
interface BoardLayout {
  width: number
  height: number
  padX: number
  padY: number
  linkDistance: number
  profileRadius: number
  cardRadius: number
}

const WIDE: BoardLayout = { width: 860, height: 500, padX: 95, padY: 72, linkDistance: 170, profileRadius: 98, cardRadius: 74 }
const PHONE: BoardLayout = { width: 400, height: 590, padX: 80, padY: 58, linkDistance: 130, profileRadius: 94, cardRadius: 78 }

function getEndpointId(endpoint: string | number | GraphNode): string {
  return typeof endpoint === 'object' ? endpoint.id : String(endpoint)
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function createInitialGraph({ width, height }: BoardLayout): { nodes: GraphNode[]; links: GraphLink[] } {
  const nodes: GraphNode[] = PINBOARD_NODES.map((data) => ({
    id: data.id,
    data,
    x: width / 2 + data.initialOffset[0] * (width * 0.34),
    y: height / 2 + data.initialOffset[1] * (height * 0.34),
    ...(data.id === 'profile' ? { fx: width / 2, fy: height / 2 - 14 } : {}),
  }))

  const links: GraphLink[] = PINBOARD_EDGES.map((edge) => ({
    source: edge.source,
    target: edge.target,
    color: edge.color,
  }))

  return { nodes, links }
}

function PinboardBoard({ isFocused }: { isFocused: boolean }) {
  const requestReturn = usePortfolioStore((s) => s.requestReturn)

  const boardRef = useRef<HTMLDivElement>(null)
  const simRef = useRef<Simulation<GraphNode, GraphLink> | null>(null)
  const dragStateRef = useRef<{
    node: GraphNode
    startX: number
    startY: number
    moved: boolean
  } | null>(null)

  const [layout] = useState(() => (window.innerWidth < 640 ? PHONE : WIDE))
  const { width, height, padX, padY } = layout
  const [{ nodes, links }] = useState(() => createInitialGraph(layout))
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string>('profile')
  const [, setTick] = useState(0)

  useEffect(() => {
    const simulation = forceSimulation<GraphNode>(nodes)
      .force(
        'link',
        forceLink<GraphNode, GraphLink>(links)
          .id((d) => d.id)
          .distance(layout.linkDistance)
          .strength(0.55),
      )
      .force('charge', forceManyBody().strength(-520))
      .force('center', forceCenter(layout.width / 2, layout.height / 2 - 10))
      .force('collide', forceCollide<GraphNode>((d) => (d.id === 'profile' ? layout.profileRadius : layout.cardRadius)))
      .alphaDecay(0.045)
      .on('tick', () => {
        for (const node of nodes) {
          node.x = clamp(node.x, layout.padX, layout.width - layout.padX)
          node.y = clamp(node.y, layout.padY, layout.height - layout.padY)
        }
        setTick((t) => (t + 1) % 100000)
      })

    simRef.current = simulation
    return () => {
      simulation.stop()
      simRef.current = null
    }
  }, [nodes, links, layout])

  const connectedMap = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const edge of PINBOARD_EDGES) {
      if (!map.has(edge.source)) map.set(edge.source, new Set())
      if (!map.has(edge.target)) map.set(edge.target, new Set())
      map.get(edge.source)!.add(edge.target)
      map.get(edge.target)!.add(edge.source)
    }
    return map
  }, [])

  const activeFocusId = hoveredId ?? selectedId
  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0]

  const toBoardCoords = (clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return { x: width / 2, y: height / 2 }
    return {
      x: clamp(((clientX - rect.left) / rect.width) * width, padX, width - padX),
      y: clamp(((clientY - rect.top) / rect.height) * height, padY, height - padY),
    }
  }

  const handleNodePointerDown = (node: GraphNode, e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStateRef.current = {
      node,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
    const pos = toBoardCoords(e.clientX, e.clientY)
    node.fx = pos.x
    node.fy = pos.y
    simRef.current?.alphaTarget(0.28).restart()
  }

  const handleNodePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag) return
    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY)
    if (dist > 5) drag.moved = true
    const pos = toBoardCoords(e.clientX, e.clientY)
    drag.node.fx = pos.x
    drag.node.fy = pos.y
  }

  const handleNodePointerUp = (node: GraphNode, e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragStateRef.current = null
    simRef.current?.alphaTarget(0)

    if (node.id !== 'profile') {
      node.fx = null
      node.fy = null
    }

    if (!drag.moved) {
      setSelectedId(node.id)
    }
  }

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-3 pt-14 transition-opacity duration-300 sm:p-6 sm:py-16 ${
        isFocused ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="pointer-events-auto relative flex max-h-full w-full max-w-5xl flex-col overflow-y-auto overscroll-contain rounded-2xl border-[6px] border-[#4e2c1d] bg-[#a87243] shadow-[0_26px_70px_rgba(8,5,8,0.75)]">
        {/* Corkboard top header strip */}
        <div className="flex items-center justify-between border-b border-[#6b3f23]/40 bg-[#3c2116] px-4 py-2 text-[#f7ebd9]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-semibold tracking-wide">
              Lookout Pinboard · Obsidian Connection Graph
            </span>
            <span className="hidden items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-200 sm:inline-flex">
              <Grip className="h-3 w-3" />
              Drag pushpins · Click to inspect
            </span>
          </div>
          <button
            type="button"
            onClick={requestReturn}
            aria-label="Close pinboard"
            className="cursor-pointer rounded-full p-1 text-amber-100/75 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cork surface + SVG strings + HTML pin cards */}
        <div
          ref={boardRef}
          className="relative w-full shrink-0 select-none overflow-hidden"
          style={{
            aspectRatio: `${width} / ${height}`,
            maxHeight: layout === WIDE ? '58vh' : undefined,
            backgroundImage:
              'radial-gradient(circle at 30% 25%, rgba(255,220,170,0.16), transparent 55%), radial-gradient(circle at 75% 70%, rgba(70,35,14,0.22), transparent 60%)',
          }}
        >
          {/* Yarn / string connections */}
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {links.map((link, idx) => {
              const source = typeof link.source === 'object' ? link.source : null
              const target = typeof link.target === 'object' ? link.target : null
              if (!source || !target) return null

              const sourceId = getEndpointId(link.source)
              const targetId = getEndpointId(link.target)
              const isHighlighted =
                activeFocusId === sourceId || activeFocusId === targetId
              const mx = (source.x + target.x) / 2
              const my = (source.y + target.y) / 2 + 12

              return (
                <path
                  key={`${sourceId}-${targetId}-${idx}`}
                  d={`M ${source.x} ${source.y} Q ${mx} ${my} ${target.x} ${target.y}`}
                  fill="none"
                  stroke={link.color}
                  strokeWidth={isHighlighted ? 3.2 : 2}
                  strokeOpacity={isHighlighted ? 0.92 : 0.36}
                  strokeLinecap="round"
                />
              )
            })}
          </svg>

          {/* Pushpin + sticky note / Polaroid nodes */}
          {nodes.map((node) => {
            const { data } = node
            const isSelected = selectedId === node.id
            const isHovered = hoveredId === node.id
            const isNeighbor = hoveredId ? connectedMap.get(hoveredId)?.has(node.id) : false
            const dimmed = Boolean(hoveredId && !isHovered && !isNeighbor)

            const leftPct = (node.x / width) * 100
            const topPct = (node.y / height) * 100

            return (
              <div
                key={node.id}
                onPointerDown={(e) => handleNodePointerDown(node, e)}
                onPointerMove={handleNodePointerMove}
                onPointerUp={(e) => handleNodePointerUp(node, e)}
                onPointerEnter={() => setHoveredId(node.id)}
                onPointerLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: `translate(-50%, -14px) rotate(${data.rotation}deg) scale(${
                    isHovered || isSelected ? 1.05 : 1
                  })`,
                  backgroundColor: data.cardColor,
                }}
                className={`absolute w-32 touch-none cursor-grab rounded-sm border border-[#7c5432]/35 px-2.5 pb-2.5 pt-4 text-[#281810] shadow-[0_8px_18px_rgba(24,12,6,0.36)] transition-[box-shadow,opacity] active:cursor-grabbing sm:w-40 ${
                  data.kind === 'profile' ? 'sm:w-48 ring-2 ring-[#6b3c22]/30' : ''
                } ${isSelected ? 'z-20 ring-2 ring-[#e85d2a]' : 'z-10'} ${
                  dimmed ? 'opacity-50' : 'opacity-100'
                }`}
              >
                <span
                  style={{ backgroundColor: data.pinColor }}
                  className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/30 shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                />

                {data.kind === 'profile' ? (
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#3a2016] font-serif text-sm font-bold text-amber-200 shadow-inner">
                      {PROFILE.initials}
                    </div>
                    <div className="font-serif text-xs font-bold leading-tight sm:text-sm">
                      {data.title}
                    </div>
                    <div className="mt-0.5 text-[10px] font-medium text-[#6f442c]">
                      {data.subtitle}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-serif text-[11px] font-bold leading-tight sm:text-xs">
                        {data.title}
                      </span>
                      {data.url && <ExternalLink className="h-3 w-3 shrink-0 text-[#8f302b]" />}
                    </div>
                    {data.subtitle && (
                      <div className="mt-0.5 truncate text-[10px] font-medium text-[#6e462d]">
                        {data.subtitle}
                      </div>
                    )}
                    {data.tags && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {data.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-black/8 px-1.5 py-0.5 text-[9px] font-semibold text-[#3f2518]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Selected Pin Inspector Footer */}
        {selectedNode && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#6b3f23]/40 bg-[#f5e7cb] px-4 py-3 text-[#2a1a12]">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#c24523]" />
                <span className="font-serif text-sm font-bold">{selectedNode.data.title}</span>
                {selectedNode.data.subtitle && (
                  <span className="text-xs font-medium text-[#6b432b]">
                    · {selectedNode.data.subtitle}
                  </span>
                )}
              </div>
              {selectedNode.data.body && (
                <p className="mt-1 text-xs leading-relaxed text-[#43291c]">
                  {selectedNode.data.body}
                </p>
              )}
              {selectedNode.data.tags && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedNode.data.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[#8f5e3c]/30 bg-[#e6d1a8] px-2 py-0.5 text-[11px] font-semibold text-[#3b2216]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {selectedNode.data.url && (
              <a
                href={selectedNode.data.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#d9532f] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#bd4322]"
              >
                Open {selectedNode.data.title}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Interactive Obsidian-style corkboard powered by d3-force:
 * pushpins act as graph nodes, yarn strings form edges, and sticky notes / Polaroid cards
 * can be dragged, hovered to highlight neighbors, or clicked to inspect/open links.
 */
export function PinboardOverlay() {
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)

  if (activeTarget !== 'pinboard' || (status !== 'focused' && status !== 'flying')) {
    return null
  }

  return <PinboardBoard isFocused={status === 'focused'} />
}
