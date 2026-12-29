import * as THREE from 'three'
import { createAtmosphereMaterial } from '@/shaders/atmosphere'

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uMoonDir;
  uniform float uMoonOpacity;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = max(dir.y, 0.0);
    vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.1, 0.4, h));
    sky = mix(sky, uSkyZenith, smoothstep(0.32, 0.85, h));

    // Angular distance from the sun in degrees drives every part of it
    float sunAngle = degrees(acos(clamp(dot(dir, uSunDir), -1.0, 1.0)));
    float sunUp = smoothstep(-0.12, 0.04, uSunDir.y);
    float lowSun = 1.0 - smoothstep(0.1, 0.6, uSunDir.y);

    // Faint high haze behind the cloud streaks
    vec2 uv = dir.xz / (h + 0.2);
    float drift = uTime * 0.0011;
    float shape = texture2D(uNoise, uv * vec2(0.09, 0.2) + vec2(drift, 0.0)).r * 0.72
                + texture2D(uNoise, uv * vec2(0.3, 0.58) - vec2(drift * 0.6, 0.0)).g * 0.28;
    float streaks = smoothstep(0.5, 0.74, shape) * smoothstep(0.16, 0.28, h) * (1.0 - smoothstep(0.55, 0.9, h));
    float cloud = streaks * 0.35;
    vec3 cloudCol = mix(uSkyHorizon, uRidgeLight, 0.3);
    sky = mix(sky, cloudCol, cloud);

    // Scattered light falls off smoothly from the disc: no rim, no ring
    vec3 warm = mix(uSunColor, uSkyHorizon, 0.45);
    float wide = exp(-sunAngle / 17.0) * mix(0.25, 0.85, lowSun);
    float corona = exp(-sunAngle / 4.6);
    sky = mix(sky, warm, wide * sunUp);
    sky = mix(sky, mix(warm, vec3(1.0, 0.83, 0.5), 0.75), corona * 0.8 * sunUp);
    // Thin cloud catches the light near the sun
    sky = mix(sky, vec3(1.0, 0.84, 0.52), cloud * exp(-sunAngle / 8.0) * 0.45 * sunUp);

    vec3 color = paintedOutput(sky);

    // The disc itself is far brighter than the palette: it goes straight to HDR so it burns out
    // and blooms, with a soft limb and deeper color toward the thicker air at its lower edge
    float radius = mix(1.0, 1.35, lowSun);
    float disc = 1.0 - smoothstep(radius * 0.72, radius * 1.12, sunAngle);
    float lowerLimb = smoothstep(0.6, -1.0, degrees(asin(clamp(dir.y, -1.0, 1.0)) - asin(uSunDir.y)) / radius);
    vec3 discCol = mix(vec3(1.0, 0.9, 0.66), mix(uSunColor, vec3(1.0, 0.8, 0.45), 0.5), lowerLimb * lowSun * 0.7);
    float veil = 1.0 - cloud * 0.5;
    color += discCol * (disc * 5.0 * veil + exp(-sunAngle / 1.7) * 0.9) * sunUp;

    float moonAngle = degrees(acos(clamp(dot(dir, uMoonDir), -1.0, 1.0)));
    float moon = 1.0 - smoothstep(1.2, 1.32, moonAngle);
    float maria = smoothstep(0.42, 0.6, texture2D(uNoise, (dir.xy - uMoonDir.xy) * 5.0 + 0.3).r);
    color += vec3(0.8, 0.88, 1.0) * (moon * mix(1.0, 0.6, maria) + exp(-moonAngle / 3.5) * 0.09) * uMoonOpacity;

    gl_FragColor = vec4(color, 1.0);
  }
`

export function createSkyShaderMaterial(): THREE.ShaderMaterial {
  return createAtmosphereMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
  })
}
