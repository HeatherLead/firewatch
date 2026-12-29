import { useMemo } from 'react'
import { getContactShadowTexture } from '@/scene/materials/cabinTextures'

interface ContactShadowDecalProps {
  position?: [number, number, number]
  scale?: [number, number]
  opacity?: number
}

/**
 * Lightweight radial alpha-gradient decal grounding props on wood/desk surfaces
 * without incurring additional real-time shadow maps.
 */
export function ContactShadowDecal({
  position = [0, 0.002, 0],
  scale = [0.24, 0.24],
  opacity = 0.72,
}: ContactShadowDecalProps) {
  const map = useMemo(() => getContactShadowTexture(), [])

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={scale} />
      <meshBasicMaterial
        map={map}
        transparent
        opacity={opacity}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  )
}
