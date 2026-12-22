import { useEffect } from 'react'
import * as THREE from 'three'
import DigitTile from '../three/DigitTile'
import NameTag from '../three/NameTag'
import Plate from '../three/Plate'
import { box, rod, sculpt, smooth } from '../three/sculpt'
import { sparkle } from '../three/Sparkles'

export interface Card {
  kind: 'card'
  /** An underscore is a missing digit. */
  number: string
  /** How many digits at the end matter. The others turn grey. */
  tail?: number
  /** Written below the number. */
  notes?: string[]
  /** Two gates, and the one the number has gone through. */
  gates?: { left: string; right: string; names?: [string, string]; gone?: 'left' | 'right' }
}
const COLOURS = ['#c2304f', '#2f73d0', '#2f9e4f', '#8a4fd0', '#d9780f']
const arch = (colour: string) => sculpt([
  ...[-1.25, 1.25].map((x) => ({ shape: rod, colour, at: [x, 0.75, 0] as [number, number, number], size: [0.11, 1.5, 0.11] as [number, number, number] })), { shape: box, colour, at: [0, 1.5, 0], size: [2.8, 0.3, 0.22] },
  { shape: box, colour, at: [0, 0.02, 0.6], size: [2.6, 0.03, 2] },
])
const [green, orange] = [arch('#2fae62'), arch('#ff8a1f')]
const point = new THREE.Vector3()

/** A number in large digits. It can fly through one of two gates. */
export default function CardScene({ show: { number, tail, notes = [], gates }, closed }: { show: Card; closed: boolean }) {
  const digits = [...number].filter((c) => /[\d_]/.test(c))
  const gone = gates?.gone
  const wide = gone ? 2.4 : 6.8
  const gap = Math.min(wide / digits.length, gone ? 0.6 : 1.1)
  const [x, z] = gone ? [gone === 'left' ? -1.95 : 1.95, -0.9] : [0, gates ? 2 : 0.3]
  useEffect(() => {
    if (gone) sparkle(point.set(gone === 'left' ? -1.95 : 1.95, 1, -1.2), gone === 'left' ? '#7dffae' : '#ffc27a', 26)
  }, [gone])
  if (closed) return null
  return (
    <>
      {gates && [green, orange].map((g, i) => (
        <group key={i} position={[i ? 1.95 : -1.95, 0, -1.5]}>
          <mesh geometry={g} material={smooth} castShadow receiveShadow raycast={() => null} />
          <Plate text={i ? gates.right : gates.left} colour={i ? '#ff8a1f' : '#2fae62'} width={1.9} height={0.62} position={[0, 1.95, 0]} rotation-x={-0.5} />
          {gates.names && <NameTag lines={[gates.names[i]]} width={1.9} height={0.7} position={[0, 2.6, -0.2]} rotation-x={-0.5} />}
        </group>
      ))}
      {digits.map((d, i) => (d === '_' ? <Plate key={i} text="?" colour="#ffd447" ink="#12343b" width={gap * 0.85} height={gap * 0.85} position={[x + (i - (digits.length - 1) / 2) * gap, 0.4, z]} rotation-x={-1} /> : (
        <DigitTile
          key={i} digit={Number(d)} colour={tail && i < digits.length - tail ? '#8b98a3' : gates || tail ? '#2f73d0' : COLOURS[i % 5]} from={[(i - digits.length / 2) * 0.5, 4, -2.6]}
          at={[x + (i - (digits.length - 1) / 2) * gap, tail && i >= digits.length - tail ? 0.45 : 0.15, z]} size={gap * 0.92}
        />
      )))}
      {notes.map((text, i) => <Plate key={text} text={text} colour={i === notes.length - 1 ? '#fff3c9' : '#26406b'} ink={i === notes.length - 1 ? '#12343b' : '#fff'} width={Math.min(7, 0.7 + text.length * 0.27)} height={0.72} position={[0, 0.32, (gates ? 3.4 : 2.1) + i * 0.95]} rotation-x={-0.8} />)}
    </>
  )
}
