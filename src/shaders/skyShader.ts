import * as THREE from 'three'

export const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // 3-stop Firewatch gradient: horizon -> mid-sky -> zenith
    vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
    sky = mix(sky, uZenithColor, smoothstep(0.22, 0.85, h));

    // Soft atmospheric solar glow when sun is near/above horizon
    vec3 sunDirNorm = normalize(uSunDir);
    float sunDot = max(dot(dir, sunDirNorm), 0.0);
    float sunVis = smoothstep(-0.22, 0.18, sunDirNorm.y);
    float wideGlow = pow(sunDot, 5.0) * 0.42 * sunVis;
    float tightGlow = pow(sunDot, 42.0) * 0.55 * sunVis;
    sky += uSunColor * (wideGlow + tightGlow);

    gl_FragColor = vec4(sky, 1.0);
  }
`

export function createSkyShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenithColor: { value: new THREE.Color('#4f3868') },
      uMidColor: { value: new THREE.Color('#ba5a47') },
      uHorizonColor: { value: new THREE.Color('#f2954b') },
      uSunColor: { value: new THREE.Color('#ff9d52') },
      uSunDir: { value: new THREE.Vector3(0.5, 0.3, -0.8) },
    },
  })
}
