import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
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

export const clock = sculpt([
  { shape: new THREE.CylinderGeometry(1, 1, 1, 60), colour: '#d8343c', at: [0, 0.12, 0], size: [3.45, 0.24, 3.45] },
  { shape: new THREE.CylinderGeometry(1, 1, 1, 60), colour: '#fffaf0', at: [0, 0.14, 0], size: [3.1, 0.24, 3.1] },
  ...Array.from({ length: 60 }, (_, i): Part => {
    const [x, z] = along([0, 0], i * 6, 2.92)
    return { shape: box, colour: '#12343b', at: [x, 0.265, z], turn: [0, i * 6 * RAD, 0], size: [i % 5 ? 0.12 : 0.24, 0.02, i % 5 ? 0.03 : 0.07] }
  }),
])
export const hand = (length: number, wide: number, colour: string) => sculpt([
  { shape: box, colour, at: [length / 2 - 0.15, 0, 0], size: [length + 0.3, 0.09, wide] }, { shape: rod, colour, at: [0, 0, 0], size: [wide * 1.2, 0.12, wide * 1.2] },
  { shape: new THREE.ConeGeometry(1, 1, 4), colour, at: [length + 0.12, 0, 0], turn: [0, 0, -Math.PI / 2], size: [wide * 1.1, 0.4, wide * 1.1] },
])
const hourHand = hand(1.45, 0.22, '#2f73d0')
const minuteHand = hand(2.25, 0.14, '#12343b')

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
  if (closed) return null
  return (
    <>
      {isClock ? (
        <group position={[CENTRE[0], 0, CENTRE[1]]}>
          <mesh geometry={clock} material={smooth} castShadow receiveShadow />
          {Array.from({ length: 12 }, (_, i) => {
            const [x, z] = along([0, 0], 60 - i * 30, 2.4)
            return <Plate key={i} text={String(i + 1)} colour="#fffaf0" ink="#12343b" width={0.62} height={0.56} position={[x, 0.275, z]} rotation-x={-Math.PI / 2} />
          })}
          <group rotation-y={90 * RAD} position-y={0.44}><mesh geometry={minuteHand} material={smooth} castShadow /></group>
          <group ref={arm} rotation-y={90 * RAD} position-y={0.56}><mesh geometry={hourHand} material={smooth} castShadow /></group>
        </group>
      ) : (
        <>
          <mesh geometry={frame} material={smooth} castShadow receiveShadow />
          <group ref={arm} position={[HINGE[0], 0.05, HINGE[1]]}><mesh geometry={door} material={smooth} castShadow /></group>
        </>
      )}
      <group position-y={isClock ? 0.22 : 0}><Board marks={marks} /></group>
      <Board onTouch={onTurn && ((phase, at) => { if (phase !== 'up') touch(at) })} />
    </>
  )
}
