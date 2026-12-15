import { CABIN_PALETTE, STATION_POSITIONS } from '@/scene/cabinConfig'
import { ContactShadowDecal } from '@/scene/objects/ContactShadowDecal'
import { RecoloredModel } from '@/scene/objects/RecoloredModel'

const TABLE_COLORS = {
  wood: '#593221',
}

const PLANT_COLORS = {
  wood: '#8c4e32',
  plant: '#2d5c42',
}

const BOOK_COLORS = {
  book1: '#8f302b',
  book2: '#2b5954',
  book3: '#c98821',
}

/** Center cabin coffee table styled with separated props: plant, books, glowing brass lantern & coffee cup. */
export function CenterTable() {
  return (
    <group name="kitchen-table" position={STATION_POSITIONS.centerTable}>
      <ContactShadowDecal position={[0, 0.015, 0]} scale={[1.22, 0.84]} opacity={0.46} />
      <RecoloredModel
        url="/models/furniture/center_table.glb"
        scale={[0.16, 0.22, 0.16]}
        materialColors={TABLE_COLORS}
        roughness={0.82}
        castShadow
        receiveShadow
      />

      {/* Home plant (left-back) */}
      <group position={[-0.3, 0.506, -0.13]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.24, 0.24]} opacity={0.44} />
        <RecoloredModel
          url="/models/furniture/plant_table.glb"
          scale={0.21}
          materialColors={PLANT_COLORS}
          roughness={0.85}
          castShadow
          receiveShadow
        />
      </group>

      {/* Ceramic coffee cup (left-front) */}
      <group position={[-0.28, 0.506, 0.13]} rotation={[0, 0.55, 0]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.14, 0.14]} opacity={0.42} />
        <RecoloredModel
          url="/models/furniture/coffee_cup.glb"
          scale={1.25}
          roughness={0.42}
          castShadow
        />
      </group>

      {/* Stacked field books (right-back, angled for visibility from chair) */}
      <group position={[0.24, 0.506, -0.14]} rotation={[0, -0.52, 0]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.26, 0.22]} opacity={0.45} />
        <RecoloredModel
          url="/models/furniture/table_books.glb"
          scale={0.145}
          materialColors={BOOK_COLORS}
          roughness={0.78}
          castShadow
          receiveShadow
        />
      </group>

      {/* Open-cage brass cabin lantern with warm glowing amber glass core (right-front) */}
      <group position={[0.24, 0.506, 0.12]}>
        <ContactShadowDecal position={[0, 0.002, 0]} scale={[0.2, 0.2]} opacity={0.46} />
        {/* Brass base */}
        <mesh position={[0, 0.012, 0]} castShadow>
          <cylinderGeometry args={[0.056, 0.064, 0.024, 16]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.65} />
        </mesh>
        {/* Warm glowing amber glass globe */}
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[0.04, 0.044, 0.1, 14]} />
          <meshStandardMaterial
            color="#ffd480"
            emissive="#ff9838"
            emissiveIntensity={1.55}
            roughness={0.25}
          />
        </mesh>
        {/* 4 brass guard rods */}
        {[0.785, 2.356, 3.927, 5.498].map((ang) => (
          <mesh
            key={ang}
            position={[Math.cos(ang) * 0.05, 0.076, Math.sin(ang) * 0.05]}
          >
            <cylinderGeometry args={[0.004, 0.004, 0.115, 6]} />
            <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.65} />
          </mesh>
        ))}
        {/* Peaked brass cap & carry ring */}
        <mesh position={[0, 0.145, 0]} castShadow>
          <coneGeometry args={[0.062, 0.042, 16]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.175, 0]}>
          <torusGeometry args={[0.022, 0.004, 8, 16]} />
          <meshStandardMaterial color={CABIN_PALETTE.brass} roughness={0.35} metalness={0.65} />
        </mesh>
      </group>
    </group>
  )
}
