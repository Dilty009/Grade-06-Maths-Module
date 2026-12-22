import * as THREE from 'three'

/** Draws on a canvas and turns it into a texture. */
export function paint(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Writes centred text. Digits only: 3D labels carry no Sinhala, which stays in the page. */
export function write(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) {
  g.font = `700 ${size}px "Gemunu Libre", "Trebuchet MS", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const box = g.measureText(text)
  g.fillText(text, x, y + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
}
