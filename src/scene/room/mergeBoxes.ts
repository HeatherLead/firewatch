import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Box = [x: number, y: number, z: number, w: number, h: number, d: number]

/** Joins axis-aligned boxes into one geometry (one draw call). */
export function mergeBoxes(boxes: Box[]): THREE.BufferGeometry {
  const parts = boxes.map(([x, y, z, w, h, d]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z))
  const merged = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return merged
}
