import { SEATED_CAMERA_POSITION } from '@/content/cameraPresets'

/** Seated view settings. Mutable so the debug panel can change them live. */
export const cameraTuning = {
  eyeHeight: SEATED_CAMERA_POSITION[1],
  damping: 5.5,
  maxYawDeg: 115,
}
