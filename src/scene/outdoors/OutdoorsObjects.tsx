import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const POLE_POSITIONS: Array<[number, number, number]> = [
  [8.2, -5.8, -14.5],
  [14.2, -6.5, -24.5],
  [21.0, -7.1, -35.0],
]

const WATER_STREAKS = [
  { x: -0.45, phase: 0.0, speed: 0.72, w: 0.24 },
  { x: 0.05, phase: 0.33, speed: 0.85, w: 0.34 },
  { x: 0.48, phase: 0.66, speed: 0.76, w: 0.22 },
  { x: -0.18, phase: 0.5, speed: 0.9, w: 0.2 },
]

const MIST_PUFFS = [
  { x: -0.7, z: 0.3, phase: 0.0, scale: 0.7 },
  { x: 0.0, z: 0.45, phase: 0.35, scale: 0.9 },
  { x: 0.65, z: 0.25, phase: 0.7, scale: 0.75 },
]

/**
 * Random Firewatch outdoor landmarks:
 * - Animated cascading cliff waterfall + plunge mist (front-right valley)
 * - Wooden utility poles with connecting powerlines
 * - Valley rock outcrops
 */
export function OutdoorsObjects() {
  const streaksRef = useRef<THREE.Group>(null)
  const mistRef = useRef<THREE.Group>(null)

  const cables = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0)
    const dir = new THREE.Vector3()
    const quat = new THREE.Quaternion()

    return POLE_POSITIONS.slice(0, -1).map((a, idx) => {
      const b = POLE_POSITIONS[idx + 1]
      const ax = a[0]
      const ay = a[1] + 2.85
      const az = a[2]
      const bx = b[0]
      const by = b[1] + 2.85
      const bz = b[2]

      dir.set(bx - ax, by - ay, bz - az)
      const length = dir.length()
      dir.normalize()
      quat.setFromUnitVectors(up, dir)
      const euler = new THREE.Euler().setFromQuaternion(quat)

      return {
        mid: [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2] as [number, number, number],
        length,
        rotation: [euler.x, euler.y, euler.z] as [number, number, number],
      }
    })
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (streaksRef.current) {
      for (let i = 0; i < WATER_STREAKS.length; i++) {
        const mesh = streaksRef.current.children[i]
        const spec = WATER_STREAKS[i]
        if (!mesh || !spec) continue
        const fall = (t * spec.speed + spec.phase) % 1
        mesh.position.y = THREE.MathUtils.lerp(4.6, -2.2, fall)
        mesh.scale.y = 0.7 + Math.sin(fall * Math.PI) * 0.65
      }
    }

    if (mistRef.current) {
      for (let i = 0; i < MIST_PUFFS.length; i++) {
        const puff = mistRef.current.children[i]
        const spec = MIST_PUFFS[i]
        if (!puff || !spec) continue
        const life = (t * 0.45 + spec.phase) % 1
        puff.position.y = -2.4 + life * 1.3
        puff.scale.setScalar(spec.scale * (0.75 + Math.sin(life * Math.PI) * 0.55))
      }
    }
  })

  return (
    <group name="outdoors-objects">
      {/* 1. Cascading Cliff Waterfall in Front-Right Valley */}
      <group name="valley-waterfall" position={[18.5, -5.0, -40]} rotation={[0, -0.45, 0]}>
        {/* Flanking dark cliff rock walls */}
        <mesh position={[-2.6, 1.4, -0.4]} rotation={[0, 0.2, 0.12]}>
          <dodecahedronGeometry args={[3.4, 0]} />
          <meshLambertMaterial color="#2b2430" flatShading />
        </mesh>
        <mesh position={[2.5, 1.1, -0.3]} rotation={[0.1, -0.3, -0.1]}>
          <dodecahedronGeometry args={[3.2, 0]} />
          <meshLambertMaterial color="#27212c" flatShading />
        </mesh>
        <mesh position={[0, 1.8, -1.6]}>
          <boxGeometry args={[4.6, 7.2, 2.2]} />
          <meshLambertMaterial color="#241e29" flatShading />
        </mesh>

        {/* Main waterfall ribbon */}
        <mesh position={[0, 1.4, 0.08]} rotation={[-0.1, 0, 0]}>
          <planeGeometry args={[1.65, 7.6]} />
          <meshBasicMaterial color="#9fc7db" transparent opacity={0.72} />
        </mesh>

        {/* Animated falling foam streaks */}
        <group ref={streaksRef} position={[0, 0, 0.16]} rotation={[-0.1, 0, 0]}>
          {WATER_STREAKS.map((s, idx) => (
            <mesh key={idx} position={[s.x, 1.5, 0]}>
              <planeGeometry args={[s.w, 1.7]} />
              <meshBasicMaterial color="#e8f6ff" transparent opacity={0.68} />
            </mesh>
          ))}
        </group>

        {/* Plunge pool & animated mist puffs */}
        <mesh position={[0, -2.75, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.6, 14]} />
          <meshBasicMaterial color="#9ec3d6" transparent opacity={0.55} />
        </mesh>
        <group ref={mistRef} position={[0, 0, 1.0]}>
          {MIST_PUFFS.map((p, idx) => (
            <mesh key={idx} position={[p.x, -2.3, p.z]}>
              <icosahedronGeometry args={[0.75, 0]} />
              <meshBasicMaterial color="#e4eff7" transparent opacity={0.38} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 2. Utility Poles & Powerlines running down the valley */}
      <group name="utility-poles">
        {POLE_POSITIONS.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.07, 0.11, 3.2, 6]} />
              <meshLambertMaterial color="#2c1d18" />
            </mesh>
            <mesh position={[0, 2.85, 0]}>
              <boxGeometry args={[0.85, 0.07, 0.07]} />
              <meshLambertMaterial color="#2c1d18" />
            </mesh>
          </group>
        ))}
        {cables.map((c, idx) => (
          <mesh key={idx} position={c.mid} rotation={c.rotation}>
            <cylinderGeometry args={[0.018, 0.018, c.length, 4]} />
            <meshBasicMaterial color="#241a22" />
          </mesh>
        ))}
      </group>

      {/* 3. Valley Rock Outcrops */}
      {[
        { pos: [-5.5, -7.8, -18] as [number, number, number], size: 1.5 },
        { pos: [6.0, -7.9, -29] as [number, number, number], size: 2.0 },
        { pos: [-18.0, -7.2, -32] as [number, number, number], size: 2.4 },
      ].map((rock, idx) => (
        <mesh key={idx} position={rock.pos}>
          <dodecahedronGeometry args={[rock.size, 0]} />
          <meshLambertMaterial color="#2d2630" flatShading />
        </mesh>
      ))}
    </group>
  )
}
