import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const RIVER_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const RIVER_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    // Still water seen from high up is simply a strip of reflected sky with faint ripples
    float ripple = texture2D(uNoise, vec2(vWorldPos.x * 0.05, vWorldPos.y * 0.9 - uTime * 0.02)).g;
    vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.52, 0.66, ripple) * 0.45);
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, 0.6)), 1.0);
  }
`

export function createRiverMaterial(): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: RIVER_VERTEX_SHADER,
    fragmentShader: RIVER_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  })
}
