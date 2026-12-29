import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const PLANE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SMOKE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv; // y: 0 at the fire line, 1 at the top of the plume

  float plume(vec2 p) {
    // The column leans with the wind and widens as it climbs
    float lean = 0.27 + 0.42 * pow(p.y, 1.35);
    float halfWidth = 0.05 + 0.2 * pow(p.y, 0.75);
    float across = (p.x - lean) / halfWidth;
    // Billows: coarse noise rolls upward and is bent by a slower field
    vec2 bend = vec2(texture2D(uNoise, p * vec2(0.5, 0.4) - vec2(0.0, uTime * 0.008)).r - 0.5) * vec2(0.22, 0.1);
    float coarse = texture2D(uNoise, (p + bend) * vec2(0.75, 0.5) - vec2(uTime * 0.002, uTime * 0.017)).r;
    float fine = texture2D(uNoise, (p + bend) * vec2(1.1, 0.8) - vec2(0.0, uTime * 0.025)).g;
    float body = 1.0 - across * across;
    return body * 1.05 + (coarse * 0.7 + fine * 0.3 - 0.5) * 2.3;
  }

  void main() {
    float d = plume(vUv);
    float density = smoothstep(0.05, 0.6, d);
    float fade = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
    float edges = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.92, 1.0, vUv.x));

    // Self-shadowing: compare with density a step toward the key light
    float toLight = plume(vUv + vec2(sign(uKeyDir.x) * 0.018, 0.022));
    float lit = clamp(0.5 + (d - toLight) * 1.4, 0.0, 1.0);
    vec3 shade = mix(atmosphereTone(0.24), atmosphereTone(0.5), vUv.y);
    vec3 bright = mix(atmosphereTone(0.72), uRidgeLight, 0.2);
    vec3 col = mix(shade, bright, lit * 0.75);

    // Underlit by the fire, strongest in the thick smoke right above it
    float under = exp(-vUv.y * 9.0) * (0.75 + 0.25 * sin(uTime * 3.1) * sin(uTime * 1.7));
    col = mix(col, vec3(0.95, 0.3, 0.06), under * 0.85);

    gl_FragColor = vec4(paintedOutput(col), density * fade * edges * mix(0.95, 0.65, vUv.y));
  }
`

const FLAME_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv; // x along the fire line, y up

  void main() {
    // Uneven front: some trees are torching, others only smolder
    float front = texture2D(uNoise, vec2(vUv.x * 0.9 + 0.13, uTime * 0.012)).r;
    float height = smoothstep(0.32, 0.72, front) * 0.8 + 0.12;
    height *= smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));

    float warp = texture2D(uNoise, vec2(vUv.x * 1.6, vUv.y * 0.5 - uTime * 0.35)).r - 0.5;
    float x = vUv.x + warp * 0.07 * vUv.y;
    float tongues = texture2D(uNoise, vec2(x * 2.4, vUv.y * 0.42 - uTime * 0.55)).g * 0.65
                  + texture2D(uNoise, vec2(x * 1.3, vUv.y * 0.3 - uTime * 0.38)).r * 0.35;
    float heat = 1.0 - vUv.y / max(height, 0.01) + (tongues - 0.5) * 1.9;
    float ground = texture2D(uNoise, vec2(vUv.x * 2.0, 0.4)).r * 0.14;
    float alpha = smoothstep(0.0, 0.28, heat) * smoothstep(ground, ground + 0.08, vUv.y);

    vec3 col = mix(vec3(0.75, 0.07, 0.01), vec3(1.0, 0.36, 0.04), smoothstep(0.05, 0.45, heat));
    col = mix(col, vec3(1.0, 0.8, 0.32), smoothstep(0.45, 1.05, heat));
    // Straight to HDR: flames are light sources and should bloom
    gl_FragColor = vec4(col * mix(0.9, 2.6, smoothstep(0.2, 1.0, heat)), alpha);
  }
`

const GLOW_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float falloff = max(1.0 - length(p), 0.0);
    float flicker = 0.88 + 0.08 * sin(uTime * 5.3) + 0.04 * sin(uTime * 9.7);
    gl_FragColor = vec4(paintedOutput(vec3(0.95, 0.3, 0.05)), falloff * falloff * 0.7 * flicker);
  }
`

function createFireMaterial(fragmentShader: string): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: PLANE_VERTEX_SHADER,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  })
}

export const createSmokeMaterial = () => createFireMaterial(SMOKE_FRAGMENT_SHADER)
export const createFlameMaterial = () => createFireMaterial(FLAME_FRAGMENT_SHADER)
export const createFireGlowMaterial = () => createFireMaterial(GLOW_FRAGMENT_SHADER)
