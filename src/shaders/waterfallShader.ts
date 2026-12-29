import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const WATER_COLORS_GLSL = /* glsl */ `
  // Water carries no light of its own: it mirrors the sky, lifted by the key light
  vec3 waterLight() { return mix(uSkyHorizon, uRidgeLight, 0.25) * 0.72 + mix(vec3(0.1, 0.14, 0.2), vec3(0.2), smoothstep(0.05, 0.4, uSkyHorizon.g)); }
  vec3 waterShade() { return mix(atmosphereTone(0.62), uSkyMid, 0.45); }
`

const FALL_VERTEX_SHADER = /* glsl */ `
  attribute float aFoam;
  varying vec2 vUv;
  varying float vFoam;
  void main() {
    vUv = uv;
    vFoam = aFoam;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FALL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uSeed;
  uniform float uFadeIn;
  varying vec2 vUv;    // x: 0..1 across the sheet, y: distance fallen in meters
  varying float vFoam; // 1 where the water strikes rock
  ${WATER_COLORS_GLSL}

  void main() {
    // Long thin strands: noise stretched along the fall and scrolled at two speeds
    float across = vUv.x + (texture2D(uNoise, vec2(uSeed, vUv.y * 0.05 - uTime * 0.05)).r - 0.5) * 0.12;
    float strands = texture2D(uNoise, vec2(across * 0.75 + uSeed, vUv.y * 0.028 - uTime * 0.17)).g;
    float ribbons = texture2D(uNoise, vec2(across * 0.42 + uSeed * 1.7, vUv.y * 0.05 - uTime * 0.26)).r;
    float flow = strands * 0.6 + ribbons * 0.4;

    // Torn edges: strands peel away toward the sides rather than ending on a straight line
    float center = 1.0 - abs(across - 0.5) * 2.0;
    float alpha = smoothstep(0.0, 0.22, center - (1.0 - flow) * 0.6 + 0.12);
    // Emerges from the pool behind the lip and breaks up into spray at the foot
    alpha *= smoothstep(0.0, uFadeIn, vUv.y + (flow - 0.5) * uFadeIn);
    alpha *= 1.0 - vFoam * smoothstep(0.62, 0.38, flow) * 0.9;

    float highlight = smoothstep(0.4, 0.56, flow + vFoam * 0.12);
    vec3 col = mix(waterShade(), waterLight(), 0.4 + highlight * 0.6);

    gl_FragColor = vec4(paintedOutput(col), alpha);
  }
`

const MIST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const MIST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;
  ${WATER_COLORS_GLSL}

  void main() {
    vec2 p = vUv - vec2(0.5, 0.34);
    float falloff = 1.0 - smoothstep(0.0, 0.5, length(p * vec2(1.0, p.y > 0.0 ? 0.8 : 1.5)));
    float n = texture2D(uNoise, vUv * vec2(0.42, 0.3) + vec2(uSeed + uTime * 0.008, -uTime * 0.03)).r;
    float alpha = falloff * falloff * smoothstep(0.25, 0.7, n + falloff * 0.25) * uOpacity;
    gl_FragColor = vec4(paintedOutput(mix(waterLight(), atmosphereTone(0.75), 0.35)), alpha);
  }
`

export function createFallMaterial(seed: number, fadeIn: number): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: FALL_VERTEX_SHADER,
    fragmentShader: FALL_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uSeed: { value: seed }, uFadeIn: { value: fadeIn } },
  })
}

export function createMistMaterial(seed: number, opacity: number): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: MIST_VERTEX_SHADER,
    fragmentShader: MIST_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    uniforms: { uSeed: { value: seed }, uOpacity: { value: opacity } },
  })
}
