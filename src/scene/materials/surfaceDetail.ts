import * as THREE from 'three'
import { getDetailTexture } from '@/scene/materials/woodSurfaces'

type Surface = 'wood' | 'cloth'

/** Tile sizes in meters per repeat and how strongly the pattern shows */
const SURFACES: Record<Surface, { scale: [number, number]; channel: 'r' | 'g'; strength: number }> = {
  wood: { scale: [0.9, 0.34], channel: 'r', strength: 0.4 },
  cloth: { scale: [0.16, 0.16], channel: 'g', strength: 0.26 },
}

function surfaceOf(name: string): Surface | null {
  if (/wood|brown/i.test(name)) return 'wood'
  if (/carpet|sheets|red|orange/i.test(name)) return 'cloth'
  return null
}

/**
 * Gives untextured kit furniture wood grain or a woven surface, chosen by material name and
 * projected along each face in real-world size so every model matches regardless of its scale.
 */
export function applySurfaceDetail(material: THREE.MeshStandardMaterial): void {
  const surface = surfaceOf(material.name)
  if (!surface || material.map) return
  const { scale, channel, strength } = SURFACES[surface]
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: getDetailTexture() }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDetailPos;\nvarying vec3 vDetailNormal;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 detailScale = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vDetailPos = position * detailScale;
        vDetailNormal = normal / detailScale;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;\nvarying vec3 vDetailPos;\nvarying vec3 vDetailNormal;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 detailAxis = abs(vDetailNormal);
        vec2 detailUv = detailAxis.y > max(detailAxis.x, detailAxis.z) ? vDetailPos.xz
                      : detailAxis.x > detailAxis.z ? vDetailPos.zy : vDetailPos.xy;
        float detail = texture2D(uDetail, detailUv / vec2(${scale[0]}, ${scale[1]})).${channel};
        diffuseColor.rgb *= 1.0 + (0.5 - detail) * ${strength.toFixed(2)};`,
      )
  }
  material.customProgramCacheKey = () => `detail-${surface}`
}
