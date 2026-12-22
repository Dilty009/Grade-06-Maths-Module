import { useEffect, useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { paint, write } from './paint'

/** Names something in the scene. With `front`, nothing stands before it. The words must also stand in the page, for children who cannot see them here. */
export default function NameTag({ lines, width, height, colour = '#fffaf0', ink = '#12343b', front = false, ...place }: { lines: string[]; width: number; height: number; colour?: string; ink?: string; front?: boolean } & ThreeElements['mesh']) {
  const words = lines.join('\n')
  const texture = useMemo(() => {
    const [w, h] = [Math.round(width * 220), Math.round(height * 220)]
    return paint(w, h, (g) => {
      const edge = h * 0.05
      g.fillStyle = ink
      g.beginPath()
      g.roundRect(0, 0, w, h, h * 0.2)
      g.fill()
      g.fillStyle = colour
      g.beginPath()
      g.roundRect(edge, edge, w - edge * 2, h - edge * 2, h * 0.16)
      g.fill()
      g.fillStyle = ink
      const rows = words.split('\n')
      const row = (h * 0.88) / rows.length
      // One size for every line: the longest has to fit.
      g.font = '700 100px "Gemunu Libre", "Noto Sans Sinhala", sans-serif'
      const longest = Math.max(...rows.map((r) => g.measureText(r).width))
      const size = Math.min(row * 0.95, ((w * 0.9) / longest) * 100)
      rows.forEach((r, i) => write(g, r, w / 2, h * 0.06 + row * (i + 0.5), size))
    })
  }, [words, colour, width, height, ink])
  useEffect(() => () => texture.dispose(), [texture])
  // Unlit, so that it can be read at dusk as well.
  return <mesh raycast={() => null} renderOrder={front ? 5 : 0} {...place}><planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} transparent depthTest={!front} /></mesh>
}
