import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CABIN_DIMS, CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { InteractiveWrapper } from '@/scene/objects/InteractiveWrapper'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

const LAMP_COLORS = {
  metal: CABIN_PALETTE.brass,
  lamp: '#f4d9a6',
}

/**
 * Interactive desk lamp (Kenney Furniture Kit) with always-mounted PointLight
 * and damped warm shade glow so shaders never recompile mid-session.
 */
export function DeskLamp() {
  const lampOn = usePortfolioStore((s) => s.lampOn)
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp)

  const pointLightRef = useRef<THREE.PointLight>(null)
  const shadeMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const glowRef = useRef(0)

  const handleModelReady = useCallback((root: THREE.Group) => {
    shadeMatRef.current = null
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial && m.name === 'lamp') {
          m.emissive.set('#ff9f43')
          m.emissiveIntensity = 0.08
          shadeMatRef.current = m
        }
      }
    })
  }, [])

  useFrame((_, delta) => {
    const targetGlow = lampOn ? 1 : 0
    glowRef.current = THREE.MathUtils.damp(glowRef.current, targetGlow, 7.5, delta)

    if (pointLightRef.current) {
      pointLightRef.current.intensity = glowRef.current * 2.85
    }
    if (shadeMatRef.current) {
      shadeMatRef.current.emissiveIntensity = 0.08 + glowRef.current * 1.45
    }
  })

  return (
    <group
      name="station-desk-lamp"
      position={STATION_POSITIONS.deskLamp}
      rotation={[0, -0.55, 0]}
      scale={CABIN_DIMS.propScale}
    >
      {/* Always-mounted PointLight beneath shade */}
      <pointLight
        ref={pointLightRef}
        position={[-0.08, 0.28, 0.1]}
        color="#ffaa4c"
        intensity={0}
        distance={5.4}
        decay={1.5}
      />

      <InteractiveWrapper
        target="lamp"
        label={lampOn ? 'Turn Lamp Off' : 'Turn Lamp On'}
        alwaysInteractive
        onActivate={toggleLamp}
      >
        <ContactShadowDecal position={[0, 0.001, 0]} scale={[0.34, 0.34]} opacity={0.55} />
        <RecoloredModel
          url="/models/furniture/lamp_table.glb"
          scale={0.135}
          materialColors={LAMP_COLORS}
          roughness={0.52}
          metalness={0.32}
          castShadow
          receiveShadow
          onReady={handleModelReady}
        />
      </InteractiveWrapper>
    </group>
  )
}
