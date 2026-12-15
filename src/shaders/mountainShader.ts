import * as THREE from 'three'

export const MOUNTAIN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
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
  uniform float uLayerDepth; // 0.0 = near range, 0.5 = mid range, 1.0 = far range
  uniform float uDetailStrength;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    float sunVis = smoothstep(-0.15, 0.2, sunDir.y);

    // Firewatch painterly layered silhouettes: deep cool shadow face, warm rim facet, pine base
    float ndl = dot(n, sunDir);
    float lightBand = smoothstep(-0.35, 0.35, ndl);
    float highlightBand = smoothstep(0.18, 0.72, ndl) * sunVis;
    float ridgeRim = smoothstep(2.0, 14.0, vWorldPos.y) * (1.0 - uLayerDepth * 0.35);

    float forestMask = (1.0 - smoothstep(-3.0, 4.5, vWorldPos.y)) * (1.0 - uLayerDepth * 0.78);
    vec3 rockTone = mix(uShadowColor, uBaseColor, lightBand * 0.72);
    rockTone = mix(rockTone, uSunlitColor, max(highlightBand * uDetailStrength * 0.65, ridgeRim * 0.22));
    vec3 col = mix(rockTone, uForestColor, forestMask * 0.65);

    // Distance atmospheric perspective: near ridges stay rich dark teal/plum, far ranges glow into horizon mist
    float valleyMist = 1.0 - smoothstep(-8.2, 0.5 + uLayerDepth * 6.5, vWorldPos.y);
    float dist = length(vWorldPos.xz);
    float aerialHaze = smoothstep(46.0, 138.0, dist) * (0.14 + uLayerDepth * 0.62);
    float totalHaze = clamp(max(aerialHaze, valleyMist * (0.22 + uLayerDepth * 0.42)), 0.0, 0.84);

    col = mix(col, uMistColor, totalHaze);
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
      uBaseColor: { value: new THREE.Color('#5a3548') },
      uSunlitColor: { value: new THREE.Color('#c86b52') },
      uShadowColor: { value: new THREE.Color('#2d1f38') },
      uForestColor: { value: new THREE.Color('#253133') },
      uMistColor: { value: new THREE.Color('#ce6844') },
      uLayerDepth: { value: layerDepth },
      uDetailStrength: { value: detailStrength },
    },
  })
}
