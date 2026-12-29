import * as THREE from 'three'
import { ATLAS_COLUMNS, ATLAS_ROWS } from '@/shaders/animalArt'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'
import { TREE_VARIANTS, TREELINE_FILL } from '@/shaders/treeArt'

/** Anti-aliased cutout: feeds MSAA coverage in high quality, plain cutout without MSAA. */
const CUTOUT_GLSL = /* glsl */ `
  float cutout(float alpha) {
    float a = clamp((alpha - 0.42) / max(fwidth(alpha), 0.001) + 0.5, 0.0, 1.0);
    if (a < 0.02) discard;
    return a;
  }
`

const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec2 vAtlasUv;
  varying vec3 vWorldPos;
  varying float vDist;
  varying float vVariation;

  void main() {
    vUv = uv;
    vec3 anchor = (modelMatrix * instanceMatrix[3]).xyz;
    vVariation = fract(sin(dot(anchor.xz, vec2(12.9898, 78.233))) * 43758.5453);
    float variant = floor(vVariation * ${TREE_VARIANTS}.0);
    vAtlasUv = vec2((uv.x + variant) / ${TREE_VARIANTS}.0, uv.y);
    vDist = length(anchor.xz);
    vec3 p = position;
    p.x += sin(uTime * 1.1 + anchor.x * 0.42 + anchor.z * 0.31) * 0.018 * uv.y * uv.y;
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uDepthRange;
  uniform vec2 uDistRange;
  varying vec2 vUv;
  varying vec2 vAtlasUv;
  varying vec3 vWorldPos;
  varying float vDist;
  varying float vVariation;
  ${CUTOUT_GLSL}

  void main() {
    float alpha = cutout(texture2D(uMap, vAtlasUv).a);
    float depth = mix(uDepthRange.x, uDepthRange.y, smoothstep(uDistRange.x, uDistRange.y, vDist));
    vec3 col = atmosphereTone(depth + (vVariation - 0.5) * 0.04);
    col = mix(col, atmosphereTone(depth + 0.16), (1.0 - smoothstep(0.0, 0.55, vUv.y)) * 0.55);
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, depth)), alpha);
  }
`

const TREELINE_VERTEX_SHADER = /* glsl */ `
  attribute float aTone;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vTone;

  void main() {
    vUv = uv;
    vTone = aTone;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const TREELINE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vTone;
  ${CUTOUT_GLSL}

  void main() {
    float alpha = cutout(texture2D(uMap, vUv).a);
    // Flat silhouette on top, dissolving into valley haze where the next row begins
    vec3 col = atmosphereTone(vTone);
    float haze = 1.0 - smoothstep(0.02, ${(TREELINE_FILL + 0.3).toFixed(2)}, vUv.y);
    col = mix(col, atmosphereTone(vTone + 0.14), haze * 0.5);
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, vTone)), alpha);
  }
`

/** For an InstancedMesh of 1x1 planes; tone runs across `distRange` meters from the tower. */
export function createTreeCardMaterial(
  map: THREE.Texture,
  depthRange: [number, number],
  distRange: [number, number],
): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: CARD_VERTEX_SHADER,
    fragmentShader: CARD_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: {
      uMap: { value: map },
      uDepthRange: { value: new THREE.Vector2(...depthRange) },
      uDistRange: { value: new THREE.Vector2(...distRange) },
    },
  })
}

const SPRITE_VERTEX_SHADER = /* glsl */ `
  attribute vec2 aSprite; // atlas column, row from the top
  varying vec2 vAtlasUv;
  varying vec3 vWorldPos;
  void main() {
    vAtlasUv = vec2((uv.x + aSprite.x) / ${ATLAS_COLUMNS}.0, 1.0 - (1.0 - uv.y + aSprite.y) / ${ATLAS_ROWS}.0);
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const SPRITE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vAtlasUv;
  varying vec3 vWorldPos;
  ${CUTOUT_GLSL}
  void main() {
    vec4 tex = texture2D(uMap, vAtlasUv);
    float alpha = cutout(tex.a);
    vec3 coat = mix(uToneForeground, uToneNear, 0.45);
    vec3 col = mix(coat, mix(uRock, uRidgeLight, 0.3), smoothstep(0.1, 0.9, tex.r) * 0.16);
    gl_FragColor = vec4(paintedOutput(sunHaze(col, vWorldPos, 0.25)), alpha);
  }
`

/** Near-flat animal silhouettes from the animalArt.ts sheet; needs an instanced `aSprite` attribute. */
export function createSpriteMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: SPRITE_VERTEX_SHADER,
    fragmentShader: SPRITE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { uMap: { value: map } },
  })
}

export function createTreelineMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: TREELINE_VERTEX_SHADER,
    fragmentShader: TREELINE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { uMap: { value: map } },
  })
}
