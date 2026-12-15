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
    name: 'Kenney Furniture Kit (Chair, Couch, Table, Lamp, Plants, Books, Radio, Door)',
    category: '3D Assets',
    author: 'Kenney',
    license: 'CC0 1.0 Universal',
    url: 'https://opengameart.org/content/furniture-kit',
    notes: 'Converted to binary GLB and recolored in-scene to the unified Firewatch cedar & sage palette.',
  },
  {
    name: 'Quaternius & CreativeTrio CC0 Cabin, Rug & Desk Models',
    category: '3D Assets',
    author: 'Quaternius & CreativeTrio',
    license: 'CC0 1.0 Universal',
    url: 'https://poly.pizza/m/7H5qKjuxVY',
    notes: 'Lookout cot, framed windows, cabin rug, parchment paper (Quaternius), pencil cup & desk alarm clock (CreativeTrio).',
  },
  {
    name: 'Poly Pizza Stationery, Pushpins, Cushions, Photo Frame, Cup & Hand',
    category: '3D Assets',
    author: 'scaranto, reyshapes, Kevin Lim, Poly by Google, Jarlan Perez, Aaron Clifford & Nouri Mohamed',
    license: 'CC0 1.0 / CC-BY 3.0',
    url: 'https://poly.pizza/m/eMSuJKMz6vx',
    notes: 'Ink pen (CC0), Posted Letter envelope (Jarlan Perez, CC-BY 3.0), Thumbtack (Kevin Lim, CC-BY 3.0), Cushion (Poly by Google, CC-BY 3.0), Blank Picture Frame (Jarlan Perez, CC-BY 3.0), Cup of Coffee (Aaron Clifford, CC-BY 3.0), Human hand (Nouri Mohamed, CC-BY 3.0).',
  },
  {
    name: 'Kenney Nature Kit (Tall Pines, Cliff Crest, Stumps, Logs & Boulders)',
    category: '3D Assets',
    author: 'Kenney',
    license: 'CC0 1.0 Universal',
    url: 'https://opengameart.org/content/nature-kit',
    notes: 'GLB instanced & hero conifers (tree_pineTallA_detailed, tree_pineTallB_detailed, tree_pineDefaultA), waterfall cliff crest & rock boulders, wildfire stumps & campfire logs, and balcony firewood recolored to Firewatch atmospheric spruce hues.',
  },
  {
    name: 'Quaternius Stylized Nature (Pine, Rock Cluster & Dead Tree)',
    category: '3D Assets',
    author: 'Quaternius',
    license: 'CC0 1.0 Universal',
    url: 'https://quaternius.com/packs/stylizednaturemegakit.html',
    notes: 'Quaternius CC0 stylized nature GLBs via Poly Pizza (q_pine, q_rock_cluster, q_dead_tree), optimized with gltf-transform and recolored to Firewatch atmospheric pines, boulders, and wildfire snags.',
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
