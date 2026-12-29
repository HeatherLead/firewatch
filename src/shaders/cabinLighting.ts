import * as THREE from 'three'

/**
 * Indirect light for the cabin. A hemisphere light is the same everywhere, which reads as flat
 * and pitch dark in the corners. Inside the cabin walls it is replaced by daylight arriving
 * through the five window openings, a bounce term, corner occlusion and soft window reflections,
 * all analytic. Hemisphere sky color = daylight at the windows, ground color = bounce.
 *
 * Patches three's shared chunks, so import this module before anything renders.
 */
const CABIN_LIGHTING_PARS = /* glsl */ `
#if NUM_HEMI_LIGHTS > 0

  const vec3 CABIN_HALF = vec3(2.7, 1.375, 2.25);

  vec3 cabinPoint(vec3 viewPoint) {
    return cameraPosition + transpose(mat3(viewMatrix)) * viewPoint;
  }

  float insideCabin(vec3 p) {
    vec3 d = abs(p - vec3(0.0, 1.375, 0.0)) - CABIN_HALF;
    return 1.0 - step(0.075, max(d.x, max(d.y, d.z)));
  }

  float windowLight(vec3 p, vec3 n, vec3 center, vec3 inward, float area) {
    vec3 d = center - p;
    float d2 = dot(d, d);
    vec3 l = d * inversesqrt(d2);
    // Wrapped, because a window is a broad source and the opposite walls reflect
    return area * max(dot(n, l) * 0.72 + 0.28, 0.0) * max(dot(-l, inward), 0.0) / (3.14159 * d2 + area);
  }

  float cabinOcclusion(vec3 p, vec3 n) {
    vec3 gap = CABIN_HALF - abs(p - vec3(0.0, 1.375, 0.0));
    vec3 crease = exp(-max(gap, 0.0) / vec3(0.24, 0.2, 0.24)) * (1.0 - abs(n)) * 0.42;
    return (1.0 - crease.x) * (1.0 - crease.y) * (1.0 - crease.z);
  }

  vec3 cabinIrradiance(HemisphereLight hemi, vec3 p, vec3 n) {
    float w = windowLight(p, n, vec3(-1.72, 1.47, -2.25), vec3(0.0, 0.0, 1.0), 1.4)
            + windowLight(p, n, vec3( 1.53, 1.47, -2.25), vec3(0.0, 0.0, 1.0), 1.3)
            + windowLight(p, n, vec3(-2.7, 1.47, 0.35), vec3(1.0, 0.0, 0.0), 1.4)
            + windowLight(p, n, vec3( 2.7, 1.47, 0.19), vec3(-1.0, 0.0, 0.0), 1.9)
            + windowLight(p, n, vec3( 0.0, 1.47, 2.25), vec3(0.0, 0.0, -1.0), 2.1);
    // Light off the floor lifts the ceiling and the undersides
    float bounce = 1.0 - n.y * 0.25;
    return (hemi.skyColor * w * 4.2 + (hemi.skyColor * 0.46 + hemi.groundColor * 2.0) * bounce) * cabinOcclusion(p, n);
  }

  float windowGlint(vec3 p, vec3 r, vec3 center, vec3 inward, float halfWidth, float roughness) {
    float approach = dot(r, -inward);
    if (approach < 0.02) return 0.0;
    float t = dot(center - p, -inward) / approach;
    vec3 hit = p + r * t - center;
    vec2 q = vec2(abs(dot(hit, vec3(inward.z, 0.0, inward.x))), abs(hit.y));
    vec2 size = vec2(halfWidth, 0.44);
    float blur = 0.03 + roughness * roughness * t * 1.1;
    vec2 mask = 1.0 - smoothstep(size - blur, size + blur, q);
    return mask.x * mask.y * size.y / (size.y + blur * 0.6);
  }

  vec3 cabinReflection(HemisphereLight hemi, vec3 p, vec3 r, float roughness) {
    float w = windowGlint(p, r, vec3(-1.72, 1.47, -2.25), vec3(0.0, 0.0, 1.0), 0.75, roughness)
            + windowGlint(p, r, vec3( 1.53, 1.47, -2.25), vec3(0.0, 0.0, 1.0), 0.7, roughness)
            + windowGlint(p, r, vec3(-2.7, 1.47, 0.35), vec3(1.0, 0.0, 0.0), 0.75, roughness)
            + windowGlint(p, r, vec3( 2.7, 1.47, 0.19), vec3(-1.0, 0.0, 0.0), 1.0, roughness)
            + windowGlint(p, r, vec3( 0.0, 1.47, 2.25), vec3(0.0, 0.0, -1.0), 1.15, roughness);
    return hemi.skyColor * w * 1.5 + (hemi.skyColor * 0.12 + hemi.groundColor * 0.5) * (0.8 - r.y * 0.2);
  }

#endif
`

const HEMI_LINE = 'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );'

const CABIN_DIFFUSE = /* glsl */ `
      vec3 cabinP = cabinPoint(geometryPosition);
      irradiance += mix(
        getHemisphereLightIrradiance(hemisphereLights[ i ], geometryNormal),
        cabinIrradiance(hemisphereLights[ i ], cabinP, inverseTransformDirection(geometryNormal, viewMatrix)),
        insideCabin(cabinP));
`

const CABIN_SPECULAR = /* glsl */ `
#if NUM_HEMI_LIGHTS > 0 && defined( RE_IndirectSpecular )
  {
    vec3 cabinQ = cabinPoint(geometryPosition);
    if (insideCabin(cabinQ) > 0.5) {
      vec3 cabinR = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix);
      radiance += cabinReflection(hemisphereLights[ 0 ], cabinQ, cabinR, material.roughness);
    }
  }
#endif
`

const chunks = THREE.ShaderChunk as Record<string, string>
if (!chunks.lights_pars_begin.includes('cabinIrradiance')) {
  if (chunks.lights_fragment_begin.includes(HEMI_LINE)) {
    chunks.lights_pars_begin += CABIN_LIGHTING_PARS
    chunks.lights_fragment_begin = chunks.lights_fragment_begin.replace(HEMI_LINE, CABIN_DIFFUSE) + CABIN_SPECULAR
  } else {
    console.warn('cabinLighting: three changed lights_fragment_begin, falling back to flat hemisphere light')
  }
}

/** Sun or moon beam through the front windows; written by SceneLighting, read by SunShafts. */
export const BEAM_UNIFORMS = {
  uBeamDir: { value: new THREE.Vector3(0, 0.3, -1) },
  uBeamColor: { value: new THREE.Color() },
  uBeamTime: { value: 0 },
}

/**
 * GLSL shared by the shafts and the dust in them. `beamThrough(p)`: 1 where a point is lit
 * through a pane of one of the two front windows, 0 in the shadow of wall, sash or muntin.
 */
export const BEAM_GLSL = /* glsl */ `
  uniform vec3 uBeamDir;
  uniform vec3 uBeamColor;
  const float WINDOW_Z = -2.29;

  vec2 windowHit(vec3 p) {
    return p.xy + uBeamDir.xy * ((WINDOW_Z - p.z) / uBeamDir.z);
  }

  float pane(float v, float count) {
    float f = abs(fract(v * count) - 0.5) * 2.0;
    return 1.0 - smoothstep(0.84, 0.98, f);
  }

  float beamThrough(vec3 p) {
    vec2 h = windowHit(p);
    float y = (h.y - 1.06) / 0.82;
    if (y < 0.0 || y > 1.0) return 0.0;
    // Left half of the desk window is glazed, its right half stands open
    float glazed = (h.x + 2.47) / 0.71;
    if (glazed > 0.0 && glazed < 1.0) return pane(glazed, 2.0) * pane(y, 4.0);
    if (h.x > -1.685 && h.x < -0.97) return 1.0;
    float far = (h.x - 0.83) / 1.4;
    if (far > 0.0 && far < 1.0) return pane(far, 4.0) * pane(y, 4.0);
    return 0.0;
  }
`
