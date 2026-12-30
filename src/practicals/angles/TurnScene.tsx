import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import TapHere from '../../three/TapHere'
import Plate from '../../three/Plate'
import { box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { along, bearing, turnOf, type Spot } from './angle'
import Board, { type Mark } from './Board'
import { DOOR_OPEN } from './figures'

const CENTRE: Spot = [0, 1]
const HINGE: Spot = [-1.6, -0.5]
const WIDE = 3.3
const HIGH = 1.25
const RAD = Math.PI / 180

/** Distance from the middle at which the minute marks begin. */
const MARKS_FROM = 2.72
/** How far out the numbers 1 to 12 stand. */
export const NUMBERS_AT = 2.3
/** The top of the face, and the height of each hand over it. The clock is seen at a slant, so a hand that stands higher seems to point at another mark. */
export const HANDS_AT = [0.285, 0.31, 0.335]
export const clock = sculpt([
  { shape: new THREE.CylinderGeometry(1, 1, 1, 60), colour: '#d8343c', at: [0, 0.12, 0], size: [3.45, 0.24, 3.45] },
  { shape: new THREE.CylinderGeometry(1, 1, 1, 60), colour: '#fffaf0', at: [0, 0.14, 0], size: [3.1, 0.24, 3.1] },
  ...Array.from({ length: 60 }, (_, i): Part => {
    // Every mark starts where the long hands end, so that a hand points at its mark and never lies on it.
    const long = i % 5 ? 0.24 : 0.32
    const [x, z] = along([0, 0], i * 6, MARKS_FROM + long / 2)
    return { shape: box, colour: '#12343b', at: [x, 0.262, z], turn: [0, i * 6 * RAD, 0], size: [long, 0.02, i % 5 ? 0.045 : 0.1] }
  }),
])
/** A flat hand whose point ends exactly at `length`. */
export function hand(length: number, wide: number, colour: string, point = 0.5, tail = 0.35) {
  const [half, neck] = [wide / 2, length - point]
  const outline = new THREE.Shape([[-tail, -half], [neck, -half], [neck, -half - 0.07], [length, 0], [neck, half + 0.07], [neck, half], [-tail, half]].map(([x, y]) => new THREE.Vector2(x, y)))
  return sculpt([
    { shape: new THREE.ExtrudeGeometry(outline, { depth: 0.02, bevelEnabled: false }), colour, at: [0, -0.01, 0], turn: [-Math.PI / 2, 0, 0] },
    { shape: rod, colour, at: [0, 0, 0], size: [wide * 1.1, 0.02, wide * 1.1] },
  ])
}
const hourHand = hand(1.75, 0.22, '#2f73d0')
const minuteHand = hand(MARKS_FROM, 0.13, '#12343b')

const frame = sculpt([
  { shape: box, colour: '#ffe9a8', at: [HINGE[0] - 1, HIGH / 2, HINGE[1]], size: [1.8, HIGH, 0.26] }, { shape: box, colour: '#ffe9a8', at: [HINGE[0] + WIDE + 0.95, HIGH / 2, HINGE[1]], size: [1.7, HIGH, 0.26] },
  { shape: box, colour: '#5b3a22', at: [HINGE[0] - 0.08, HIGH / 2, HINGE[1]], size: [0.14, HIGH, 0.32] }, { shape: box, colour: '#5b3a22', at: [HINGE[0] + WIDE + 0.08, HIGH / 2, HINGE[1]], size: [0.14, HIGH, 0.32] },
  // The upper edge of the frame, drawn in red as in the book.
  { shape: box, colour: '#5b3a22', at: [HINGE[0] + WIDE / 2, HIGH + 0.07, HINGE[1]], size: [WIDE + 0.3, 0.14, 0.32] }, { shape: box, colour: '#e2332b', at: [HINGE[0] + WIDE / 2, HIGH + 0.16, HINGE[1]], size: [WIDE, 0.05, 0.08] },
  { shape: box, colour: '#c9e7a4', at: [0, 0.03, 1.05], size: [7.6, 0.05, 7.6] },
])
const door = sculpt([
  { shape: box, colour: '#d9a441', at: [WIDE / 2, HIGH / 2, 0], size: [WIDE - 0.05, HIGH - 0.06, 0.1] },
  ...[0.27, 0.73].map((x): Part => ({ shape: box, colour: '#c08a2c', at: [WIDE * x, HIGH / 2, 0], size: [WIDE * 0.36, HIGH * 0.66, 0.13] })),
  { shape: new THREE.SphereGeometry(1, 12, 8), colour: '#12343b', at: [WIDE * 0.93, HIGH * 0.5, 0.1], size: 0.09 }, { shape: box, colour: '#e2332b', at: [WIDE / 2, HIGH + 0.02, 0], size: [WIDE, 0.05, 0.08] },
])

interface Props {
  kind: 'clock' | 'door'
  /** The hour, or how far the door is open in degrees. */
  value: number
  mark: boolean
  closed: boolean
  onTurn?: (value: number) => void
}

/** A clock whose hour hand can be turned, and a door to open. */
export default function TurnScene({ kind, value, mark, closed, onTurn }: Props) {
  const arm = useRef<THREE.Group>(null)
  const isClock = kind === 'clock'
  const deg = isClock ? 90 - value * 30 : -value
  useFrame((_, delta) => {
    if (!arm.current) return
    // The shorter way round.
    const gap = turnOf(deg - arm.current.rotation.y / RAD + 180) - 180
    arm.current.rotation.y += gap * RAD * (still ? 1 : 1 - Math.exp(-14 * Math.min(delta, 0.05)))
  })
  const marks = useMemo((): Mark[] => {
    if (!mark || !value) return []
    if (!isClock) return [{ at: HINGE, from: turnOf(-value), sweep: value, colour: '#e2332b', r: 1.5 }]
    const back = value * 30
    return [back <= 180 ? { at: CENTRE, from: turnOf(90 - back), sweep: back, colour: '#ff8a1f', r: 1.2 } : { at: CENTRE, from: 90, sweep: 360 - back, colour: '#ff8a1f', r: 1.2 }]
  }, [mark, value, isClock])
  const touch = ([x, z]: Spot) => {
    if (isClock) {
      const hour = Math.round(turnOf(90 - bearing(CENTRE, [x, z])) / 30) % 12
      return onTurn?.(hour || 12)
    }
    const open = turnOf(-bearing(HINGE, [x, z]))
    onTurn?.(open > 240 ? 0 : Math.min(DOOR_OPEN, Math.round(open / 5) * 5))
  }
  /** A place on the hand of the clock or on the edge of the door, once it is turned that far. */
  const grip = (n: number): [number, number, number] => {
    const [x, z] = isClock ? along(CENTRE, 90 - n * 30, 1.4) : along(HINGE, -n, WIDE * 0.9)
    return [x, isClock ? 0.4 : HIGH + 0.1, z]
  }
  const way = isClock ? 1.5 : value > 60 ? -45 : 45
  if (closed) return null
  return (
    <>
      {isClock ? (
        <group position={[CENTRE[0], 0, CENTRE[1]]}>
          <mesh geometry={clock} material={smooth} castShadow receiveShadow />
          {Array.from({ length: 12 }, (_, i) => {
            const [x, z] = along([0, 0], 60 - i * 30, NUMBERS_AT)
            return <Plate key={i} text={String(i + 1)} colour="#fffaf0" ink="#12343b" width={0.62} height={0.56} position={[x, 0.275, z]} rotation-x={-Math.PI / 2} />
          })}
          <group rotation-y={90 * RAD} position-y={HANDS_AT[0]}><mesh geometry={minuteHand} material={smooth} /></group>
          <group ref={arm} rotation-y={90 * RAD} position-y={HANDS_AT[1]}><mesh geometry={hourHand} material={smooth} /></group>
        </group>
      ) : (
        <>
          <mesh geometry={frame} material={smooth} castShadow receiveShadow />
          <group ref={arm} position={[HINGE[0], 0.05, HINGE[1]]}><mesh geometry={door} material={smooth} castShadow /></group>
        </>
      )}
      <group position-y={isClock ? 0.145 : 0}><Board marks={marks} /></group>
      {onTurn && <TapHere at={grip(value)} to={grip(value + way)} sway />}
      <Board onTouch={onTurn && ((phase, at) => { if (phase !== 'up') touch(at) })} />
    </>
  )
}
