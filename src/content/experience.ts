export interface ExperienceStop {
  id: string
  stationName: string
  sector: string
  elevation: string
  role: string
  organization: string
  period: string
  location: string
  /** Waypoint coordinate in SVG topographic map space (viewBox 0 0 560 400) */
  mapCoords: [number, number]
  pinColor: string
  summary: string
  highlights: string[]
  techStack: string[]
}

export const EXPERIENCE_STOPS: ExperienceStop[] = [
  {
    id: 'basecamp-edu',
    stationName: 'Timberline Trailhead',
    sector: 'Sector 1 · Foundations',
    elevation: '4,200 ft',
    role: 'B.Tech in Computer Science & Engineering',
    organization: 'National Institute of Technology',
    period: '2019 — 2023',
    location: 'Basecamp Campus',
    mapCoords: [86, 318],
    pinColor: '#c98821',
    summary:
      'Built strong fundamentals in algorithms, computer graphics, operating systems, and distributed architectures while leading student web projects.',
    highlights: [
      'Shipped campus event & interactive map portals used by 4,000+ students',
      'Explored real-time WebGL rendering and procedural terrain generation',
    ],
    techStack: ['C++', 'TypeScript', 'WebGL', 'Algorithms', 'Linux'],
  },
  {
    id: 'ridge-intern',
    stationName: 'Cache Creek Camp',
    sector: 'Sector 2 · Product Craft',
    elevation: '5,850 ft',
    role: 'Frontend Engineering Intern',
    organization: 'Northstar Studio',
    period: 'Summer 2022',
    location: 'Remote',
    mapCoords: [198, 246],
    pinColor: '#d9532f',
    summary:
      'Redesigned data-heavy analytics workflows into responsive, accessible React views and streamlined component design tokens.',
    highlights: [
      'Cut initial bundle size by 32% through route-level code splitting',
      'Built keyboard-navigable chart inspectors and CSV export pipelines',
    ],
    techStack: ['React', 'TypeScript', 'D3', 'Tailwind CSS', 'Vite'],
  },
  {
    id: 'signal-point',
    stationName: 'Jonesy Peak',
    sector: 'Sector 3 · Full-Stack Scale',
    elevation: '7,410 ft',
    role: 'Software Engineer',
    organization: 'SignalRidge Systems',
    period: '2023 — 2025',
    location: 'Hybrid',
    mapCoords: [338, 174],
    pinColor: '#2b5954',
    summary:
      'Owned end-to-end telemetry dashboards, streaming WebSocket APIs, and spatial visualization tools for high-throughput field monitoring.',
    highlights: [
      'Architected real-time ingestion pipelines handling 10k+ events/minute',
      'Reduced p95 API latency from 420ms to 75ms with PostgreSQL indexing & caching',
    ],
    techStack: ['React', 'Node.js', 'PostgreSQL', 'WebSockets', 'Docker'],
  },
  {
    id: 'two-forks-lookout',
    stationName: 'Two Forks Lookout',
    sector: 'Sector 4 · Present Summit',
    elevation: '8,920 ft',
    role: 'Creative & Full-Stack Engineer',
    organization: 'Independent / Open to Teams',
    period: '2025 — Present',
    location: 'Shoshone Sector',
    mapCoords: [458, 92],
    pinColor: '#e85d2a',
    summary:
      'Designing expressive interactive 3D web experiences, shader-driven storytelling, and high-craft developer tools.',
    highlights: [
      'Built this Firewatch-inspired 3D cabin portfolio running at 60 FPS on Iris Xe',
      'Combining interactive spatial UX with accessible 2D interfaces and clean APIs',
    ],
    techStack: ['React 19', 'Three.js', 'R3F 9', 'GLSL', 'GSAP', 'Vercel'],
  },
]
