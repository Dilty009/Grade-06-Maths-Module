import { useMemo } from 'react'
import NameTag from '../../three/NameTag'
import Plate from '../../three/Plate'
import { ball, box, cone, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import Swarm, { type Item } from '../../three/Swarm'
import { handTip } from '../../three/world'
import { quarterPrice, type Vegetable, type VegetableKind } from './market'

type Point = [number, number, number]
const LEAF = '#3d9a4b'
const tuft = (y: number, x = 0): Part[] => [-0.4, 0, 0.4].map((lean): Part => ({ shape: cone, colour: LEAF, at: [x + lean * 0.14, y, 0], turn: [0, 0, -lean], size: [0.05, 0.22, 0.05] }))
const lying: Point = [0, 0, Math.PI / 2]
const KINDS: VegetableKind[] = ['carrot', 'leek', 'bean', 'cauliflower', 'beetroot', 'redCabbage']
const bean = (z: number, lean: number, colour: string): Part => ({ shape: ball, colour, at: [0, 0.09, z], turn: [0, lean, 0], size: [0.3, 0.05, 0.05] })
const SHAPES = ([
  [{ shape: cone, colour: '#f5821f', at: [0, 0.22, 0], turn: [Math.PI, 0, 0], size: [0.15, 0.46, 0.15] }, ...tuft(0.52)],
  [
    { shape: rod, colour: '#f4f7e4', at: [-0.12, 0.1, 0], turn: lying, size: [0.075, 0.34, 0.075] }, { shape: rod, colour: '#9ccf6c', at: [0.1, 0.1, 0], turn: lying, size: [0.077, 0.14, 0.077] },
    ...[-0.35, 0, 0.35].map((lean): Part => ({ shape: cone, colour: LEAF, at: [0.28, 0.11, lean * 0.22], turn: [0, -lean, -Math.PI / 2], size: [0.06, 0.32, 0.06] })),
  ],
  [bean(-0.1, 0.12, '#57a63c'), bean(0, -0.1, '#7cc254'), bean(0.1, 0.05, '#4c9634')],
  [
    ...[0, 1, 2, 3, 4].map((i): Part => ({ shape: ball, colour: '#69b34c', at: [Math.sin(i * 1.257) * 0.17, 0.13, Math.cos(i * 1.257) * 0.17], size: [0.13, 0.14, 0.13] })),
    ...[[0, 0.3, 0], [0.12, 0.24, 0.05], [-0.12, 0.24, 0.05], [0.05, 0.24, -0.12], [0, 0.24, 0.14]].map((at): Part => ({ shape: ball, colour: '#fff6dc', at: at as Point, size: 0.11 })),
  ],
  [{ shape: ball, colour: '#a01f55', at: [0, 0.17, 0], size: [0.2, 0.17, 0.2] }, { shape: rod, colour: '#c43a72', at: [0, 0.36, 0], size: [0.03, 0.12, 0.03] }, ...tuft(0.48)],
  [{ shape: ball, colour: '#7b2d86', at: [0, 0.21, 0], size: [0.24, 0.21, 0.24] }, { shape: ball, colour: '#9a4ba6', at: [-0.09, 0.16, 0.06], size: [0.19, 0.16, 0.2] }, { shape: ball, colour: '#8a3c97', at: [0.1, 0.16, -0.03], size: [0.18, 0.16, 0.21] }],
] as Part[][]).map((parts) => sculpt(parts))

const stallX = (i: number) => (i - 1) * 2.4
const crate = sculpt([
  { shape: box, colour: '#c98b4a', at: [0, 0.06, 0], size: [1.6, 0.1, 1.15] },
  ...[-1, 1].flatMap((s): Part[] => [
    { shape: box, colour: '#d99c58', at: [0, 0.2, s * 0.57], size: [1.6, 0.3, 0.06] }, { shape: box, colour: '#b87a3b', at: [s * 0.79, 0.2, 0], size: [0.06, 0.3, 1.15] },
  ]),
])
const awning = sculpt([
  ...Array.from({ length: 12 }, (_, i): Part => ({ shape: box, colour: i % 2 ? '#ffffff' : '#e8432e', at: [(i - 5.5) * 0.65, 0.78, -2.5], turn: [0.5, 0, 0], size: [0.65, 0.05, 0.75] })),
  ...[-3.75, 3.75].map((x): Part => ({ shape: rod, colour: '#fff3dc', at: [x, 0.42, -2.7], size: [0.06, 0.84, 0.06] })),
])
const CENTRE: Point = [0, 0.6, 2.4]

interface Props {
  goods: Vegetable[]
  /** The vegetable being priced, and whether its kilogram has been opened into four. */
  at: number
  quarters: boolean
  /** The stall is cleared away for the finale. */
  closed: boolean
}

export default function MarketScene({ goods, at, quarters, closed }: Props) {
  const items = useMemo(() => goods.flatMap((v, i): Item[] => {
    const shown: Item[] = Array.from({ length: 5 }, (_, k) => ({
      id: i * 100 + k, kind: KINDS.indexOf(v.kind), wait: 0.3 + (i * 5 + k) * 0.05, restless: i === at, size: 1.05,
      at: [stallX(i) + (k < 3 ? (k - 1) * 0.46 : (k - 3.5) * 0.5), k < 3 ? 0.14 : 0.4, -1.2 + (k < 3 ? 0.15 : -0.12)],
    }))
    if (i > at) return shown
    // One thing on the table for each kilogram on the bill.
    const across = v.kg > 28 ? 12 : v.kg > 20 ? 9 : v.kg > 12 ? 7 : Math.min(v.kg, 6)
    const rows = Math.ceil(v.kg / across)
    const kilos: Item[] = Array.from({ length: v.kg }, (_, k) => {
      const stays = k === 0
      const place: Point = [((k % across) - (across - 1) / 2) * Math.min(1.1, 7.2 / across), 0.08, 2.5 + (Math.floor(k / across) - (rows - 1) / 2) * 0.95]
      const open = i < at || quarters
      return {
        id: i * 100 + 10 + k, kind: KINDS.indexOf(v.kind), size: v.kg > 28 ? 1.2 : v.kg > 20 ? 1.35 : 1.6, from: [stallX(i), 1, -1.2], wait: 0.35 + k * 0.03, leaving: open,
        at: !open ? place : stays ? CENTRE : [handTip.x, handTip.y, handTip.z],
      }
    })
    const parts: Item[] = i < at || quarters ? [0, 1, 2, 3].map((k) => ({
      id: i * 100 + 60 + k, kind: KINDS.indexOf(v.kind), size: 1.5, from: CENTRE, wait: 0.55, spark: k ? undefined : '#ffc93c', leaving: i < at,
      at: i < at ? [stallX(i), 0.6, -1.2] : [(k - 1.5) * 1.7, 0.12, 2.6],
    })) : []
    return [...shown, ...kilos, ...parts]
  }), [goods, at, quarters])
  if (closed) return null
  return (
    <>
      <mesh geometry={awning} material={smooth} castShadow />
      {goods.map((v, i) => (
        <group key={v.name} position={[stallX(i), 0, 0]}>
          <mesh geometry={crate} material={smooth} position-z={-1.2} castShadow receiveShadow />
          <NameTag lines={[v.name]} width={2.25} height={0.68} position={[0, 0.95, -1.95]} rotation-x={-0.75} />
          <Plate
            text={i < at ? String(quarterPrice(v)) : '?'} colour={i < at ? '#17693a' : i === at ? '#ffc93c' : '#fff6df'} ink={i < at ? '#fff' : '#12343b'}
            width={1.2} height={0.56} position={[0, 0.3, -0.35]} rotation-x={-0.75}
          />
        </group>
      ))}
      {quarters && at < goods.length && [0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[(k - 1.5) * 1.7, 0.03, 2.6]} receiveShadow><cylinderGeometry args={[0.72, 0.76, 0.07, 32]} /><meshLambertMaterial color="#fffaf0" /></mesh>
      ))}
      <Swarm shapes={SHAPES} items={items} most={64} />
    </>
  )
}
