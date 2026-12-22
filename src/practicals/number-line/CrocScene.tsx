import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { paint, write } from '../../three/paint'
import Plate from '../../three/Plate'
import { ball, box, cone, faceted, pebble, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import type { Sign } from './croc'
import { num } from './line'

const CROC_Z = -0.1
const LONG = 2.1
const SKIN = '#4aa84a'

/** One jaw from its hinge at zero towards +x. Teeth point to -z, into the mouth. */
const jaw = (top: boolean) => sculpt([
  { shape: box, colour: SKIN, at: [LONG * 0.5, 0.3, 0.12], size: [LONG, 0.34, 0.36] },
  { shape: ball, colour: SKIN, at: [LONG, 0.3, 0.12], size: [0.26, 0.22, 0.24] },
  { shape: box, colour: '#ff9fb0', at: [LONG * 0.5, 0.3, -0.07], size: [LONG * 0.94, 0.24, 0.06] },
  ...Array.from({ length: 6 }, (_, i): Part => ({ shape: cone, colour: '#ffffff', at: [0.5 + i * 0.3, 0.34, -0.17], turn: [-Math.PI / 2, 0, 0], size: [0.1, 0.24, 0.1] })),
  ...Array.from({ length: 5 }, (_, i): Part => ({ shape: ball, colour: '#3a8f3d', at: [0.3 + i * 0.36, 0.48, 0.16], size: [0.11, 0.06, 0.11] })),
  ...(top ? [
    { shape: ball, colour: SKIN, at: [0.22, 0.56, 0.12], size: 0.25 }, { shape: ball, colour: '#ffffff', at: [0.26, 0.68, 0.14], size: 0.2 }, { shape: ball, colour: '#12343b', at: [0.32, 0.8, 0.16], size: 0.1 },
    { shape: ball, colour: '#2f7a33', at: [LONG + 0.02, 0.5, 0.08], size: 0.06 },
  ] as Part[] : [
    { shape: ball, colour: SKIN, at: [0.22, 0.56, 0.12], size: 0.25 }, { shape: ball, colour: '#ffffff', at: [0.26, 0.68, 0.14], size: 0.2 }, { shape: ball, colour: '#12343b', at: [0.32, 0.8, 0.16], size: 0.1 },
  ] as Part[]),
])
const jaws = [jaw(true), jaw(false)]
const neck = sculpt([{ shape: ball, colour: SKIN, at: [-0.05, 0.28, 0], size: [0.36, 0.26, 0.42] }])
const river = sculpt([
  { shape: box, colour: '#e9d08f', at: [0, 0.03, 1.05], size: [7.8, 0.06, 7.7] },
  { shape: box, colour: '#4cbfdc', at: [0, 0.045, CROC_Z], size: [7.8, 0.07, 3.5] },
  ...[[-3.4, -2.2], [3.3, -2.3], [-0.8, -2.4], [3.5, 2.1], [-3.5, 2.05]].map(([x, z], i): Part => ({ shape: pebble, colour: i % 2 ? '#8f9aa0' : '#a6b1b6', at: [x, 0.1, z], size: [0.4, 0.24, 0.32] })),
  ...[-2.6, -2.2, 1.6, 2.1].map((x): Part => ({ shape: rod, colour: '#5fa743', at: [x, 0.4, -2.35], size: [0.03, 0.8, 0.03] })),
])
const raft = sculpt([
  ...Array.from({ length: 5 }, (_, i): Part => ({ shape: rod, colour: i % 2 ? '#c98b4a' : '#d99c58', at: [0, 0.14, (i - 2) * 0.32], turn: [0, 0, Math.PI / 2], size: [0.16, 1.75, 0.16] })),
])

/** A number on its raft. It hops when it is the one that is eaten first. */
function Raft({ x, text, colour, hop }: { x: number; text: string; colour: string; hop: boolean }) {
  const group = useRef<THREE.Group>(null)
  const age = useRef(9)
  useEffect(() => { if (hop) age.current = 0 }, [hop])
  useFrame(({ clock }, delta) => {
    if (!group.current) return
    age.current += Math.min(delta, 0.05)
    const beat = age.current < 1.2 && !still ? Math.abs(Math.sin(age.current * 5.2)) * 0.6 : 0
    group.current.position.y = beat + (still ? 0 : Math.sin(clock.elapsedTime * 1.8 + x) * 0.03)
    group.current.rotation.z = still ? 0 : Math.sin(clock.elapsedTime * 1.3 + x) * 0.03
  })
  return (
    <group ref={group} position={[x, 0, CROC_Z]}>
      <mesh geometry={raft} material={smooth} castShadow />
      <Plate text={text} colour={colour} width={1.6} height={1.2} position={[0, 0.5, 0]} rotation-x={-1.15} />
    </group>
  )
}

const ANGLE = 0.42

function Croc({ sign, fed }: { sign: Sign | null; fed: boolean }) {
  const group = useRef<THREE.Group>(null)
  const up = useRef<THREE.Mesh>(null)
  const down = useRef<THREE.Mesh>(null)
  const m = useRef({ turn: -Math.PI / 2, angle: 0.2, chomp: 9 })
  useEffect(() => { if (fed) m.current.chomp = 0 }, [fed])
  useFrame(({ clock }, delta) => {
    const s = m.current
    const step = Math.min(delta, 0.05)
    const blend = still ? 1 : 1 - Math.exp(-9 * step)
    s.chomp += step
    s.turn += ((sign === null ? -Math.PI / 2 : sign === '>' ? Math.PI : 0) - s.turn) * blend
    s.angle += ((sign === null ? 0.16 + (still ? 0 : Math.sin(clock.elapsedTime * 2) * 0.1) : sign === '=' ? 0 : ANGLE) - s.angle) * blend
    // Three quick bites when it has chosen well.
    const bite = s.chomp < 1 && !still ? Math.abs(Math.cos(s.chomp * Math.PI * 3)) : 1
    const angle = s.angle * bite
    const apart = sign === '=' ? 0.3 : 0.12
    if (group.current) {
      group.current.rotation.y = s.turn
      group.current.position.set(-Math.cos(s.turn) * LONG * 0.5, 0, CROC_Z + Math.sin(s.turn) * LONG * 0.5)
    }
    if (down.current) {
      down.current.rotation.y = -angle
      down.current.position.z += (apart - down.current.position.z) * blend
    }
    if (up.current) {
      up.current.rotation.y = angle
      up.current.position.z += (-apart - up.current.position.z) * blend
    }
  })
  return (
    <group ref={group}>
      <mesh geometry={neck} material={faceted} castShadow />
      <mesh ref={down} geometry={jaws[1]} material={faceted} castShadow />
      {/* The same jaw seen in a mirror. */}
      <mesh ref={up} geometry={jaws[0]} scale={[1, 1, -1]} castShadow><meshLambertMaterial vertexColors flatShading side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

/** A short number line with the two numbers marked on it. */
function Ruler({ a, b }: { a: number; b: number }) {
  const texture = useMemo(() => {
    const from = Math.min(a, b, 0) - 1
    const to = Math.max(a, b, 0) + 1
    return paint(1480, 260, (g) => {
      const x = (n: number) => 60 + ((n - from) / (to - from)) * 1340
      g.fillStyle = '#fffaf0'
      g.fillRect(0, 0, 1480, 260)
      g.strokeStyle = g.fillStyle = '#12343b'
      g.lineWidth = 8
      g.beginPath()
      g.moveTo(20, 110)
      g.lineTo(1455, 110)
      g.moveTo(1430, 88)
      g.lineTo(1458, 110)
      g.lineTo(1430, 132)
      for (let n = from; n <= to; n++) {
        g.moveTo(x(n), n === 0 ? 76 : 90)
        g.lineTo(x(n), n === 0 ? 144 : 130)
      }
      g.stroke()
      if (a && b) write(g, '0', x(0), 200, 76)
      for (const [n, colour] of [[a, '#b0266e'], [b, '#1d5fb8']] as const) {
        g.fillStyle = colour
        g.beginPath()
        g.arc(x(n), 110, 27, 0, Math.PI * 2)
        g.fill()
        write(g, num(n), x(n), 202, 96)
      }
    })
  }, [a, b])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={[0, 0.3, 3.3]} rotation-x={-1.2}><planeGeometry args={[7.4, 1.3]} /><meshLambertMaterial map={texture} /></mesh>
}

interface Props {
  left: number
  /** Null while the child still looks for it. */
  right: number | null
  sign: Sign | null
  /** The croc has got it right. */
  fed: boolean
  /** The right number for the line, once it may be shown. */
  ruler: [number, number] | null
}

export default function CrocScene({ left, right, sign, fed, ruler }: Props) {
  return (
    <>
      <mesh geometry={river} material={smooth} receiveShadow />
      <Raft x={-2.75} text={num(left)} colour="#b0266e" hop={fed && sign === '>'} />
      <Raft x={2.75} text={right === null ? '?' : num(right)} colour="#1d5fb8" hop={fed && sign === '<'} />
      <Croc sign={sign} fed={fed} />
      {ruler && <Ruler a={ruler[0]} b={ruler[1]} />}
    </>
  )
}
