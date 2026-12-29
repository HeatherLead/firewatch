import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { seededRandom } from '@/scene/outdoors/outdoorUtils'
import { BEAM_GLSL, BEAM_UNIFORMS } from '@/shaders/cabinLighting'

const ROOM: [number, number, number] = [5.38, 2.7, 4.48]
const MOTE_COUNT = 260

const SHAFT_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
  }
`

const SHAFT_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  ${BEAM_GLSL}
  const int STEPS = 12;

  void main() {
    vec3 ray = vWorldPos - cameraPosition;
    float end = length(ray);
    vec3 dir = ray / end;
    // The desk stops the beam; everything else is low enough to ignore
    if (dir.y < 0.0) {
      float t = (0.728 - cameraPosition.y) / dir.y;
      vec3 d = cameraPosition + dir * t;
      if (t > 0.0 && d.x < -1.02 && d.z < -1.63) end = min(end, t);
    }
    // Only march the stretch that can lie inside the beam: both limits are linear along the ray
    float start = 0.0;
    vec2 h0 = windowHit(cameraPosition);
    vec2 slope = windowHit(cameraPosition + dir) - h0;
    vec2 a = (vec2(-2.48, 1.05) - h0) / slope;
    vec2 b = (vec2(2.24, 1.89) - h0) / slope;
    start = max(start, max(min(a.x, b.x), min(a.y, b.y)));
    end = min(end, min(max(a.x, b.x), max(a.y, b.y)));
    if (end <= start) discard;
    float stride = (end - start) / float(STEPS);

    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float lit = 0.0;
    for (int i = 0; i < STEPS; i++) {
      lit += beamThrough(cameraPosition + dir * (start + stride * (float(i) + jitter)));
    }
    float depth = lit * stride;
    // Dust scatters forward: beams glow most when we look up toward the sun
    float toward = max(dot(dir, uBeamDir), 0.0);
    float phase = 0.55 + 0.75 * toward * toward;
    gl_FragColor = vec4(uBeamColor * (1.0 - exp(-depth * 0.16)) * phase * 0.12, 1.0);
  }
`

const MOTE_VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  uniform float uBeamTime;
  varying float vGlow;
  ${BEAM_GLSL}
  void main() {
    vec3 p = position;
    p += vec3(sin(uBeamTime * 0.11 + aSeed * 40.0), sin(uBeamTime * 0.07 + aSeed * 71.0), cos(uBeamTime * 0.09 + aSeed * 23.0)) * 0.16;
    vGlow = beamThrough(p) * (0.45 + 0.55 * sin(uBeamTime * (0.5 + aSeed) + aSeed * 90.0));
    vec4 viewPos = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * viewPos;
    gl_PointSize = clamp((3.0 + aSeed * 3.0) / -viewPos.z, 1.0, 5.0);
  }
`

const MOTE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBeamColor;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = (1.0 - smoothstep(0.2, 1.0, d)) * max(vGlow, 0.0);
    if (a < 0.02) discard;
    gl_FragColor = vec4(uBeamColor * a * 0.3, 1.0);
  }
`

/** Sun or moon beams falling through the front windows, with dust drifting in them. */
export function SunShafts() {
  const shafts = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: BEAM_UNIFORMS,
        vertexShader: SHAFT_VERTEX_SHADER,
        fragmentShader: SHAFT_FRAGMENT_SHADER,
        side: THREE.BackSide,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const motes = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: BEAM_UNIFORMS,
        vertexShader: MOTE_VERTEX_SHADER,
        fragmentShader: MOTE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const moteGeometry = useMemo(() => {
    const positions = new Float32Array(MOTE_COUNT * 3)
    const seeds = new Float32Array(MOTE_COUNT)
    for (let i = 0; i < MOTE_COUNT; i++) {
      const r = (n: number) => seededRandom(i * 5.7 + n)
      positions.set([(r(0) - 0.5) * 5, 0.2 + r(1) * 2, -2.1 + r(2) * 4], i * 3)
      seeds[i] = r(3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    return geo
  }, [])

  useEffect(
    () => () => {
      shafts.dispose()
      motes.dispose()
      moteGeometry.dispose()
    },
    [shafts, motes, moteGeometry],
  )

  return (
    <group name="sun-shafts">
      <mesh material={shafts} position={[0, 1.36, 0]} renderOrder={30} raycast={() => undefined}>
        <boxGeometry args={ROOM} />
      </mesh>
      <points geometry={moteGeometry} material={motes} frustumCulled={false} renderOrder={31} raycast={() => undefined} />
    </group>
  )
}
