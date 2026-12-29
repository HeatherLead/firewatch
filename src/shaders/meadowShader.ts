import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

/** Shared by the ground and the grass on it, so the blades grow out of matching color. */
const MEADOW_GLSL = /* glsl */ `
  vec3 meadowColor(vec3 worldPos, vec3 normal) {
    vec2 p = vec2(worldPos.x, worldPos.y * 2.4);
    float broad = texture2D(uNoise, p * 0.013 + 0.2).r;
    float patches = texture2D(uNoise, p * 0.034).r;
    vec3 shade = atmosphereTone(0.4);
    vec3 grass = mix(atmosphereTone(0.56), uRidgeLight, 0.1);
    vec3 sunlit = mix(atmosphereTone(0.62), uRidgeLight, 0.36);
    float light = dot(normal, uKeyDir) + (broad - 0.5) * 0.45;
    vec3 col = mix(shade, grass, smoothstep(0.34, 0.62, light));
    col = mix(col, sunlit, smoothstep(0.6, 0.92, light) * 0.65);
    // Drier and lusher growth in patches
    return mix(col, mix(shade, grass, 0.35), smoothstep(0.52, 0.64, patches) * 0.45);
  }
`

const GROUND_VERTEX_SHADER = /* glsl */ `
  attribute float aBank;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vBank;
  void main() {
    vBank = aBank;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normal;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const GROUND_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vBank; // degrees from the water's edge
  ${MEADOW_GLSL}
  void main() {
    vec3 col = meadowColor(vWorldPos, normalize(vWorldNormal));
    // Short upright brush strokes: grass too small to be worth geometry
    float strokes = texture2D(uNoise, vec2(vWorldPos.x * 0.21, vWorldPos.y * 0.13)).g;
    col = mix(col, atmosphereTone(0.38), smoothstep(0.5, 0.7, strokes) * 0.1);
    // Bare gravel along the water, ragged where the turf ends
    float ragged = vBank + (texture2D(uNoise, vWorldPos.xy * 0.16).g - 0.5) * 1.6;
    vec3 gravel = mix(uRock, uRidgeLight, 0.35);
    col = mix(gravel, col, smoothstep(0.15, 0.5, ragged));
    col = mix(mix(uRock, uToneNear, 0.45), col, smoothstep(0.0, 0.16, vBank));
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, 0.45)), 1.0);
  }
`

const GRASS_VERTEX_SHADER = /* glsl */ `
  attribute vec4 aRoot;   // xyz foot, w size
  attribute vec4 aGround; // xyz slope normal, w random
  varying vec3 vWorldPos;
  varying vec3 vRoot;
  varying vec3 vGround;
  varying float vRandom;
  varying float vHeight;
  void main() {
    vRoot = aRoot.xyz;
    vGround = aGround.xyz;
    vRandom = aGround.w;
    vHeight = position.y;
    // Gusts roll across the hillside from the left
    float gust = textureLod(uNoise, vec2(aRoot.x * 0.012 - uTime * 0.035, aRoot.y * 0.03), 0.0).r - 0.42;
    float sway = gust * 1.5 + sin(uTime * 2.1 + aGround.w * 40.0) * 0.06;
    float across = position.x * (aGround.w > 0.5 ? 1.0 : -1.0) + sway * position.y * position.y;
    vec3 side = normalize(vec3(-aRoot.z, 0.0, aRoot.x));
    vec3 p = aRoot.xyz + side * across * aRoot.w + vec3(0.0, position.y * aRoot.w, 0.0);
    vWorldPos = p;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`

const GRASS_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vRoot;
  varying vec3 vGround;
  varying float vRandom;
  varying float vHeight;
  ${MEADOW_GLSL}
  void main() {
    vec3 ground = meadowColor(vRoot, vGround);
    vec3 foot = mix(ground, atmosphereTone(0.36), 0.22);
    vec3 tip = mix(ground, uRidgeLight, 0.04 + vRandom * 0.1);
    vec3 col = mix(foot, tip, smoothstep(0.0, 0.8, vHeight));
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, 0.45)), 1.0);
  }
`

export function createMeadowMaterial(): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: GROUND_VERTEX_SHADER,
    fragmentShader: GROUND_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  })
}

/** For the instanced tufts of buildGrassGeometry(). */
export function createGrassMaterial(): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: `uniform float uTime;\nuniform sampler2D uNoise;\n${GRASS_VERTEX_SHADER}`,
    fragmentShader: GRASS_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  })
}
