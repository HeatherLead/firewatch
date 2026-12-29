import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import {
  BOARD_TILE,
  getBoardColor,
  getBoardNormal,
  getBoardRoughness,
  type BoardKind,
} from '@/scene/materials/woodSurfaces'

interface BoardPanelProps {
  kind: BoardKind
  size: [number, number, number]
  position: [number, number, number]
  /** Direction the boards run on level faces; walls always run horizontally */
  run?: 'x' | 'z'
  color?: string
  roughness?: number
  relief?: number
}

/** Box clad in boards. UVs come from room position, so boards line up across neighbouring panels. */
export function BoardPanel({ kind, size, position, run = 'x', color = '#ffffff', roughness = 1, relief = 0.5 }: BoardPanelProps) {
  const [w, h, d] = size
  const [px, py, pz] = position
  const geometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(w, h, d)
    const { position: pos, normal, uv } = geo.attributes
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + px
      const y = pos.getY(i) + py
      const z = pos.getZ(i) + pz
      let along = run === 'x' ? x : z
      let across = run === 'x' ? z : x
      if (Math.abs(normal.getY(i)) < 0.5) {
        along = Math.abs(normal.getX(i)) > 0.5 ? z : x
        across = y
      }
      uv.setXY(i, along / BOARD_TILE[0], across / BOARD_TILE[1])
    }
    return geo
  }, [w, h, d, px, py, pz, run])
  const normalScale = useMemo(() => new THREE.Vector2(relief, relief), [relief])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} castShadow receiveShadow>
      <meshStandardMaterial
        map={getBoardColor(kind)}
        normalMap={getBoardNormal()}
        normalScale={normalScale}
        roughnessMap={getBoardRoughness()}
        color={color}
        roughness={roughness}
      />
    </mesh>
  )
}
