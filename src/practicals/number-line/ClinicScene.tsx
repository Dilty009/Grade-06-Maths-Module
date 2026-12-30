import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { ball, box, cone, orb, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { PEOPLE, SCALE, signed } from './bmi'
import { below, marksOf } from './line'
import { drop } from './marks'

const LENGTH = 7
const LINE_Z = 1.9
const MARKS = marksOf({ ...SCALE, step: 1 })
const PITCH = LENGTH / (MARKS.length - 1)
const x = (n: number) => ((n - SCALE.from) / (SCALE.to - SCALE.from) - 0.5) * LENGTH
const colourOf = (n: number) => (n < 0 ? '#1d5fb8' : n === 0 ? '#c77700' : '#17693a')

// Everyone has the same shape, size and smile. Only the colour and the letter differ.
const COLOURS = ['#e8554e', '#f08a24', '#8a5cf0', '#1aa39a', '#e0559c', '#3f7fe0', '#4aa84a', '#a8672f']
const person = (colour: string) => sculpt([
  { shape: rod, colour, at: [0, 0.05, 0], size: [0.25, 0.1, 0.25] }, { shape: cone, colour, at: [0, 0.42, 0], size: [0.24, 0.8, 0.24] },
  { shape: orb, colour: '#ffe9cf', at: [0, 0.86, 0], size: 0.23 }, { shape: orb, colour, at: [0, 0.95, -0.03], size: [0.235, 0.17, 0.23] },
  ...[-1, 1].flatMap((s): Part[] => [
    { shape: ball, colour: '#12343b', at: [s * 0.08, 0.86, 0.21], size: 0.03 },
    { shape: ball, colour: '#ffab9c', at: [s * 0.14, 0.79, 0.175], size: [0.035, 0.022, 0.02] },
    { shape: ball, colour, at: [s * 0.2, 0.52, 0.03], turn: [0, 0, s * 0.5], size: [0.06, 0.15, 0.06] },
  ]),
  ...[-2, -1, 0, 1, 2].map((i): Part => ({ shape: ball, colour: '#a8433a', at: [i * 0.024, 0.768 + i * i * 0.005, 0.212], size: 0.014 })),
])
const people = COLOURS.map(person)
const row = sculpt([
  { shape: box, colour: '#fffaf0', at: [0, 0.05, LINE_Z], size: [LENGTH + 0.4, 0.06, 0.1] },
  { shape: cone, colour: '#fffaf0', at: [LENGTH / 2 + 0.32, 0.05, LINE_Z], turn: [0, 0, -Math.PI / 2], size: [0.16, 0.28, 0.16] },
  { shape: cone, colour: '#fffaf0', at: [-LENGTH / 2 - 0.32, 0.05, LINE_Z], turn: [0, 0, Math.PI / 2], size: [0.16, 0.28, 0.16] },
  ...MARKS.flatMap((n, i): Part[] => [
    { shape: rod, colour: n < 0 ? '#8fbdf0' : n === 0 ? '#ffd65a' : '#9ad8a4', at: [x(n), 0.07, LINE_Z], size: [PITCH * 0.44, 0.08, PITCH * 0.44] },
    drop(x(n), LINE_Z, 0, i % 2 ? 1.3 : 0.7, 0.03, 0.055, '#12343b'),
  ]),
])

const place = new THREE.Vector3()
/** One of the eight. It waits at the back, and hops to its mark once that is known. */
function Person({ index, placed, next, lit }: { index: number; placed: boolean; next: boolean; lit: boolean }) {
  const { name, value } = PEOPLE[index]
  const group = useRef<THREE.Group>(null)
  // Two with the same value stand one behind the other.
  const behind = PEOPLE.slice(0, index).some((p) => p.value === value)
  const home = useMemo(() => new THREE.Vector3((index - 3.5) * 0.92, 0, -1.1), [index])
  const goal = useMemo(() => new THREE.Vector3(behind ? below(x(value), -1.25) : x(value), 0.1, LINE_Z - (behind ? 1.25 : 0)), [value, behind])
  const s = useRef({ t: placed ? 1 : 0, landed: placed })
  useFrame(({ clock }, delta) => {
    const g = group.current
    if (!g) return
    const m = s.current
    m.t = placed ? (still ? 1 : Math.min(1, m.t + Math.min(delta, 0.05) / 0.75)) : 0
    place.lerpVectors(home, goal, m.t)
    const beat = still ? 0 : Math.abs(Math.sin(clock.elapsedTime * 5 + index))
    g.position.copy(place)
    g.position.y += Math.sin(m.t * Math.PI) * 1.6 + (next && !placed ? beat * 0.24 : 0) + (lit ? 0.12 + beat * 0.3 : 0)
    g.rotation.y = Math.sin(m.t * Math.PI) * 0.6
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, (placed ? 1 : 1.35) * ((next && !placed) || lit ? 1.15 : 1), 0.2))
    if (m.t === 1 && !m.landed) {
      m.landed = true
      sparkle(goal, '#ffe27a', 16)
    }
  })
  return (
    <group ref={group} position={placed ? goal : home}>
      <mesh geometry={people[index]} material={smooth} castShadow raycast={() => null} />
      <Plate text={name} colour="#fffaf0" ink="#12343b" width={0.3} height={0.3} position={[0, 0.36, 0.25]} rotation-x={-0.3} />
    </group>
  )
}

interface Props {
  /** How many already stand on the line. */
  placed: number
  /** Letters of those the answer is about. */
  lit?: string[]
  onPick?: (n: number) => void
}

/** The number line of the exercise. Press, slide and let go on a mark. */
export default function ClinicScene({ placed, lit = [], onPick }: Props) {
  const [aim, setAim] = useState<number | null>(null)
  const pointed = (e: ThreeEvent<PointerEvent>) => MARKS[THREE.MathUtils.clamp(Math.round((e.point.x / LENGTH + 0.5) * (MARKS.length - 1)), 0, MARKS.length - 1)]
  return (
    <>
      <mesh geometry={row} material={smooth} castShadow receiveShadow raycast={() => null} />
      {MARKS.map((n, i) => <Plate key={n} text={signed(n)} colour={colourOf(n)} width={0.68} height={0.5} position={[below(x(n), i % 2 ? 1.4 : 0.78), 0.14, LINE_Z + (i % 2 ? 1.4 : 0.78)]} rotation-x={-0.95} />)}
      {PEOPLE.map((p, i) => <Person key={p.name} index={i} placed={i < placed} next={i === placed && !!onPick} lit={lit.includes(p.name)} />)}
      {aim !== null && (
        <group position={[x(aim), 0.16, LINE_Z]}>
          <mesh rotation-x={-Math.PI / 2} raycast={() => null}><torusGeometry args={[0.25, 0.05, 8, 28]} /><meshBasicMaterial color="#ffc93c" /></mesh>
          {/* Shows above the finger which mark is meant. */}
          <mesh position-z={-0.95} raycast={() => null}><boxGeometry args={[0.06, 0.03, 1.4]} /><meshBasicMaterial color="#ffc93c" /></mesh>
          <mesh position-z={-1.7} raycast={() => null}><sphereGeometry args={[0.16, 14, 10]} /><meshBasicMaterial color="#ffc93c" /></mesh>
        </group>
      )}
      {onPick && (
        <mesh
          position={[0, 0.12, 2.1]} rotation-x={-Math.PI / 2}
          onPointerDown={(e) => setAim(pointed(e))}
          onPointerMove={(e) => { if (aim !== null) setAim(pointed(e)) }}
          onPointerUp={() => {
            if (aim !== null) onPick(aim)
            setAim(null)
          }}
          onPointerOut={() => setAim(null)}
        >
          <planeGeometry args={[8.2, 4.4]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
