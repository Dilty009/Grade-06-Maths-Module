import { useEffect, useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { paint, write } from './paint'

/** A flat sign with digits or a sum. No Sinhala: that stays in the page. */
export default function Plate({ text, colour, width, height, ink = '#fff', ...place }: { text: string; colour: string; width: number; height: number; ink?: string } & ThreeElements['mesh']) {
  const texture = useMemo(() => {
    const [w, h] = [Math.round(width * 200), Math.round(height * 200)]
    return paint(w, h, (g) => {
      g.fillStyle = colour
      g.fillRect(0, 0, w, h)
      g.fillStyle = ink
      write(g, text, w / 2, h / 2, Math.min(h * 0.86, (w / Math.max(text.length, 1)) * 1.75))
    })
  }, [text, colour, width, height, ink])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh raycast={() => null} {...place}><planeGeometry args={[width, height]} /><meshLambertMaterial map={texture} /></mesh>
}
