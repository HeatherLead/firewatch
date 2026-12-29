import { useEffect, useMemo, type RefObject } from 'react'
import * as THREE from 'three'
import {
  getEnvelopeBackTexture,
  getEnvelopeFrontTexture,
  getEnvelopePaperTexture,
  getLetterTexture,
} from '@/scene/materials/paperTextures'

const SHEET_W = 0.26
const SHEET_D = 0.33

/** Level sheet showing the strip `from`..`to` (0 = near edge) of the letter. */
function strip(from: number, to: number, curl: boolean): THREE.BufferGeometry {
  const depth = SHEET_D * (to - from)
  const geo = curl ? new THREE.PlaneGeometry(SHEET_W, depth, 10, 12) : new THREE.PlaneGeometry(SHEET_W, depth)
  geo.rotateX(-Math.PI / 2)
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setY(i, from + uv.getY(i) * (to - from))
    if (!curl) continue
    const u = position.getX(i) / SHEET_W + 0.5
    const v = position.getZ(i) / depth + 0.5
    // Two corners lift, and the old folds leave the sheet slightly wavy
    const nearRight = Math.max(u + v - 1.5, 0) ** 2 * 0.09
    const farLeft = Math.max(1.35 - 1 - u - v + 0.12, 0) ** 2 * 0.12
    const wave = Math.abs(Math.sin(v * Math.PI * 3)) * 0.0022
    position.setY(i, nearRight + farLeft + wave)
  }
  geo.computeVertexNormals()
  return geo
}

/** The dispatch letter lying open on the desk. */
export function LetterSheet({ visible }: { visible: boolean }) {
  const geometry = useMemo(() => strip(0, 1, true), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} position={[0, 0.003, 0]} visible={visible} castShadow receiveShadow>
      <meshStandardMaterial map={getLetterTexture()} roughness={0.92} side={THREE.DoubleSide} />
    </mesh>
  )
}

interface FoldingLetterProps {
  letterRef: RefObject<THREE.Group | null>
  bottomRef: RefObject<THREE.Group | null>
  topRef: RefObject<THREE.Group | null>
}

/** The same letter hinged in thirds, for the fold-into-envelope animation. */
export function FoldingLetter({ letterRef, bottomRef, topRef }: FoldingLetterProps) {
  const thirds = useMemo(() => [strip(0, 1 / 3, false), strip(1 / 3, 2 / 3, false), strip(2 / 3, 1, false)], [])
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ map: getLetterTexture(), roughness: 0.92, side: THREE.DoubleSide }),
    [],
  )
  useEffect(
    () => () => {
      thirds.forEach((geo) => geo.dispose())
      material.dispose()
    },
    [thirds, material],
  )
  return (
    <group ref={letterRef} position={[0, 0.004, 0]} visible={false}>
      <mesh geometry={thirds[1]} material={material} receiveShadow />
      <group ref={bottomRef} position={[0, 0.001, 0.055]}>
        <mesh geometry={thirds[0]} material={material} position={[0, 0, 0.055]} receiveShadow />
      </group>
      <group ref={topRef} position={[0, 0.0012, -0.055]}>
        <mesh geometry={thirds[2]} material={material} position={[0, 0, -0.055]} receiveShadow />
      </group>
    </group>
  )
}

/** Airmail envelope, back side up, with a pointed flap hinged at the far edge. */
export function Envelope({ flapRef }: { flapRef: RefObject<THREE.Group | null> }) {
  const flap = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.118, 0)
    shape.lineTo(0.118, 0)
    shape.quadraticCurveTo(0.03, -0.07, 0.012, -0.079)
    shape.quadraticCurveTo(0, -0.084, -0.012, -0.079)
    shape.quadraticCurveTo(-0.03, -0.07, -0.118, 0)
    const geo = new THREE.ShapeGeometry(shape, 4)
    const { position, uv } = geo.attributes
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 0.24 + 0.5, 1 + position.getY(i) / 0.13)
    return geo.rotateX(-Math.PI / 2)
  }, [])
  useEffect(() => () => flap.dispose(), [flap])
  return (
    <>
      <mesh position={[0, 0.003, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.006, 0.13]} />
        <meshStandardMaterial map={getEnvelopeBackTexture()} roughness={0.9} />
      </mesh>
      <group ref={flapRef} position={[0, 0.0075, -0.064]} rotation={[-Math.PI * 0.93, 0, 0]}>
        <mesh geometry={flap} castShadow receiveShadow>
          <meshStandardMaterial map={getEnvelopePaperTexture()} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  )
}

/** Mail already received: stamped and addressed, front side up. */
export function ReceivedMail(props: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <mesh {...props} castShadow receiveShadow>
      <boxGeometry args={[0.24, 0.005, 0.13]} />
      <meshStandardMaterial map={getEnvelopeFrontTexture()} roughness={0.9} />
    </mesh>
  )
}
