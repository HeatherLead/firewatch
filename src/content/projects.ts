export interface ProjectItem {
  id: string
  title: string
  spineTitle: string
  tagline: string
  coverColor: string
  accentColor: string
  description: string
  problemSolved: string
  implementation: string
  techStack: string[]
  githubUrl?: string
  liveUrl?: string
  highlights: string[]
}

/**
 * Add as many projects here as you want — ProjectBooks dynamically renders
 * a stacked hardcover volume with a printed spine for every entry.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: 'lookout-cabin',
    title: 'Firewatch Lookout 3D Portfolio',
    spineTitle: 'LOOKOUT CABIN 3D',
    tagline: 'Interactive 3D web experience with a 240s day/night world',
    coverColor: '#8f302b',
    accentColor: '#f59e0b',
    description:
      'An atmospheric first-person lookout cabin built with React Three Fiber, custom GLSL sky/mountain shaders, and tactile desk interactions.',
    problemSolved:
      'Turns a standard static resume site into a memorable, interactive spatial story while maintaining 60 FPS on integrated laptop GPUs.',
    implementation:
      'Single centralized day/night clock driving sky, fog, lighting, and landscape shaders with zero per-frame React re-renders, paired with GSAP focus transitions.',
    techStack: ['React 19', 'Three.js', 'R3F 9', 'GLSL', 'GSAP', 'TypeScript'],
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    highlights: [
      '240s continuous Morning / Afternoon / Evening / Night cycle',
      'Instanced & cutout silhouette optimizations keeping <10k triangles',
      'Accessible 2D Quick View fallback alongside full 3D navigation',
    ],
  },
  {
    id: 'ridge-telemetry',
    title: 'RidgeWatch Sensor Grid',
    spineTitle: 'RIDGEWATCH GRID',
    tagline: 'Real-time wildfire smoke & weather telemetry dashboard',
    coverColor: '#2b5954',
    accentColor: '#34d399',
    description:
      'A streaming geospatial monitoring console aggregating low-power LoRaWAN forest sensor nodes for early wildfire detection.',
    problemSolved:
      'Rangers needed sub-second visibility into humidity drops, wind shifts, and thermal spikes across disconnected mountain sectors.',
    implementation:
      'Event-driven WebSocket ingestion pipeline, spatial clustering on WebGL map tiles, and offline-tolerant alert queues.',
    techStack: ['TypeScript', 'Next.js', 'WebSockets', 'PostgreSQL', 'Mapbox'],
    githubUrl: 'https://github.com',
    highlights: [
      'Processed 12,000+ sensor readings/min with <80ms alert latency',
      'Automated wind-vector smoke plume cone estimation',
    ],
  },
  {
    id: 'trail-mapper',
    title: 'Shoshone Trail Cartographer',
    spineTitle: 'TRAIL CARTOGRAPHER',
    tagline: 'Offline-first topographic route planner & elevation profiler',
    coverColor: '#c98821',
    accentColor: '#fde68a',
    description:
      'Browser-based backcountry trail builder computing elevation gain, switchback grades, and solar exposure along custom routes.',
    problemSolved:
      'Existing hiking planners required constant cellular data and lacked terrain-shade previews for late-evening descents.',
    implementation:
      'IndexedDB DEM tile caching, Web Worker A* path snapping, and SVG elevation profile scrubbing.',
    techStack: ['React', 'Web Workers', 'IndexedDB', 'D3', 'Tailwind CSS'],
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    highlights: [
      '100% offline route calculation with cached contour tiles',
      'Interactive D3 elevation & slope grade breakdown',
    ],
  },
  {
    id: 'dispatch-audio',
    title: 'Two Forks Radio Synth',
    spineTitle: 'TWO FORKS RADIO',
    tagline: 'Procedural Web Audio walkie-talkie & ambient soundscape engine',
    coverColor: '#d9532f',
    accentColor: '#fed7aa',
    description:
      'Zero-sample Web Audio synthesizer generating squelch clicks, bandpass radio static, forest wind, and dynamic day/night crickets.',
    problemSolved:
      'Eliminates megabytes of looping MP3 audio downloads while adapting seamlessly to continuous environmental transitions.',
    implementation:
      'Modular AudioWorklet noise generators, resonant biquad filters, and smooth GainNode crossfades synced to time-of-day state.',
    techStack: ['Web Audio API', 'TypeScript', 'AudioWorklet', 'Zustand'],
    githubUrl: 'https://github.com',
    highlights: [
      'Under 12 KB code footprint with zero audio file fetches',
      'Smooth real-time crossfade between day breeze and night crickets',
    ],
  },
]
