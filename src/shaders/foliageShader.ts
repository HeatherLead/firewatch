import * as THREE from 'three'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const FOLIAGE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying float vDist;
  varying float vVariation;

  void main() {
    vUv = uv;
    mat4 inst = modelMatrix * instanceMatrix;
    vec3 anchor = inst[3].xyz;

    vec3 p = position;
    float sway = uv.y * uv.y;
    p.x += sin(uTime * 1.1 + anchor.x * 0.42 + anchor.z * 0.31) * 0.05 * sway;
    p.z += cos(uTime * 0.92 + anchor.z * 0.39 + anchor.x * 0.27) * 0.04 * sway;

    vec4 worldPos = inst * vec4(p, 1.0);
    vWorldNormal = normalize(mat3(inst) * normal);
    vDist = length(anchor.xz);
    vVariation = fract(sin(dot(anchor.xz, vec2(12.9898, 78.233))) * 43758.5453);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const FOLIAGE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uDepthRange;
  uniform vec2 uDistRange;

  varying vec2 vUv;     // x: 0 at the trunk -> 1 at the bough tip, y: 0 root -> 1 crown
  varying vec3 vWorldNormal;
  varying float vDist;
  varying float vVariation;

  void main() {
    float depth = mix(uDepthRange.x, uDepthRange.y, smoothstep(uDistRange.x, uDistRange.y, vDist));
    vec3 tone = atmosphereTone(depth + (vVariation - 0.5) * 0.05);

    // Boughs are dark where the tier above covers them and catch light toward the tips
    vec3 col = mix(atmosphereTone(depth - 0.1) * 0.88, tone, smoothstep(0.35, 0.95, vUv.x));
    float key = smoothstep(0.35, 0.85, dot(normalize(vWorldNormal), uKeyDir));
    col = mix(col, uRidgeLight, key * smoothstep(0.6, 1.0, vUv.x) * mix(0.02, 0.12, smoothstep(0.0, 0.3, depth)));

    // Ground mist gathers around the lower boughs
    col = mix(col, atmosphereTone(depth + 0.2), (1.0 - smoothstep(0.0, 0.6, vUv.y)) * 0.35);

    gl_FragColor = vec4(paintedOutput(col), 1.0);
  }
`

/** Depth tone is interpolated across `distRange` (meters from the tower). For InstancedMesh only. */
export function createFoliageMaterial(
  depthRange: [number, number],
  distRange: [number, number],
): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: FOLIAGE_VERTEX_SHADER,
    fragmentShader: FOLIAGE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    uniforms: {
      uDepthRange: { value: new THREE.Vector2(...depthRange) },
      uDistRange: { value: new THREE.Vector2(...distRange) },
    },
  })
}

export interface PineShape {
  tiers: number
  /** Boughs per tier; each adds 2 triangles */
  boughs: number
  seed: number
  /** Fraction of the height that is bare trunk */
  trunk: number
  /** Crown profile exponent: below 1 = full, above 1 = slender spire */
  taper: number
}

/**
 * Conifer built from overlapping star-shaped skirts of drooping boughs, 1 unit tall with
 * a ~1 unit skirt radius. Real geometry keeps a solid, crisp silhouette from every window.
 */
export function buildPineGeometry({ tiers, boughs, seed, trunk, taper }: PineShape): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  const push = (x: number, y: number, z: number, reach: number) => {
    positions.push(x, y, z)
    const n = new THREE.Vector3(x, 0, z)
    if (n.lengthSq() < 1e-6) n.set(0, 1, 0)
    n.normalize().setY(0.55).normalize()
    normals.push(n.x, n.y, n.z)
    uvs.push(reach, y)
  }

  // Trunk: 3-sided spike
  for (let i = 0; i < 3; i++) {
    const a0 = (i / 3) * Math.PI * 2
    const a1 = ((i + 1) / 3) * Math.PI * 2
    push(Math.cos(a0) * 0.09, 0, Math.sin(a0) * 0.09, 0)
    push(0, 0.9, 0, 0)
    push(Math.cos(a1) * 0.09, 0, Math.sin(a1) * 0.09, 0)
  }

  const rim = boughs * 2
  for (let t = 0; t < tiers; t++) {
    const k = t / Math.max(tiers - 1, 1) // 0 = crown, 1 = lowest skirt
    const skirtY = THREE.MathUtils.lerp(0.93, trunk, Math.pow(k, 0.92))
    const spacing = (0.93 - trunk) / tiers
    const apexY = Math.min(skirtY + spacing * (1 + k * 1.1), 1)
    const radius = (0.13 + 0.87 * Math.pow(k, taper)) * (0.86 + seededRandom(seed + t * 7) * 0.28)
    const twist = seededRandom(seed + t * 13) * Math.PI * 2

    const ring: Array<[number, number, number, number]> = []
    for (let i = 0; i < rim; i++) {
      const tip = i % 2 === 0
      const jitter = seededRandom(seed + t * 31 + i * 3)
      const reach = tip ? 0.78 + jitter * 0.4 : 0.42 + jitter * 0.16
      const a = twist + ((i + (jitter - 0.5) * 0.5) / rim) * Math.PI * 2
      const droop = tip ? spacing * (0.35 + jitter * 0.55) : -spacing * 0.25
      ring.push([Math.cos(a) * radius * reach, skirtY - droop, Math.sin(a) * radius * reach, tip ? 1 : 0.55])
    }
    for (let i = 0; i < rim; i++) {
      push(0, apexY, 0, 0.1)
      push(...ring[(i + 1) % rim])
      push(...ring[i])
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geo
}
