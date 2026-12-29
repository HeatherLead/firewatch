import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const CLOUD_VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  varying float vSeed;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vSeed = aSeed;
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

/** Each card is one bundle of thin, wind-drawn streaks: flat color, soft edges, no volume. */
const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  varying float vSeed;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 seed = vec2(fract(vSeed * 7.31), fract(vSeed * 3.17));
    // Streaks sag and rise a little along their length
    float bend = texture2D(uNoise, vec2(vUv.x * 0.22 + uTime * 0.0006, 0.0) + seed).r - 0.5;
    float y = vUv.y + bend * 0.5;

    // Noise pulled out sideways gives long strands of uneven length
    float strands = texture2D(uNoise, vec2(vUv.x * 0.3 - uTime * 0.0005, y * 1.3) + seed.yx).r * 0.65
                  + texture2D(uNoise, vec2(vUv.x * 0.34, y * 0.9) + seed).g * 0.35;

    // Lens-shaped fade: full in the middle, drawn out to nothing at both tips
    float taper = pow(max(sin(vUv.x * 3.14159), 0.0), 0.9);
    float across = 1.0 - smoothstep(0.1, 1.0, abs(y - 0.5) * 2.0 / max(taper, 0.05));
    float edge = smoothstep(0.0, 0.12, vUv.y) * smoothstep(0.0, 0.12, 1.0 - vUv.y);
    float density = smoothstep(0.35, 0.74, strands * (0.45 + 0.75 * across)) * across * edge;
    if (density < 0.004) discard;

    vec3 dir = normalize(vWorldPos - cameraPosition);
    float toSun = max(dot(dir, uSunDir), 0.0) * smoothstep(-0.12, 0.04, uSunDir.y);
    float day = smoothstep(0.05, 0.4, uSkyHorizon.g);

    // Flat sky tones only: some streaks catch the light, others hang in shade
    vec3 pale = mix(mix(uSkyHorizon, uRidgeLight, 0.55), vec3(1.0, 0.99, 0.95), 0.5 * day);
    vec3 shade = mix(uSkyMid, uToneFar, 0.55);
    vec3 col = mix(pale, shade, step(0.5, fract(vSeed * 13.7)) * 0.8);
    col = mix(col, vec3(1.0, 0.86, 0.6), pow(toSun, 14.0) * 0.55);

    gl_FragColor = vec4(paintedOutput(col), density * 0.62);
  }
`

export function createCloudMaterial(): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: CLOUD_VERTEX_SHADER,
    fragmentShader: CLOUD_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
}
