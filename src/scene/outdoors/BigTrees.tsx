import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const PINE_A_COLORS = {
  woodBarkDark: '#3b261d',
  leafsDark: '#193229',
}

const PINE_B_COLORS = {
  woodBarkDark: '#37231a',
  leafsDark: '#1b362d',
}

const PINE_C_COLORS = {
  woodBarkDark: '#3b261d',
  leafsDark: '#162b25',
}

/**
 * Max 3 close hero trees on the right & back windows (Kenney Nature Kit GLBs)
 * recolored to deep Firewatch pine greens and cedar bark.
 */
export function BigTrees() {
  return (
    <group name="big-trees">
      {/* 1. Right window — Tall layered pine */}
      <RecoloredModel
        url="/models/nature/tree_pineTallA_detailed.glb"
        position={[14.5, -5.6, -3.2]}
        rotation={[0, 0.3, 0]}
        scale={6.2}
        materialColors={PINE_A_COLORS}
        roughness={0.94}
        flatShading
      />

      {/* 2. Right-back corner — Tall alpine fir */}
      <RecoloredModel
        url="/models/nature/tree_pineTallB_detailed.glb"
        position={[11.8, -5.6, 10.6]}
        rotation={[0, 1.1, 0]}
        scale={5.4}
        materialColors={PINE_B_COLORS}
        roughness={0.94}
        flatShading
      />

      {/* 3. Back window — Classic pine silhouette */}
      <RecoloredModel
        url="/models/nature/tree_pineDefaultA.glb"
        position={[-9.8, -5.6, 13.8]}
        rotation={[0, 0.6, 0.04]}
        scale={5.2}
        materialColors={PINE_C_COLORS}
        roughness={0.94}
        flatShading
      />
    </group>
  )
}
