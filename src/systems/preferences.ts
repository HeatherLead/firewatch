import type { QualityMode } from '@/stores/usePortfolioStore'

const SOUND_KEY = 'lookout.sound'

// Storage throws when the browser blocks site data
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // The choice simply lasts for this visit
  }
}

function probeGraphics(): { webgl: boolean; weak: boolean } {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return { webgl: false, weak: true }
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer)
    const { deviceMemory = 8 } = navigator as Navigator & { deviceMemory?: number }
    const smallPhone = window.matchMedia('(pointer: coarse)').matches && (deviceMemory <= 4 || navigator.hardwareConcurrency <= 4)
    return { webgl: true, weak: software || smallPhone }
  } catch {
    return { webgl: false, weak: true }
  }
}

export const GRAPHICS = probeGraphics()

export const INITIAL_QUALITY: QualityMode = GRAPHICS.weak ? 'low' : 'high'
export const INITIAL_MUTED = read(SOUND_KEY) !== 'on'

export const saveMuted = (muted: boolean) => write(SOUND_KEY, muted ? 'off' : 'on')

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
