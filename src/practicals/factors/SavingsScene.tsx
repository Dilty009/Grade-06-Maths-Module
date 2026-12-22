import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Drops, { type Place } from '../../three/Drops'
import Plate from '../../three/Plate'
import { ball, box, cone, orb, rod, sculpt, smooth, type Part } from '../../three/sculpt'

const pig = (body: string, light: string) => sculpt([
  { shape: orb, colour: body, at: [0, 0.95, 0], size: [0.95, 0.8, 1.05] }, { shape: rod, colour: light, at: [0, 0.95, 1.08], turn: [Math.PI / 2, 0, 0], size: [0.32, 0.24, 0.32] },
  ...[-1, 1].flatMap((s): Part[] => [
    { shape: ball, colour: '#23303a', at: [s * 0.36, 1.25, 0.82], size: 0.085 }, { shape: ball, colour: '#7a3b4a', at: [s * 0.12, 0.97, 1.2], size: 0.055 }, { shape: cone, colour: light, at: [s * 0.45, 1.72, 0.45], turn: [0.3, 0, -s * 0.4], size: [0.2, 0.36, 0.12] },
    { shape: rod, colour: body, at: [s * 0.5, 0.2, 0.5], size: [0.18, 0.4, 0.18] }, { shape: rod, colour: body, at: [s * 0.5, 0.2, -0.5], size: [0.18, 0.4, 0.18] },
  ]),
  { shape: box, colour: '#23303a', at: [0, 1.75, -0.05], size: [0.42, 0.03, 0.09] },
])
const [pink, blue] = [pig('#ff8fb8', '#ffb6d1'), pig('#4f9dea', '#8cc4ff')]
const [silver, gold] = ['#cfd6dd', '#e9c46a'].map((c) => sculpt([{ shape: rod, colour: c, at: [0, 0.043, 0], size: [0.26, 0.085, 0.26] }]))
/** Coins in towers of ten, beside the box they went into. */
const towers = (x: number) => Array.from({ length: 50 }, (_, i): Place => [x + (Math.floor(i / 10) - 2) * 0.58, (i % 10) * 0.092, 2.2])
const [LEFT, RIGHT] = [towers(-1.85), towers(1.85)]

/** Nimali's two savings boxes after a number of days: a two-rupee coin a day in one, a five in the other. */
export default function SavingsScene({ days, closed }: { days: number; closed: boolean }) {
  const boxes = useRef<(THREE.Group | null)[]>([])
  const hop = useRef({ days: 0, age: 1 })
  useFrame((_, delta) => {
    const h = hop.current
    if (h.days !== days) Object.assign(h, { days, age: 0 })
    h.age = Math.min(1, h.age + Math.min(delta, 0.05) * 0.7)
    boxes.current.forEach((g, i) => { if (g) g.position.y = still ? 0 : Math.abs(Math.sin(h.age * Math.PI * 4 + i * 0.6)) * 0.35 * (1 - h.age) })
  })
  const signs = useMemo(() => [`2 × ${days}`, `5 × ${days}`], [days])
  if (closed) return null
  return (
    <>
      {[pink, blue].map((shape, i) => <group key={i} ref={(g) => { boxes.current[i] = g }} position={[i ? 1.85 : -1.85, 0, -0.5]}><mesh geometry={shape} material={smooth} castShadow raycast={() => null} /></group>)}
      <Drops shape={silver} places={LEFT} count={days} />
      <Drops shape={gold} places={RIGHT} count={days} />
      {days > 0 && signs.map((text, i) => <Plate key={text} text={text} colour={i ? '#2f73d0' : '#d9467f'} width={2.1} height={0.75} position={[i ? 1.85 : -1.85, 0.33, 3.5]} rotation-x={-0.8} />)}
    </>
  )
}
