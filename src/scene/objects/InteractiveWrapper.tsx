import { useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import {
  usePortfolioStore,
  type FocusableTarget,
  type InteractiveTarget,
} from '@/stores/usePortfolioStore'

interface InteractiveWrapperProps {
  target: InteractiveTarget
  label: string
  alwaysInteractive?: boolean
  onActivate?: () => void
  children: ReactNode
}

/**
 * Wraps an interactive 3D station with unified pointer hover tracking,
 * subtle damped scale feedback, and top-middle HUD label dispatch.
 */
export function InteractiveWrapper({
  target,
  label,
  alwaysInteractive = false,
  onActivate,
  children,
}: InteractiveWrapperProps) {
  const groupRef = useRef<THREE.Group>(null)
  const scaleRef = useRef(1)

  const status = usePortfolioStore((s) => s.status)
  const hoveredTarget = usePortfolioStore((s) => s.hoveredTarget)
  const setHoveredTarget = usePortfolioStore((s) => s.setHoveredTarget)
  const focusTarget = usePortfolioStore((s) => s.focusTarget)

  const canInteract = alwaysInteractive || status === 'idle'
  const isHovered = hoveredTarget === target && canInteract

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const desiredScale = isHovered ? 1.015 : 1
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, desiredScale, 10, delta)
    groupRef.current.scale.setScalar(scaleRef.current)
  })

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (!canInteract) return
    setHoveredTarget(target, label)
  }

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (hoveredTarget === target) {
      setHoveredTarget(null, null)
    }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (!canInteract) return
    if (onActivate) {
      onActivate()
    } else {
      focusTarget(target as FocusableTarget)
    }
  }

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {children}
    </group>
  )
}
