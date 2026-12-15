import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'

export const FOLIAGE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;

    #ifdef USE_INSTANCING
      mat4 instMat = modelMatrix * instanceMatrix;
    #else
      mat4 instMat = modelMatrix;
    #endif

    vec3 anchor = (instMat * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    float swayHeight = clamp(position.y, 0.0, 1.0);
    float swayWeight = swayHeight * swayHeight;

    vec3 displaced = position;
    displaced.x += sin(uTime * 1.1 + anchor.x * 0.42 + anchor.z * 0.31) * 0.016 * swayWeight;
    displaced.z += cos(uTime * 0.92 + anchor.z * 0.39 + anchor.x * 0.27) * 0.013 * swayWeight;

    vec4 worldPos = instMat * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

export const FOLIAGE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSunDir;
  uniform vec3 uCoreColor;
  uniform vec3 uTipColor;
  uniform vec3 uSunColor;
  uniform vec3 uMistColor;
  uniform vec3 uHorizonColor;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.44) discard;

    vec3 viewDir = normalize(vViewDir);
    vec3 sunDir = normalize(uSunDir);
    float sunVis = smoothstep(-0.14, 0.24, sunDir.y);

    // Subtle interior-to-tip shading baked into tex.g + backlit needle rim hugging outer silhouette
    float tipFactor = smoothstep(0.38, 0.96, tex.g) * smoothstep(0.08, 0.92, vUv.y);
    float edgeDist = clamp(abs(vUv.x - 0.5) * 2.0, 0.0, 1.0);
    float sunAlign = pow(clamp(dot(-viewDir, sunDir), 0.0, 1.0), 3.2) * sunVis;
    float rimGlow = sunAlign * (0.15 + 0.85 * edgeDist * edgeDist) * smoothstep(0.22, 0.92, vUv.y);

    vec3 foliage = mix(uCoreColor, uTipColor, tipFactor * 0.65);
    foliage += uSunColor * rimGlow * 0.26;

    // Monotonic depth haze & valley-floor mist: closer pines stay deep bold silhouettes,
    // distant valley slopes melt smoothly into warm atmospheric haze
    float dist = length(vWorldPos.xz);
    float aerialHaze = smoothstep(13.0, 58.0, dist) * 0.74;
    float floorMist = pow(1.0 - smoothstep(-8.2, -1.0, vWorldPos.y), 1.35) * 0.52;
    float mistMix = clamp(max(aerialHaze, floorMist), 0.0, 0.86);

    vec3 hazeTarget = mix(uMistColor, uHorizonColor, 0.28 + sunAlign * 0.42);
    vec3 col = mix(foliage, hazeTarget, mistMix);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function createFoliageShaderMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: FOLIAGE_VERTEX_SHADER,
    fragmentShader: FOLIAGE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uMap: { value: map },
      uSunDir: { value: new THREE.Vector3(-0.3, 0.3, -0.9) },
      uCoreColor: { value: new THREE.Color('#16241e') },
      uTipColor: { value: new THREE.Color('#273b2e') },
      uSunColor: { value: new THREE.Color('#ff9d52') },
      uMistColor: { value: new THREE.Color('#ce6844') },
      uHorizonColor: { value: new THREE.Color('#f2954b') },
    },
  })
}

const SCRATCH_MIST = new THREE.Color()

/** Syncs foliage atmospheric depth haze, backlit solar rim, and breeze uniform from the active day/night snapshot. */
export function updateFoliageUniforms(
  material: THREE.ShaderMaterial,
  elapsedTime: number,
  snap: DayNightSnapshot,
): void {
  const u = material.uniforms
  u.uTime.value = elapsedTime
  u.uSunDir.value.copy(snap.activeLightDir)
  u.uSunColor.value.copy(snap.activeLightColor)

  SCRATCH_MIST.copy(snap.fogColor).lerp(snap.skyHorizon, 0.42)
  u.uCoreColor.value.set('#14211b').lerp(snap.hemiGround, 0.34).lerp(snap.skyHorizon, 0.08)
  u.uTipColor.value.set('#223529').lerp(snap.hemiGround, 0.28).lerp(snap.activeLightColor, 0.14)
  u.uMistColor.value.copy(SCRATCH_MIST)
  u.uHorizonColor.value.copy(snap.skyHorizon)
}

export type PineVariant = 'spire' | 'ponderosa'

/**
 * Generates an organic RGBA pine silhouette CanvasTexture with irregular drooping
 * boughs and fine feathery needle sprays so sky glow filters naturally through gaps.
 */
export function createFeatheredPineTexture(
  seed: number,
  variant: PineVariant,
): THREE.CanvasTexture {
  const width = 384
  const height = 576
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.clearRect(0, 0, width, height)
    const cx = width * 0.5
    const baseY = height * 0.99

    ctx.fillStyle = '#4e544c'
    ctx.beginPath()
    ctx.moveTo(cx - 10, baseY)
    ctx.lineTo(cx - 5, height * 0.38)
    ctx.lineTo(cx - 2, height * 0.05)
    ctx.lineTo(cx + 2, height * 0.05)
    ctx.lineTo(cx + 5, height * 0.38)
    ctx.lineTo(cx + 10, baseY)
    ctx.closePath()
    ctx.fill()

    const crownTop = height * (variant === 'spire' ? 0.025 : 0.045)
    ctx.fillStyle = '#d4ded0'
    for (let s = 0; s < 14; s++) {
      const t = s / 14
      const y = THREE.MathUtils.lerp(crownTop, height * 0.14, t)
      const reach = (6 + t * 24) * (variant === 'spire' ? 0.8 : 1.05)
      const dir = s % 2 === 0 ? 1 : -1
      ctx.beginPath()
      ctx.moveTo(cx, y + 4)
      ctx.lineTo(cx + dir * reach * (0.7 + seededRandom(seed + s) * 0.45), y - 6)
      ctx.lineTo(cx, y - 3)
      ctx.closePath()
      ctx.fill()
    }

    const tiers = variant === 'spire' ? 24 : 21
    const maxSpan = width * (variant === 'spire' ? 0.36 : 0.46)

    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1)
      const tierY = THREE.MathUtils.lerp(height * 0.11, height * 0.88, t)
      const profile =
        variant === 'spire'
          ? Math.pow(t, 0.62) * (0.86 + Math.sin(t * 9.0) * 0.14)
          : Math.sin(Math.min(t * 1.15, 1) * Math.PI * 0.72) * 0.8 + t * 0.32
      const tierSpan = maxSpan * (0.24 + profile * 0.8)

      for (const side of [-1, 0, 1]) {
        const sSeed = seed + i * 31 + (side + 2) * 13
        if (side === 0 && seededRandom(sSeed) < 0.15) continue

        const sideReach =
          side === 0
            ? tierSpan * (0.26 + seededRandom(sSeed + 1) * 0.28)
            : tierSpan * (0.74 + seededRandom(sSeed + 2) * 0.32)
        const dir = side === 0 ? (seededRandom(sSeed + 3) > 0.5 ? 1 : -1) : side
        const endX = cx + dir * sideReach
        const droop = (7 + t * 24) * (0.65 + seededRandom(sSeed + 4) * 0.55)
        const endY = tierY + droop

        ctx.strokeStyle = '#5c665c'
        ctx.lineWidth = 4.4 - t * 1.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx + dir * 2, tierY)
        ctx.quadraticCurveTo(
          cx + dir * sideReach * 0.55,
          tierY + droop * 0.25,
          endX,
          endY,
        )
        ctx.stroke()

        const tufts = 11 + Math.floor(t * 8)
        for (let k = 0; k < tufts; k++) {
          const kt = k / tufts
          const bx = THREE.MathUtils.lerp(cx + dir * 3, endX, kt)
          const by = THREE.MathUtils.lerp(tierY, endY, kt * kt * 0.82 + kt * 0.18)
          const tuftScale = (1 - kt * 0.28) * (10 + t * 9.5)
          const bright = Math.round(THREE.MathUtils.lerp(120, 232, Math.max(kt, 1 - t * 0.4)))
          ctx.fillStyle = `rgb(${bright - 12}, ${bright}, ${bright - 10})`

          for (let n = 0; n < 8; n++) {
            const ang =
              (dir > 0 ? -0.7 : Math.PI + 0.7) +
              (seededRandom(sSeed * 19 + k * 7 + n) - 0.5) * 2.1
            const len = tuftScale * (0.55 + seededRandom(sSeed + n * 11 + k) * 0.65)
            const w = 2.8 + seededRandom(sSeed + n * 5) * 2.4
            ctx.beginPath()
            ctx.moveTo(bx, by)
            ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len)
            ctx.lineTo(bx + Math.cos(ang + 0.42) * w, by + Math.sin(ang + 0.42) * w)
            ctx.closePath()
            ctx.fill()
          }
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Builds a 3-plane 60° radial star geometry (6 triangles total) anchored at Y = 0
 * so each pine holds rich 3D volume from every window and camera angle.
 */
export function buildCrossedPineGeometry(): THREE.BufferGeometry {
  const planes: THREE.BufferGeometry[] = []
  for (let i = 0; i < 3; i++) {
    const plane = new THREE.PlaneGeometry(1, 1)
    plane.translate(0, 0.5, 0)
    plane.rotateY((i * Math.PI) / 3)
    planes.push(plane)
  }

  const posCount = planes.reduce((acc, g) => acc + g.attributes.position.count, 0)
  const positions = new Float32Array(posCount * 3)
  const normals = new Float32Array(posCount * 3)
  const uvs = new Float32Array(posCount * 2)
  const indices: number[] = []

  let vOffset = 0
  for (const g of planes) {
    const p = g.attributes.position.array as Float32Array
    const n = g.attributes.normal.array as Float32Array
    const u = g.attributes.uv.array as Float32Array
    positions.set(p, vOffset * 3)
    normals.set(n, vOffset * 3)
    uvs.set(u, vOffset * 2)
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) {
        indices.push(g.index.getX(i) + vOffset)
      }
    }
    vOffset += g.attributes.position.count
    g.dispose()
  }

  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  merged.setIndex(indices)
  return merged
}
