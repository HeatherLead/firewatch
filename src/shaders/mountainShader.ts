import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'

export const MOUNTAIN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

export const MOUNTAIN_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uBaseColor;
  uniform vec3 uSunlitColor;
  uniform vec3 uShadowColor;
  uniform vec3 uForestColor;
  uniform vec3 uMistColor;
  uniform vec3 uHorizonColor;
  uniform float uLayerDepth; // -0.15 = rolling terrain, 0.0 = near ridge, 0.5 = mid ridge, 1.0 = far ridge
  uniform float uDetailStrength;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(vViewDir);
    float sunVis = smoothstep(-0.14, 0.22, sunDir.y);

    // Painterly broad directional wash: smooth silhouettes without harsh checkerboard triangles
    float ndl = dot(n, sunDir);
    float lightBand = smoothstep(-0.72, 0.72, ndl);
    float highlightBand = smoothstep(0.32, 0.85, ndl) * sunVis;

    // Backlit solar rim glow along upper mountain crests near the sun
    float sunAlign = pow(clamp(dot(-viewDir, sunDir), 0.0, 1.0), 4.0) * sunVis;
    float crestMask = smoothstep(-1.5, 11.0, vWorldPos.y) * smoothstep(0.55, 0.0, abs(n.y));
    float horizonBloom = sunAlign * crestMask * (0.45 + max(uLayerDepth, 0.0) * 0.45);

    // Forest cover fades up into bare alpine rock as altitude increases
    float forestEnd = uLayerDepth < 0.0 ? 2.5 : 4.2;
    float forestMask = (1.0 - smoothstep(-5.5, forestEnd, vWorldPos.y)) * (1.0 - max(uLayerDepth, 0.0) * 0.72);
    vec3 rockTone = mix(uShadowColor, uBaseColor, lightBand * 0.78);
    rockTone = mix(rockTone, uSunlitColor, max(highlightBand * uDetailStrength * 0.58, horizonBloom * 0.55));
    vec3 col = mix(rockTone, uForestColor, forestMask * 0.72);

    // Valley-floor height mist settles low in basins while peaks emerge crisp above
    float mistCeiling = 1.5 + max(uLayerDepth, 0.0) * 7.5;
    float valleyMist = pow(1.0 - smoothstep(-8.8, mistCeiling, vWorldPos.y), 1.45);
    float dist = length(vWorldPos.xz);

    // Strict Firewatch depth haze: foreground holds deep contrast, far peaks dissolve into horizon glow
    float depthFactor = clamp((uLayerDepth + 0.15) / 1.15, 0.0, 1.0);
    float aerialHaze = smoothstep(22.0, 132.0, dist) * mix(0.14, 0.82, depthFactor);
    float mistMix = clamp(max(aerialHaze, valleyMist * mix(0.24, 0.62, depthFactor)), 0.0, 0.88);

    vec3 hazeTarget = mix(uMistColor, uHorizonColor, 0.25 + sunAlign * 0.45);
    col = mix(col, hazeTarget, mistMix);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function createMountainShaderMaterial(
  layerDepth: number,
  detailStrength: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: MOUNTAIN_VERTEX_SHADER,
    fragmentShader: MOUNTAIN_FRAGMENT_SHADER,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.3, 0.3, -0.9) },
      uBaseColor: { value: new THREE.Color('#4a303c') },
      uSunlitColor: { value: new THREE.Color('#c9764f') },
      uShadowColor: { value: new THREE.Color('#211c2b') },
      uForestColor: { value: new THREE.Color('#1d2b24') },
      uMistColor: { value: new THREE.Color('#ce6844') },
      uHorizonColor: { value: new THREE.Color('#f2954b') },
      uLayerDepth: { value: layerDepth },
      uDetailStrength: { value: detailStrength },
    },
  })
}

const SCRATCH_MIST = new THREE.Color()
const SCRATCH_BASE = new THREE.Color()
const SCRATCH_SUNLIT = new THREE.Color()
const SCRATCH_SHADOW = new THREE.Color()
const SCRATCH_FOREST = new THREE.Color()

/** Syncs mountain & canyon cliff shader uniforms from the centralized day/night snapshot. */
export function updateMountainShaderUniforms(
  material: THREE.ShaderMaterial,
  hazeShift: number,
  snap: DayNightSnapshot,
): void {
  SCRATCH_MIST.copy(snap.fogColor).lerp(snap.skyHorizon, 0.48)
  SCRATCH_BASE.set('#2c3a3a').lerp(snap.hemiGround, 0.36).lerp(snap.skyHorizon, 0.22)
  SCRATCH_SUNLIT.copy(snap.activeLightColor).lerp(snap.skyHorizon, 0.48)
  SCRATCH_SHADOW.set('#1a2328').lerp(snap.hemiGround, 0.34)
  SCRATCH_FOREST.set('#1c2e25').lerp(snap.hemiGround, 0.28)

  const u = material.uniforms
  u.uSunDir.value.copy(snap.activeLightDir)
  u.uMistColor.value.copy(SCRATCH_MIST)
  u.uHorizonColor.value.copy(snap.skyHorizon)
  u.uBaseColor.value.copy(SCRATCH_BASE).lerp(SCRATCH_MIST, hazeShift)
  u.uSunlitColor.value.copy(SCRATCH_SUNLIT).lerp(SCRATCH_MIST, hazeShift * 0.65)
  u.uShadowColor.value.copy(SCRATCH_SHADOW).lerp(SCRATCH_MIST, hazeShift * 0.85)
  u.uForestColor.value.copy(SCRATCH_FOREST).lerp(SCRATCH_MIST, hazeShift * 0.82)
}
