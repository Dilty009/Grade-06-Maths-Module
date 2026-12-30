import { useMemo } from 'react'
import TapHere from '../../three/TapHere'
import { box, sculpt, smooth } from '../../three/sculpt'
import { bearing, distance, type Spot } from './angle'
import Board, { type Mark, type Touch } from './Board'
import { TAPES } from './figures'

const COLOURS = ['#f29ac0', '#7fd6d0', '#ffd36b']
/** Strips of tape stuck across a white board. */
export default function TapeScene({ marks, tip, closed, onTouch }: { marks: Mark[]; /** An angle for the hand to show. */ tip?: Spot; closed: boolean; onTouch: Touch }) {
  const tapes = useMemo(() => sculpt(TAPES.map(([a, b]: [Spot, Spot], i) => ({
    shape: box, colour: COLOURS[i % 3], at: [(a[0] + b[0]) / 2, 0.13 + i * 0.006, (a[1] + b[1]) / 2], turn: [0, (bearing(a, b) * Math.PI) / 180, 0], size: [distance(a, b) + 0.2, 0.02, 0.2],
  }))), [])
  if (closed) return null
  return (
    <>
      <mesh geometry={tapes} material={smooth} receiveShadow raycast={() => null} />
      <Board pads={[{ at: [0, 1], size: [7.6, 7.6], colour: '#fffdf6' }]} marks={marks} onTouch={onTouch} />
      {tip && <TapHere key={tip.join()} at={[tip[0], 0.3, tip[1]]} />}
    </>
  )
}
