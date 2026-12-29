import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const MOUNTAIN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const MOUNTAIN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uDepth;
  uniform float uTreeline;
  uniform float uRockiness;
  uniform float uMistBottom;
  uniform float uMistTop;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vec3 n = normalize(vWorldNormal);
    float broad = texture2D(uNoise, vUv).r - 0.5;
    float fine = texture2D(uNoise, vUv * 3.0).g - 0.5;

    vec3 tone = atmosphereTone(uDepth);

    // Bare stone breaks out of the forest along a ragged treeline
    float rock = smoothstep(-0.9, 0.9, vWorldPos.y - uTreeline + broad * 11.0 + fine * 4.0) * uRockiness;
    vec3 stone = mix(uRock, tone, 0.25 + uDepth * 0.65);
    vec3 body = mix(tone, stone, rock);

    // Brush-edged split between lit and shaded planes
    float ndl = dot(n, uKeyDir) + broad * 0.2 + fine * 0.12 * (0.3 + rock);
    float lit = smoothstep(0.44, 0.58, ndl);
    float bright = smoothstep(0.72, 0.86, ndl);
    float haze = 1.0 - uDepth * 0.72;
    vec3 shade = mix(body, atmosphereTone(uDepth - 0.24), (0.62 - rock * 0.2) * haze);
    vec3 col = mix(shade, mix(body, uRidgeLight, 0.22 * haze), lit);
    col = mix(col, uRidgeLight, bright * (0.12 + rock * 0.2) * haze);

    // Every range dissolves toward the tone behind it at its foot
    float mist = 1.0 - smoothstep(uMistBottom, uMistTop, vWorldPos.y + broad * 3.0);
    col = mix(col, atmosphereTone(uDepth + 0.24), mist * 0.72);

    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, uDepth)), 1.0);
  }
`

export interface MountainMaterialOptions {
  /** 0 = foreground, 1 = farthest range */
  depth: number
  /** World height above which bare stone shows */
  treeline: number
  /** 0 = fully forested, 1 = bare stone above the treeline */
  rockiness: number
  /** World heights between which valley mist fades out */
  mist: [number, number]
}

export function createMountainMaterial(options: MountainMaterialOptions): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: MOUNTAIN_VERTEX_SHADER,
    fragmentShader: MOUNTAIN_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    uniforms: {
      uDepth: { value: options.depth },
      uTreeline: { value: options.treeline },
      uRockiness: { value: options.rockiness },
      uMistBottom: { value: options.mist[0] },
      uMistTop: { value: options.mist[1] },
    },
  })
}
