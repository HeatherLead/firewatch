import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** Draw anyway after this long, whatever the driver says */
const MAX_WAIT_FRAMES = 600

/**
 * Compiles every material in parallel before the first frame. Drawn cold, the browser waits for
 * each shader in turn and the page freezes for seconds. Mount the effect composer on `onReady`,
 * and keep this mounted next to it.
 */
export function SceneWarmup({ onReady }: { onReady: () => void }) {
  const frame = useRef(0)
  const done = useRef(false)

  // Priority 1 stops R3F from drawing on its own. Even one such frame, straight to the canvas,
  // needs a second variant of every shader.
  useFrame(({ gl, scene, camera }) => {
    if (done.current) return
    if (frame.current++ === 0) {
      // Shaders differ between canvas and render target; the composer draws to the latter
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
      gl.setRenderTarget(target)
      gl.compile(scene, camera)
      gl.setRenderTarget(null)
      target.dispose()
      return
    }
    // Not compileAsync: it polls forever if a material is disposed while it waits
    const programs = (gl.info.programs ?? []) as (THREE.WebGLProgram & { isReady?: () => boolean })[]
    if (frame.current > MAX_WAIT_FRAMES || programs.every((p) => p.isReady?.() ?? true)) {
      done.current = true
      onReady()
    }
  }, 1)

  return null
}
