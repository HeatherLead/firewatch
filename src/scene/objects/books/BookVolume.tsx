import { useEffect, useMemo, useRef } from 'react'
import { type ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import type { ProjectItem } from '@/content/projects'
import {
  BOOK_METRICS,
  createSpineTexture,
} from '@/scene/objects/books/bookTextures'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

interface BookVolumeProps {
  project: ProjectItem
  index: number
}

/**
 * Individual hardcover project volume in the desk stack.
 * Handles hover tint (zero movement jitter), spine texture disposal,
 * and GSAP grab -> place -> cover-open / return animations.
 */
export function BookVolume({ project, index }: BookVolumeProps) {
  const w = 0.28 - (index % 3) * 0.012
  const d = 0.21 - (index % 2) * 0.01
  const { thickness, coverT, spineT, pageColor } = BOOK_METRICS
  const pageH = thickness - coverT * 2

  const stackX = Math.sin(index * 2.1) * 0.01
  const stackY = thickness / 2 + index * (thickness + 0.001)
  const stackZ = Math.cos(index * 1.7) * 0.007
  const stackRotY = Math.sin(index * 1.9 + 0.5) * 0.065

  const bookRef = useRef<THREE.Group>(null)
  const hingeRef = useRef<THREE.Group>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const hoveredBookId = usePortfolioStore((s) => s.hoveredBookId)
  const selectedBookId = usePortfolioStore((s) => s.selectedBookId)
  const bookStage = usePortfolioStore((s) => s.bookStage)
  const setHoveredBookId = usePortfolioStore((s) => s.setHoveredBookId)
  const openBook = usePortfolioStore((s) => s.openBook)
  const setBookStage = usePortfolioStore((s) => s.setBookStage)

  const canPickBook =
    status === 'idle' || (status === 'focused' && activeTarget === 'books' && !selectedBookId)
  const isHovered = hoveredBookId === project.id && canPickBook
  const isSelected = selectedBookId === project.id

  const spineTex = useMemo(
    () => createSpineTexture(project.spineTitle, project.coverColor, project.accentColor),
    [project.spineTitle, project.coverColor, project.accentColor],
  )

  useEffect(() => {
    return () => {
      spineTex.dispose()
    }
  }, [spineTex])

  useEffect(() => {
    const book = bookRef.current
    const hinge = hingeRef.current
    if (!book || !hinge) return

    if (isSelected && bookStage === 'grabbing') {
      timelineRef.current?.kill()
      const tl = gsap.timeline({
        onComplete: () => {
          setBookStage('open')
        },
      })

      tl.to(book.position, {
        x: -0.18,
        y: 0.16,
        z: 0.28,
        duration: 0.45,
        ease: 'power2.out',
      })
        .to(
          book.rotation,
          { y: -Math.PI / 2 + 0.1, duration: 0.55, ease: 'power2.inOut' },
          0.08,
        )
        .to(book.position, {
          y: thickness / 2 + 0.002,
          duration: 0.3,
          ease: 'power2.inOut',
        })
        .to(hinge.rotation, {
          x: Math.PI * 0.94,
          duration: 0.55,
          ease: 'power3.inOut',
        })

      timelineRef.current = tl
    } else if (!isSelected || bookStage === 'returning' || bookStage === 'stacked') {
      if (bookStage === 'returning' || (!isSelected && book.position.z > 0.08)) {
        timelineRef.current?.kill()
        const tl = gsap.timeline()
        tl.to(hinge.rotation, { x: 0, duration: 0.35, ease: 'power2.inOut' })
          .to(book.position, {
            x: stackX,
            y: stackY + 0.08,
            z: stackZ,
            duration: 0.32,
            ease: 'power2.out',
          })
          .to(book.rotation, { y: stackRotY, duration: 0.35, ease: 'power2.inOut' }, '<')
          .to(book.position, { y: stackY, duration: 0.22, ease: 'power2.in' })
        timelineRef.current = tl
      }
    }

    return () => {
      timelineRef.current?.kill()
    }
  }, [isSelected, bookStage, setBookStage, stackX, stackY, stackZ, stackRotY, thickness])

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (!canPickBook) return
    setHoveredBookId(project.id, `Book: ${project.title}`)
  }

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (hoveredBookId === project.id) {
      setHoveredBookId(null, null)
    }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (!canPickBook) return
    openBook(project.id)
  }

  const emissiveIntensity = isHovered ? 0.22 : 0

  return (
    <group
      ref={bookRef}
      position={[stackX, stackY, stackZ]}
      rotation={[0, stackRotY, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      <mesh position={[0, -thickness / 2 + coverT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, coverT, d]} />
        <meshStandardMaterial
          color={project.coverColor}
          roughness={0.74}
          emissive="#f59e0b"
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      <mesh position={[0, 0, -spineT / 2 - 0.002]}>
        <boxGeometry args={[w - 0.016, pageH, d - spineT - 0.012]} />
        <meshStandardMaterial color={pageColor} roughness={0.9} />
      </mesh>

      <mesh position={[0, 0, d / 2 - spineT / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, pageH + coverT, spineT]} />
        <meshStandardMaterial
          color={project.coverColor}
          roughness={0.74}
          emissive="#f59e0b"
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh position={[0, 0, d / 2 + 0.0008]}>
        <planeGeometry args={[w - 0.008, thickness - 0.006]} />
        <meshStandardMaterial map={spineTex} roughness={0.65} />
      </mesh>

      <group ref={hingeRef} position={[0, thickness / 2 - coverT / 2, d / 2]}>
        <mesh position={[0, 0, -d / 2]} castShadow receiveShadow>
          <boxGeometry args={[w, coverT, d]} />
          <meshStandardMaterial
            color={project.coverColor}
            roughness={0.74}
            emissive="#f59e0b"
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh position={[0, -coverT / 2 - 0.001, -d / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w - 0.02, d - 0.02]} />
          <meshStandardMaterial color={pageColor} roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}
