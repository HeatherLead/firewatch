export interface ProfileLink {
  id: string
  label: string
  handle: string
  url: string
}

export interface SkillGroup {
  category: string
  items: string[]
}

export type PinNodeKind = 'profile' | 'note' | 'skills' | 'link'

export interface PinboardNodeData {
  id: string
  kind: PinNodeKind
  title: string
  subtitle?: string
  body?: string
  tags?: string[]
  url?: string
  pinColor: string
  cardColor: string
  rotation: number
  /** Normalized initial hint position around center (-1..1) before d3-force settles */
  initialOffset: [number, number]
}

export interface PinboardEdgeData {
  source: string
  target: string
  color: string
}

export interface ProfileData {
  name: string
  initials: string
  title: string
  location: string
  availability: string
  tagline: string
  bio: string
  email: string
  links: ProfileLink[]
  skills: SkillGroup[]
  values: string[]
}

export const PROFILE: ProfileData = {
  name: 'Ayush Bangar',
  initials: 'AB',
  title: 'Full-Stack & Interactive Web Engineer',
  location: 'Two Forks Lookout · Sector 4',
  availability: 'Open to Software & Creative Engineering roles',
  tagline: 'Crafting tactile web interfaces, real-time 3D worlds, and resilient full-stack systems.',
  bio: 'Software engineer focused on expressive front-end architecture, WebGL/Three.js storytelling, and clean TypeScript backends. Equally comfortable tuning GLSL shaders for 60 FPS on integrated GPUs or designing low-latency APIs.',
  email: 'hello@example.com',
  links: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/ayushbangar',
      url: 'https://github.com',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'linkedin.com/in/ayushbangar',
      url: 'https://linkedin.com',
    },
    {
      id: 'resume',
      label: 'Resume / CV',
      handle: 'Field Dossier (PDF)',
      url: 'https://example.com/resume.pdf',
    },
  ],
  skills: [
    {
      category: 'Frontend & 3D',
      items: ['React 19', 'TypeScript', 'Three.js / R3F', 'GLSL Shaders', 'GSAP', 'Tailwind CSS'],
    },
    {
      category: 'Backend & Data',
      items: ['Node.js', 'PostgreSQL', 'REST & WebSockets', 'Vercel Serverless', 'Redis'],
    },
    {
      category: 'Systems & Tooling',
      items: ['Vite', 'Git', 'Performance Profiling', 'Accessible UI', 'D3'],
    },
  ],
  values: [
    '60 FPS performance budgets on everyday laptops',
    'Accessible fallbacks alongside rich spatial interfaces',
    'Minimal, maintainable code over unnecessary complexity',
  ],
}

export const PINBOARD_NODES: PinboardNodeData[] = [
  {
    id: 'profile',
    kind: 'profile',
    title: PROFILE.name,
    subtitle: PROFILE.title,
    body: PROFILE.bio,
    tags: [PROFILE.location, PROFILE.availability],
    pinColor: '#fde68a',
    cardColor: '#f6ecd9',
    rotation: -1.5,
    initialOffset: [0, 0],
  },
  {
    id: 'skills-fe',
    kind: 'skills',
    title: 'Frontend & WebGL',
    subtitle: 'Visual Craft',
    tags: PROFILE.skills[0].items,
    pinColor: '#f59e0b',
    cardColor: '#f8d57e',
    rotation: 2.5,
    initialOffset: [-0.65, -0.45],
  },
  {
    id: 'skills-be',
    kind: 'skills',
    title: 'Backend & Systems',
    subtitle: 'Architecture',
    tags: [...PROFILE.skills[1].items, ...PROFILE.skills[2].items.slice(0, 3)],
    pinColor: '#e04f33',
    cardColor: '#f6b17a',
    rotation: -2.2,
    initialOffset: [0.65, -0.42],
  },
  {
    id: 'values',
    kind: 'note',
    title: 'Field Notes',
    subtitle: 'Engineering Ethos',
    body: PROFILE.values.join(' · '),
    pinColor: '#e04f33',
    cardColor: '#f7ebd9',
    rotation: 1.8,
    initialOffset: [-0.6, 0.45],
  },
  {
    id: 'github',
    kind: 'link',
    title: 'GitHub',
    subtitle: PROFILE.links[0].handle,
    body: 'Open-source repos, shaders, and full-stack experiments.',
    url: PROFILE.links[0].url,
    pinColor: '#38bdf8',
    cardColor: '#e7efe8',
    rotation: -2.8,
    initialOffset: [0.62, 0.35],
  },
  {
    id: 'linkedin',
    kind: 'link',
    title: 'LinkedIn',
    subtitle: PROFILE.links[1].handle,
    body: 'Connect for collaborations, roles, and engineering chats.',
    url: PROFILE.links[1].url,
    pinColor: '#38bdf8',
    cardColor: '#e7edf2',
    rotation: 2.1,
    initialOffset: [0.2, 0.68],
  },
  {
    id: 'resume',
    kind: 'link',
    title: 'Resume / CV',
    subtitle: PROFILE.links[2].handle,
    body: 'Concise printable summary of roles, education, and shipped work.',
    url: PROFILE.links[2].url,
    pinColor: '#f59e0b',
    cardColor: '#fde68a',
    rotation: -1.2,
    initialOffset: [-0.22, 0.66],
  },
]

export const PINBOARD_EDGES: PinboardEdgeData[] = [
  { source: 'profile', target: 'skills-fe', color: '#e85d2a' },
  { source: 'profile', target: 'skills-be', color: '#e85d2a' },
  { source: 'profile', target: 'values', color: '#d97757' },
  { source: 'profile', target: 'github', color: '#f59e0b' },
  { source: 'profile', target: 'linkedin', color: '#f59e0b' },
  { source: 'profile', target: 'resume', color: '#e85d2a' },
  { source: 'skills-fe', target: 'github', color: '#c98821' },
  { source: 'skills-be', target: 'github', color: '#c98821' },
  { source: 'values', target: 'resume', color: '#d97757' },
  { source: 'linkedin', target: 'resume', color: '#f59e0b' },
]
