import * as THREE from 'three'

export const BOOK_METRICS = {
  thickness: 0.04,
  coverT: 0.005,
  spineT: 0.008,
  pageColor: '#f4e6cc',
} as const

/** Generates a crisp hardcover spine texture printed with the project title. */
export function createSpineTexture(
  title: string,
  bgColor: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 96
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)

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
