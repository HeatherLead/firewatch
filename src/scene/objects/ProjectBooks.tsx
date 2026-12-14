import { useEffect, useMemo, useRef } from 'react'
import { type ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { PROJECTS, type ProjectItem } from '@/content/projects'
import { CABIN_DIMS, STATION_POSITIONS } from '@/scene/cabinConfig'
import { usePortfolioStore } from '@/stores/usePortfolioStore'

function createSpineTexture(title: string, bgColor: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 96
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Subtle gold/accent spine bands at left & right edges
    ctx.fillStyle = accentColor
    ctx.fillRect(28, 12, 8, canvas.height - 24)
    ctx.fillRect(canvas.width - 36, 12, 8, canvas.height - 24)

    ctx.fillStyle = '#f7ebd9'
    ctx.font = 'bold 30px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

interface BookVolumeProps {
  project: ProjectItem
  index: number
}

function BookVolume({ project, index }: BookVolumeProps) {
  const w = 0.28 - (index % 3) * 0.012
  const d = 0.21 - (index % 2) * 0.01
  const thickness = 0.04
  const coverT = 0.005
  const spineT = 0.008
  const pageH = thickness - coverT * 2

  // Deterministic stack resting position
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
    document.body.style.cursor = isHovered ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [isHovered])

  // Drive grab -> place on table -> open cover GSAP sequence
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

      // Step 1: Hand lifts book from stack and moves it forward onto the reading spot
      tl.to(book.position, {
        x: -0.18,
        y: 0.16,
        z: 0.28,
        duration: 0.45,
        ease: 'power2.out',
      })
        .to(
          book.rotation,
          {
            y: -Math.PI / 2 + 0.1,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          0.08,
        )
        // Step 2: Settle onto desk surface
        .to(book.position, {
          y: thickness / 2 + 0.002,
          duration: 0.3,
          ease: 'power2.inOut',
        })
        // Step 3: Swing hinged front cover open to reveal pages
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
        tl.to(hinge.rotation, {
          x: 0,
          duration: 0.35,
          ease: 'power2.inOut',
        })
          .to(book.position, {
            x: stackX,
            y: stackY + 0.08,
            z: stackZ,
            duration: 0.32,
            ease: 'power2.out',
          })
          .to(
            book.rotation,
            {
              y: stackRotY,
              duration: 0.35,
              ease: 'power2.inOut',
            },
            '<',
          )
          .to(book.position, {
            y: stackY,
            duration: 0.22,
            ease: 'power2.in',
          })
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

  return (
    <group
      ref={bookRef}
      position={[stackX, stackY, stackZ]}
      rotation={[0, stackRotY, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Bottom Cover */}
      <mesh position={[0, -thickness / 2 + coverT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, coverT, d]} />
        <meshStandardMaterial
          color={project.coverColor}
          roughness={0.74}
          emissive="#f59e0b"
          emissiveIntensity={isHovered ? 0.22 : 0}
        />
      </mesh>

      {/* Recessed Cream Page Block */}
      <mesh position={[0, 0, -spineT / 2 - 0.002]}>
        <boxGeometry args={[w - 0.016, pageH, d - spineT - 0.012]} />
        <meshStandardMaterial color="#f4e6cc" roughness={0.9} />
      </mesh>

      {/* Solid Colored Spine (+Z) with Printed Project Title */}
      <mesh position={[0, 0, d / 2 - spineT / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, pageH + coverT, spineT]} />
        <meshStandardMaterial
          color={project.coverColor}
          roughness={0.74}
          emissive="#f59e0b"
          emissiveIntensity={isHovered ? 0.22 : 0}
        />
      </mesh>
      <mesh position={[0, 0, d / 2 + 0.0008]}>
        <planeGeometry args={[w - 0.008, thickness - 0.006]} />
        <meshStandardMaterial map={spineTex} roughness={0.65} />
      </mesh>

      {/* Hinged Top Cover pivoted at the +Z Spine */}
      <group ref={hingeRef} position={[0, thickness / 2 - coverT / 2, d / 2]}>
        <mesh position={[0, 0, -d / 2]} castShadow receiveShadow>
          <boxGeometry args={[w, coverT, d]} />
          <meshStandardMaterial
            color={project.coverColor}
            roughness={0.74}
            emissive="#f59e0b"
            emissiveIntensity={isHovered ? 0.22 : 0}
          />
        </mesh>
        {/* Inside-cover page sheet revealed when opened */}
        <mesh position={[0, -coverT / 2 - 0.001, -d / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w - 0.02, d - 0.02]} />
          <meshStandardMaterial color="#f4e6cc" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Dynamically renders a clickable stack of hardcover books from src/content/projects.ts.
 * Clicking any volume triggers the hand-grab, table placement, and cover-open animation.
 */
export function ProjectBooks() {
  return (
    <group
      name="station-project-books"
      position={STATION_POSITIONS.projectBooks}
      scale={CABIN_DIMS.propScale}
    >
      {PROJECTS.map((project, index) => (
        <BookVolume key={project.id} project={project} index={index} />
      ))}
    </group>
  )
}
