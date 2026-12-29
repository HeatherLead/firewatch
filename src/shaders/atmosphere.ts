import * as THREE from 'three'
import type { DayNightSnapshot } from '@/content/timeKeyframes'

const NOISE_SIZE = 256

function hash2(x: number, y: number, seed: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123
  return h - Math.floor(h)
}

/** Value noise that repeats every `period` cells so the baked texture tiles without seams. */
function tileNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const x0 = xi % period
  const y0 = yi % period
  const x1 = (x0 + 1) % period
  const y1 = (y0 + 1) % period
  const a = hash2(x0, y0, seed)
  const b = hash2(x1, y0, seed)
  const c = hash2(x0, y1, seed)
  const d = hash2(x1, y1, seed)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

/** Tiling noise shared by every outdoor shader. R = soft fbm, G = fine fbm. */
function createNoiseTexture(): THREE.DataTexture {
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4)
  const fbm = (u: number, v: number, base: number, seed: number) => {
    let sum = 0
    let amp = 0.5
    let period = base
    for (let o = 0; o < 4; o++) {
      sum += tileNoise(u * period, v * period, period, seed + o) * amp
      amp *= 0.5
      period *= 2
    }
    return sum / 0.9375
  }
  for (let y = 0; y < NOISE_SIZE; y++) {
    for (let x = 0; x < NOISE_SIZE; x++) {
      const i = (y * NOISE_SIZE + x) * 4
      const u = x / NOISE_SIZE
      const v = y / NOISE_SIZE
      data[i] = fbm(u, v, 5, 1) * 255
      data[i + 1] = fbm(u, v, 14, 9) * 255
      data[i + 2] = 0
      data[i + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, NOISE_SIZE, NOISE_SIZE, THREE.RGBAFormat)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

/**
 * One set of uniform objects referenced by every outdoor material, so the whole vista
 * is graded together from a single per-frame update.
 */
const ATMOSPHERE_UNIFORMS = {
  uTime: { value: 0 },
  uNoise: { value: createNoiseTexture() },
  uSunDir: { value: new THREE.Vector3(0.2, 0.2, -0.9) },
  uKeyDir: { value: new THREE.Vector3(0.6, 0.6, 0.4) },
  uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
  uMoonOpacity: { value: 0 },
  uSunColor: { value: new THREE.Color() },
  uSkyZenith: { value: new THREE.Color() },
  uSkyMid: { value: new THREE.Color() },
  uSkyHorizon: { value: new THREE.Color() },
  uToneForeground: { value: new THREE.Color() },
  uToneNear: { value: new THREE.Color() },
  uToneMid: { value: new THREE.Color() },
  uToneFar: { value: new THREE.Color() },
  uRidgeLight: { value: new THREE.Color() },
  uRock: { value: new THREE.Color() },
}

export function updateAtmosphere(snap: DayNightSnapshot, elapsedTime: number): void {
  const u = ATMOSPHERE_UNIFORMS
  u.uTime.value = elapsedTime
  u.uSunDir.value.copy(snap.sunDir)
  // The sun sits behind the front ranges all day, so physically every slope we see would be
  // in shade. Swing the key light toward the viewer to keep the painted lit/shaded planes.
  u.uKeyDir.value.set(snap.activeLightDir.x * 2.6, 0.62, 0.42).normalize()
  u.uMoonDir.value.copy(snap.moonDir)
  u.uMoonOpacity.value = snap.moonOpacity * snap.starsOpacity
  u.uSunColor.value.copy(snap.sunColor)
  u.uSkyZenith.value.copy(snap.skyZenith)
  u.uSkyMid.value.copy(snap.skyMid)
  u.uSkyHorizon.value.copy(snap.skyHorizon)
  u.uToneForeground.value.copy(snap.foreground)
  u.uToneNear.value.copy(snap.ridgeNear)
  u.uToneMid.value.copy(snap.ridgeMid)
  u.uToneFar.value.copy(snap.ridgeFar)
  u.uRidgeLight.value.copy(snap.ridgeLight)
  u.uRock.value.copy(snap.rock)
}

/**
 * Shared GLSL:
 * - `atmosphereTone(d)` samples the depth ramp (0 = foreground pines, 1 = farthest range)
 * - `sunHaze(c, worldPos, depth)` adds the light scattered by air in front of a low sun
 * - `paintedOutput(c)` applies the inverse of the ACES curve in the post stack, so the palette
 *   hexes in timeKeyframes.ts reach the screen as authored instead of being greyed out.
 */
export const ATMOSPHERE_GLSL = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uNoise;
  uniform vec3 uSunDir;
  uniform vec3 uKeyDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uToneForeground;
  uniform vec3 uToneNear;
  uniform vec3 uToneMid;
  uniform vec3 uToneFar;
  uniform vec3 uRidgeLight;
  uniform vec3 uRock;

  vec3 atmosphereTone(float depth) {
    float d = clamp(depth, 0.0, 1.0) * 3.0;
    vec3 c = mix(uToneForeground, uToneNear, clamp(d, 0.0, 1.0));
    c = mix(c, uToneMid, clamp(d - 1.0, 0.0, 1.0));
    return mix(c, uToneFar, clamp(d - 2.0, 0.0, 1.0));
  }

  // Air between us and the ridges glows when we look toward a low sun
  vec3 sunHaze(vec3 color, vec3 worldPos, float depth) {
    float toward = max(dot(normalize(worldPos - cameraPosition), uSunDir), 0.0);
    float low = smoothstep(-0.12, 0.04, uSunDir.y) * (1.0 - smoothstep(0.1, 0.6, uSunDir.y));
    float amount = (pow(toward, 14.0) * 0.4 + pow(toward, 90.0) * 0.35) * low * smoothstep(0.05, 0.9, depth);
    return mix(color, mix(uSunColor, uSkyHorizon, 0.6), amount);
  }

  const mat3 ACES_OUTPUT_INV = mat3(
    0.64304, 0.05927, 0.00596,
    0.31119, 0.93144, 0.06393,
    0.04578, 0.00929, 0.93012
  );
  const mat3 ACES_INPUT_INV = mat3(
    1.76474, -0.14703, -0.03634,
    -0.67578, 1.16025, -0.16244,
    -0.08896, -0.01322, 1.19877
  );

  vec3 paintedOutput(vec3 displayColor) {
    vec3 y = ACES_OUTPUT_INV * clamp(displayColor, 0.0, 0.94);
    vec3 a = 1.0 - 0.983729 * y;
    vec3 b = 0.0245786 - 0.4329510 * y;
    vec3 c = -(0.000090537 + 0.238081 * y);
    vec3 v = (-b + sqrt(max(b * b - 4.0 * a * c, 0.0))) / (2.0 * a);
    return max(ACES_INPUT_INV * v * 0.6, 0.0);
  }
`

/** Builds a ShaderMaterial wired to the shared atmosphere uniforms and GLSL helpers. */
export function createAtmosphereMaterial(params: THREE.ShaderMaterialParameters): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...params,
    uniforms: { ...ATMOSPHERE_UNIFORMS, ...params.uniforms },
    fragmentShader: ATMOSPHERE_GLSL + params.fragmentShader,
  })
}
