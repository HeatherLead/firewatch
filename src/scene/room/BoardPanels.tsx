import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  BOARD_TILE,
  getBoardColor,
  getBoardNormal,
  getBoardRoughness,
  type BoardKind,
} from '@/scene/materials/woodSurfaces'

export interface Panel {
  size: [number, number, number]
  position: [number, number, number]
}

interface BoardPanelsProps {
  kind: BoardKind
  /** Boxes sharing one finish; must be a stable reference */
  panels: Panel[]
  /** Direction the boards run on level faces; walls always run horizontally */
  run?: 'x' | 'z'
  color?: string
  roughness?: number
  relief?: number
}

function buildPanel({ size, position: [px, py, pz] }: Panel, run: 'x' | 'z'): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(...size).translate(px, py, pz)
  const { position: pos, normal, uv } = geo.attributes
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    let along = run === 'x' ? x : z
    let across = run === 'x' ? z : x
    if (Math.abs(normal.getY(i)) < 0.5) {
      along = Math.abs(normal.getX(i)) > 0.5 ? z : x
      across = y
    }
    uv.setXY(i, along / BOARD_TILE[0], across / BOARD_TILE[1])
  }
  return geo
}

/**
 * Boxes clad in boards, drawn in one call. UVs come from room position, so boards line up across
 * neighbouring panels.
 */
export function BoardPanels({ kind, panels, run = 'x', color = '#ffffff', roughness = 1, relief = 0.5 }: BoardPanelsProps) {
  const geometry = useMemo(() => {
    const parts = panels.map((panel) => buildPanel(panel, run))
    const merged = mergeGeometries(parts)
    for (const part of parts) part.dispose()
    return merged
  }, [panels, run])
  const normalScale = useMemo(() => new THREE.Vector2(relief, relief), [relief])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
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
