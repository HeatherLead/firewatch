import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import {
  ARRIVAL_CAMERA_POSITION,
  CAMERA_FOCUS_PRESETS,
  SEATED_CAMERA_POSITION,
} from '@/content/cameraPresets'
import { usePortfolioStore } from '@/stores/usePortfolioStore'
import { cameraTuning } from '@/systems/cameraTuning'
import { prefersReducedMotion } from '@/systems/preferences'

const DEFAULT_MAX_PITCH = THREE.MathUtils.degToRad(20)
const DEFAULT_MIN_PITCH = THREE.MathUtils.degToRad(-28)
const BASE_PITCH_OFFSET = THREE.MathUtils.degToRad(-4)
const UP_VEC = new THREE.Vector3(0, 1, 0)

const BASE_FOV = 56
/** Upright phones get a taller view, so the desk and window still fit across it */
const MIN_HORIZONTAL_FOV = 50
const MAX_FOV = 92

const ARRIVAL_OFFSET = new THREE.Vector3(...ARRIVAL_CAMERA_POSITION).sub(new THREE.Vector3(...SEATED_CAMERA_POSITION))
const ARRIVAL_SECONDS = 2.2

function fovForAspect(aspect: number): number {
  const needed = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(MIN_HORIZONTAL_FOV / 2)) / aspect)
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(needed), BASE_FOV, MAX_FOV)
}

/**
 * Seated camera rig combining:
 * - Frame-rate-independent mouse-look & touch-drag damping in `idle` state
 * - Smooth GSAP position + quaternion slerp flights for focusing/returning stations
 */
export function CameraRig() {
  const gl = useThree((s) => s.gl)
  const status = usePortfolioStore((s) => s.status)
  const activeTarget = usePortfolioStore((s) => s.activeTarget)
  const markFocused = usePortfolioStore((s) => s.markFocused)
  const completeReturn = usePortfolioStore((s) => s.completeReturn)

  const cameraRef = useRef<THREE.Camera | null>(null)
  const initialized = useRef(false)
  const currentYaw = useRef(0)
  const currentPitch = useRef(BASE_PITCH_OFFSET)
  const aspect = useRef(0)
  /** 1 = standing where the loading flight ends, 0 = seated */
  const arrival = useRef(1)
  const isTouchMode = useRef(false)
  const touchDragging = useRef(false)
  const lastTouch = useRef({ x: 0, y: 0 })
  const touchTargetYaw = useRef(0)
  const touchTargetPitch = useRef(BASE_PITCH_OFFSET)

  // Saved idle camera state & GSAP tween handle
  const savedIdlePos = useRef(new THREE.Vector3(...SEATED_CAMERA_POSITION))
  const savedIdleQuat = useRef(new THREE.Quaternion())
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const dom = gl.domElement
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        isTouchMode.current = false
        return
      }
      isTouchMode.current = true
      touchDragging.current = true
      lastTouch.current.x = e.clientX
      lastTouch.current.y = e.clientY
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!touchDragging.current || e.pointerType !== 'touch') return
      const dx = e.clientX - lastTouch.current.x
      const dy = e.clientY - lastTouch.current.y
      lastTouch.current.x = e.clientX
      lastTouch.current.y = e.clientY

      const maxYaw = THREE.MathUtils.degToRad(cameraTuning.maxYawDeg)
      const sensitivity = 0.0045
      touchTargetYaw.current = THREE.MathUtils.clamp(
        touchTargetYaw.current + dx * sensitivity,
        -maxYaw,
        maxYaw,
      )
      touchTargetPitch.current = THREE.MathUtils.clamp(
        touchTargetPitch.current + dy * sensitivity,
        DEFAULT_MIN_PITCH,
        DEFAULT_MAX_PITCH,
      )
    }

    const onPointerUp = () => {
      touchDragging.current = false
    }

    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [gl])

  // Drive GSAP focus & return transitions cleanly outside React render
  useEffect(() => {
    const cam = cameraRef.current
    if (!cam) return

    if (status === 'flying' && activeTarget) {
      tweenRef.current?.kill()

      const preset = CAMERA_FOCUS_PRESETS[activeTarget]
      const fromPos = cam.position.clone()
      const fromQuat = cam.quaternion.clone()

      savedIdlePos.current.copy(fromPos)
      savedIdleQuat.current.copy(fromQuat)

      const targetPos = new THREE.Vector3(...preset.position)
      const lookAtPos = new THREE.Vector3(...preset.lookAt)
      const lookMat = new THREE.Matrix4().lookAt(targetPos, lookAtPos, UP_VEC)
      const targetQuat = new THREE.Quaternion().setFromRotationMatrix(lookMat)

      const proxy = { t: 0 }
      tweenRef.current = gsap.to(proxy, {
        t: 1,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          cam.position.lerpVectors(fromPos, targetPos, proxy.t)
          cam.quaternion.copy(fromQuat).slerp(targetQuat, proxy.t)
        },
        onComplete: () => {
          tweenRef.current = null
          markFocused()
        },
      })
    } else if (status === 'returning') {
      tweenRef.current?.kill()

      const fromPos = cam.position.clone()
      const fromQuat = cam.quaternion.clone()
      const targetPos = savedIdlePos.current.clone()
      const targetQuat = savedIdleQuat.current.clone()

      const proxy = { t: 0 }
      tweenRef.current = gsap.to(proxy, {
        t: 1,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: () => {
          cam.position.lerpVectors(fromPos, targetPos, proxy.t)
          cam.quaternion.copy(fromQuat).slerp(targetQuat, proxy.t)
        },
        onComplete: () => {
          cam.rotation.order = 'YXZ'
          tweenRef.current = null
          completeReturn()
        },
      })
    }

    return () => {
      if (status === 'idle') {
        tweenRef.current?.kill()
      }
    }
  }, [status, activeTarget, markFocused, completeReturn])

  useFrame((state, delta) => {
    cameraRef.current = state.camera

    if (!initialized.current) {
      state.camera.rotation.order = 'YXZ'
      initialized.current = true
    }

    const view = state.size.width / state.size.height
    if (view !== aspect.current && state.camera instanceof THREE.PerspectiveCamera) {
      aspect.current = view
      state.camera.fov = fovForAspect(view)
      state.camera.updateProjectionMatrix()
    }

    if (status !== 'idle') return

    const { introStage } = usePortfolioStore.getState()
    if (introStage === 'arriving' || introStage === 'done') {
      arrival.current = prefersReducedMotion() ? 0 : Math.max(arrival.current - delta / ARRIVAL_SECONDS, 0)
    }

    const { damping, eyeHeight } = cameraTuning
    const maxYaw = THREE.MathUtils.degToRad(cameraTuning.maxYawDeg)
    let targetYaw: number
    let targetPitch: number

    if (isTouchMode.current) {
      targetYaw = touchTargetYaw.current
      targetPitch = touchTargetPitch.current
    } else {
      targetYaw = -state.pointer.x * maxYaw
      targetPitch = THREE.MathUtils.clamp(
        BASE_PITCH_OFFSET +
          (state.pointer.y >= 0
            ? state.pointer.y * (DEFAULT_MAX_PITCH - BASE_PITCH_OFFSET)
            : state.pointer.y * (BASE_PITCH_OFFSET - DEFAULT_MIN_PITCH)),
        DEFAULT_MIN_PITCH,
        DEFAULT_MAX_PITCH,
      )
    }

    currentYaw.current = THREE.MathUtils.damp(currentYaw.current, targetYaw, damping, delta)
    currentPitch.current = THREE.MathUtils.damp(currentPitch.current, targetPitch, damping, delta)

    state.camera.position
      .set(SEATED_CAMERA_POSITION[0], eyeHeight, SEATED_CAMERA_POSITION[2])
      .addScaledVector(ARRIVAL_OFFSET, THREE.MathUtils.smootherstep(arrival.current, 0, 1))
    state.camera.rotation.set(currentPitch.current, currentYaw.current, 0)
  })

  return null
}
