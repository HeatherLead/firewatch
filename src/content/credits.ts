export interface CreditEntry {
  name: string
  category: 'Inspiration' | '3D & Rendering' | 'UI & Motion' | 'Backend' | '3D Assets'
  author: string
  license: string
  url: string
  notes: string
}

export const CREDITS: CreditEntry[] = [
  {
    name: 'Firewatch (Art Direction Inspiration)',
    category: 'Inspiration',
    author: 'Campo Santo',
    license: 'Original Tribute (Zero Game Assets Used)',
    url: 'https://www.firewatchgame.com',
    notes: 'All cabin geometry, shaders, landscapes, and SVG motifs are built from scratch.',
  },
  {
    name: 'Three.js & React Three Fiber',
    category: '3D & Rendering',
    author: 'Mr.doob & Poimandres',
    license: 'MIT',
    url: 'https://r3f.docs.pmnd.rs',
    notes: 'WebGL rendering, Drei helpers, and instanced/shader pipelines.',
  },
  {
    name: 'GSAP & d3-force',
    category: 'UI & Motion',
    author: 'GreenSock & Mike Bostock',
    license: 'Standard GSAP / ISC',
    url: 'https://d3js.org/d3-force',
    notes: 'Smooth camera flights, book animations, and force-directed pinboard graph.',
  },
  {
    name: 'Lucide Icons & Tailwind CSS',
    category: 'UI & Motion',
    author: 'Lucide Contributors & Tailwind Labs',
    license: 'ISC / MIT',
    url: 'https://lucide.dev',
    notes: 'Crisp field-journal iconography and responsive overlay styling.',
  },
  {
    name: 'Resend Serverless Email',
    category: 'Backend',
    author: 'Resend',
    license: 'Commercial API / MIT SDK',
    url: 'https://resend.com',
    notes: 'Powers the lookout dispatch contact form via /api/contact.',
  },
  {
    name: 'Kenney Furniture Kit (Chair, Couch, Pillows, Table, Lamp, Plants, Radio)',
    category: '3D Assets',
    author: 'Kenney',
    license: 'CC0 1.0 Universal',
    url: 'https://opengameart.org/content/furniture-kit',
    notes: 'Converted to binary GLB and recolored in-scene to the unified Firewatch cedar & sage palette.',
  },
  {
    name: 'Quaternius CC0 Architecture, Cot & Hand Models',
    category: '3D Assets',
    author: 'Quaternius (@quaternius)',
    license: 'CC0 1.0 Universal',
    url: 'https://poly.pizza/m/l1zv4LaA4I',
    notes: 'Lookout cot, framed windows, wood cabin door, parchment paper, and low-poly sculpted hand via OpenGameArt & Poly Pizza.',
  },
  {
    name: 'CC0 Contact Desk Stationery (Ink Pen & Envelope)',
    category: '3D Assets',
    author: 'scaranto & reyshapes',
    license: 'CC0 1.0 Universal',
    url: 'https://poly.pizza/m/mvIEvKJnmZ',
    notes: 'Sculpted inkwell, feather quill pen (scaranto), and folded envelope (reyshapes) via Poly Pizza.',
  },
  {
    name: 'Kenney Nature Kit (Pines, Valley Rocks, Firewood Stack)',
    category: '3D Assets',
    author: 'Kenney',
    license: 'CC0 1.0 Universal',
    url: 'https://opengameart.org/content/nature-kit',
    notes: 'GLB hero pine trees, boulders, and exterior firewood stack recolored to Firewatch forest hues.',
  },
  {
    name: 'Procedural Cabin Geometry & Canvas Textures',
    category: '3D Assets',
    author: 'Ayush Bangar',
    license: 'Original Code & Procedural Canvas Textures',
    url: 'https://github.com',
    notes: 'Zero-fetch procedural cedar planks, woven rug, cork, topo map, book spines, and pine silhouettes.',
  },
]
