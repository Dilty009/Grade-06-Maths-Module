import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { ball, box, cone, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { along } from '../angles/angle'
import { clock, hand, HANDS_AT, NUMBERS_AT } from '../angles/TurnScene'
import { two } from './clock'

const hourHand = hand(1.75, 0.24, '#2f73d0')
/** Leaves the red numbers of the second ring free. */
const shortHand = hand(1.42, 0.22, '#2f73d0', 0.45)
const minuteHand = hand(2.72, 0.13, '#12343b')
const secondHand = sculpt([
  { shape: box, colour: '#e2332b', at: [1.07, 0, 0], size: [3.3, 0.02, 0.05] }, { shape: rod, colour: '#e2332b', at: [0, 0, 0], size: [0.15, 0.022, 0.15] },
])
const RAD = Math.PI / 180
const stand = new RoundedBoxGeometry(5.2, 0.3, 1.35, 4, 0.12)
const dark = new THREE.MeshLambertMaterial({ color: '#2b3440' })

/** Chess pieces for the tournament. */
const chess = (() => {
  const parts: Part[] = []
  for (let i = 0; i < 16; i++) parts.push({ shape: box, colour: (i + Math.floor(i / 4)) % 2 ? '#5b3a22' : '#ffe9c4', at: [(i % 4) * 0.4 - 0.6, 0.06, Math.floor(i / 4) * 0.4 - 0.6], size: [0.4, 0.12, 0.4] })
  const piece = (x: number, z: number, colour: string, high: number) => parts.push(
    { shape: rod, colour, at: [x, 0.17, z], size: [0.15, 0.1, 0.15] }, { shape: cone, colour, at: [x, 0.2 + high / 2, z], size: [0.12, high, 0.12] }, { shape: ball, colour, at: [x, 0.2 + high, z], size: 0.1 },
  )
  piece(-0.6, -0.6, '#23303a', 0.55); piece(0.2, -0.6, '#23303a', 0.35); piece(-0.2, 0.2, '#fffaf0', 0.35); piece(0.6, 0.6, '#fffaf0', 0.55)
  return sculpt(parts)
})()

interface Props {
  /** Seconds from midnight. */
  time: number
  /** Runs from here first, in a few seconds. Give a new `run` to run again. */
  from?: number
  run?: number
  /** A second ring with 13 to 00. */
  ring?: boolean
  /** Text of the digital clock. */
  screen?: string
  /** The time between two moments, painted on the face. */
  span?: { from: number; to: number }
  board?: boolean
  closed: boolean
}

/** A large clock, with a digital one in front of it. */
export default function ClockScene({ time, from, run = 0, ring, screen, span, board, closed }: Props) {
  const hands = useRef<(THREE.Group | null)[]>([])
  const show = useRef({ start: from ?? time, goal: time, age: 0, now: from ?? time })
  useEffect(() => {
    const s = show.current
    Object.assign(s, { start: from ?? s.now, goal: time, age: 0 })
  }, [time, from, run])
  useFrame((_, delta) => {
    const s = show.current
    // Demonstrations take longer than a change to another time.
    s.age = Math.min(1, s.age + Math.min(delta, 0.05) / (from === undefined ? 1 : 3.4))
    const t = still ? 1 : from === undefined ? 1 - (1 - s.age) ** 3 : THREE.MathUtils.smoothstep(s.age, 0.1, 1)
    s.now = THREE.MathUtils.lerp(s.start, s.goal, t)
    // While a time is read, the minute hand rests on its mark until the minute is full, as in a station clock. Near the end
    // of a minute it would otherwise point at the next one.
    const reading = from === undefined && t === 1
    const turns = [s.now / 43200, (reading ? Math.floor(s.now / 60) * 60 : s.now) / 3600, s.now / 60]
    hands.current.forEach((h, i) => { if (h) h.rotation.y = (90 - (turns[i] % 1) * 360) * RAD })
  })
  const wedge = useMemo(() => {
    if (!span) return null
    const sweep = ((span.to - span.from) / 43200) * 360
    return new THREE.CircleGeometry(2.1, 48, (90 - (span.from / 43200) * 360 - sweep) * RAD, sweep * RAD)
  }, [span])
  useEffect(() => () => wedge?.dispose(), [wedge])
  if (closed) return null
  return (
    <>
      <group position={[0, 0, screen === undefined ? 1.05 : 0.45]} scale={screen === undefined ? [1.1, 1, 1.1] : [0.92, 1, 0.92]}>
        <mesh geometry={clock} material={smooth} castShadow receiveShadow raycast={() => null} />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, z] = along([0, 0], 60 - i * 30, NUMBERS_AT)
          const [u, w] = along([0, 0], 60 - i * 30, 1.66)
          return (
            <group key={i}>
              <Plate text={String(i + 1)} colour="#fffaf0" ink="#12343b" width={0.62} height={0.56} position={[x, 0.275, z]} rotation-x={-Math.PI / 2} />
              {ring && <Plate text={two((i + 13) % 24)} colour="#fffaf0" ink="#d8343c" width={0.56} height={0.42} position={[u, 0.275, w]} rotation-x={-Math.PI / 2} />}
            </group>
          )
        })}
        {wedge && <mesh geometry={wedge} position-y={0.28} rotation-x={-Math.PI / 2} raycast={() => null}><meshBasicMaterial color="#ff8a1f" transparent opacity={0.5} depthWrite={false} /></mesh>}
        {[ring ? shortHand : hourHand, minuteHand, secondHand].map((shape, i) => (
          <group key={i} ref={(g) => { hands.current[i] = g }} position-y={HANDS_AT[i]}><mesh geometry={shape} material={smooth} raycast={() => null} /></group>
        ))}
      </group>
      {screen !== undefined && (
        <group position={[board ? 0.9 : 0, 0.15, 4.3]}>
          <mesh geometry={stand} material={dark} castShadow raycast={() => null} />
          <Plate text={screen} colour="#c9e6c4" ink="#17331f" width={4.7} height={0.98} position-y={0.156} rotation-x={-Math.PI / 2} />
        </group>
      )}
      {board && <mesh geometry={chess} material={smooth} position={[-2.75, 0, 3.95]} castShadow receiveShadow raycast={() => null} />}
    </>
  )
}
