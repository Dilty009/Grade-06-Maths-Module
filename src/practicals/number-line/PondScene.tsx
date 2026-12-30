import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import TapHere from '../../three/TapHere'
import Plate from '../../three/Plate'
import { frogParts } from '../../three/scenery'
import { ball, box, cone, faceted, pebble, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { below, marksOf, nameOn, num, type Line } from './line'
import { drop } from './marks'

const LENGTH = 6.9
const LINE_Z = 0.7
const HOME = new THREE.Vector3(-2.7, 0.42, 3.7)
type Point = [number, number, number]

const frog = sculpt(frogParts)
const petals = (count: number, reach: number, lean: number, colour: string): Part[] => Array.from({ length: count }, (_, i) => {
  const turn = (i / count) * Math.PI * 2 + lean
  return { shape: ball, colour, at: [Math.sin(turn) * reach, 0.16 + lean * 0.12, Math.cos(turn) * reach], turn: [0.9 - lean, turn, 0], size: [0.1, 0.05, 0.2] }
})
const lotus = sculpt([...petals(8, 0.23, 0, '#ff8fc0'), ...petals(6, 0.13, 0.4, '#ffc2dd'), { shape: ball, colour: '#ffc93c', at: [0, 0.24, 0], size: 0.09 }])
const flag = sculpt([
  { shape: rod, colour: '#fff3dc', at: [0, 0.6, 0], size: [0.035, 1.2, 0.035] },
  { shape: box, colour: '#e8432e', at: [0.24, 1.02, 0], size: [0.46, 0.3, 0.03] },
])
const leaf = new THREE.CylinderGeometry(1, 0.94, 0.06, 22, 1, false, 0.35, Math.PI * 2 - 0.5)
const fish = sculpt([
  { shape: ball, colour: '#ff8a3c', at: [0, 0, 0], size: [0.12, 0.04, 0.26] }, { shape: ball, colour: '#fff3dc', at: [0, 0.012, 0.08], size: [0.09, 0.035, 0.1] },
  { shape: cone, colour: '#ffb067', at: [0, 0, -0.32], turn: [Math.PI / 2, 0, 0], size: [0.12, 0.2, 0.03] },
])
const banks = sculpt([
  { shape: pebble, colour: '#8f9aa0', at: [HOME.x, 0.12, HOME.z], size: [0.85, 0.32, 0.6] },
  { shape: pebble, colour: '#a6b1b6', at: [HOME.x + 0.75, 0.05, HOME.z + 0.35], size: [0.35, 0.18, 0.3] },
  ...[[-3.3, -2.3], [-3.05, -2.5], [-2.8, -2.35], [3.2, -2.45], [2.95, -2.3], [3.4, -2.2]].flatMap(([x, z], i): Part[] => [
    { shape: rod, colour: '#5fa743', at: [x, 0.4, z], turn: [0, 0, (i % 3 - 1) * 0.1], size: [0.03, 0.8 + (i % 3) * 0.2, 0.03] },
    { shape: rod, colour: '#8a5a33', at: [x, 0.85 + (i % 3) * 0.1, z], turn: [0, 0, (i % 3 - 1) * 0.1], size: [0.07, 0.26, 0.07] },
  ]),
  ...[[2.7, 3.6, 0.55], [1.7, 4.1, 0.4], [-0.4, 3.9, 0.36], [0.3, -2.2, 0.42], [-1.3, -1.8, 0.5]].map(([x, z, r]): Part => ({ shape: leaf, colour: '#58b368', at: [x, 0.09, z], turn: [0, x * 3, 0], size: [r, 0.7, r] })),
])

function Fish({ offset }: { offset: number }) {
  const group = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!group.current) return
    const t = (still ? 0 : clock.elapsedTime * 0.35) + offset
    group.current.position.set(Math.sin(t) * 2.9, 0.075, 2.9 + Math.cos(t * 1.7) * 0.85)
    group.current.rotation.y = Math.atan2(Math.cos(t) * 2.9, -Math.sin(t * 1.7) * 1.45) + Math.sin(t * 24) * 0.14
  })
  return <mesh ref={group} geometry={fish} material={smooth} raycast={() => null} />
}

function Lotus({ at, size }: { at: Point; size: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const age = useRef(0)
  useFrame((_, delta) => {
    age.current += Math.min(delta, 0.05)
    const t = still ? 1 : Math.min(age.current / 0.5, 1)
    // Opens a little too far and settles.
    mesh.current?.scale.setScalar(size * (1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2) + 0.001)
    if (mesh.current) mesh.current.rotation.y = (1 - t) * 2
  })
  return <mesh ref={mesh} position={at} geometry={lotus} material={smooth} castShadow raycast={() => null} />
}

/** Hops through every stop it is given; null is its rock on the bank. */
function Frog({ path, size, spot }: { path: (number | null)[]; size: number; spot(n: number): THREE.Vector3 }) {
  const group = useRef<THREE.Group>(null)
  const latest = useRef(spot)
  const s = useRef({ stops: [] as THREE.Vector3[], from: HOME.clone(), to: null as THREE.Vector3 | null, t: 0, length: 1 })
  useEffect(() => {
    s.current.stops.push(...path.map((n) => (n === null ? HOME : latest.current(n))))
  }, [path])
  useFrame(({ clock }, delta) => {
    const g = group.current
    const m = s.current
    if (!g) return
    if (!m.to && m.stops.length) {
      m.to = m.stops.shift()!
      m.t = 0
      m.length = m.from.distanceTo(m.to)
    }
    let turn = 0
    if (m.to) {
      m.t = still ? 1 : Math.min(1, m.t + Math.min(delta, 0.05) / (0.3 + m.length * 0.055))
      g.position.lerpVectors(m.from, m.to, m.t)
      g.position.y += Math.sin(m.t * Math.PI) * (0.5 + m.length * 0.16)
      turn = m.length > 0.1 ? Math.atan2(m.to.x - m.from.x, m.to.z - m.from.z) : 0
      if (m.t === 1) {
        m.from.copy(m.to)
        m.to = null
        sparkle(g.position, '#bfefff', 10, 1.6)
      }
    } else g.position.copy(m.from)
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, turn, 0.2)
    const breath = still || m.to ? 0 : Math.sin(clock.elapsedTime * 4) * 0.035
    const stretch = m.to ? Math.sin(m.t * Math.PI) * 0.18 : 0
    g.scale.set(size * (1 - stretch + breath), size * (1 + stretch - breath), size * (1 + stretch))
  })
  return <group ref={group} position={HOME}><mesh geometry={frog} material={smooth} castShadow raycast={() => null} /></group>
}

interface Props {
  line: Line
  /** Where the frog hops next. A new array sets it off. */
  path: (number | null)[]
  /** Numbers already found, which are written behind their flower. */
  found?: number[]
  /** Flowers opened on the marks themselves. */
  picked?: number[]
  ends?: [number, number]
  onPick?: (n: number) => void
}

/** The number line as a row of lily pads. Press, slide and let go on a pad. */
export default function PondScene({ line, path, found = [], picked = [], ends, onPick }: Props) {
  const marks = useMemo(() => marksOf(line), [line])
  const [aim, setAim] = useState<number | null>(null)
  const ring = useRef<THREE.Group>(null)
  const pitch = LENGTH / (marks.length - 1)
  // The leaves leave water between them, so that they can be counted.
  const pad = Math.min(0.34, pitch * 0.42)
  const x = (n: number) => ((n - line.from) / (line.to - line.from) - 0.5) * LENGTH
  const row = useMemo(() => {
    const at = (n: number) => ((n - line.from) / (line.to - line.from) - 0.5) * LENGTH
    return sculpt([
      { shape: box, colour: '#fff3dc', at: [0, 0.1, LINE_Z], size: [7.45, 0.05, 0.09] },
      { shape: cone, colour: '#fff3dc', at: [3.76, 0.1, LINE_Z], turn: [0, 0, -Math.PI / 2], size: [0.17, 0.3, 0.17] },
      ...(line.from < 0 ? [{ shape: cone, colour: '#fff3dc', at: [-3.76, 0.1, LINE_Z] as Point, turn: [0, 0, Math.PI / 2] as Point, size: [0.17, 0.3, 0.17] as Point }] : []),
      ...marks.flatMap((n): Part[] => {
        const written = line.shown.includes(n)
        return [
          { shape: leaf, colour: n === 0 ? '#ffd65a' : written ? '#2f9e4f' : '#54bb63', at: [at(n), 0.13, LINE_Z], turn: [0, n, 0], size: [pad, 0.8, pad] },
          // The mark itself, over the leaf. A written one reaches down to its number.
          drop(at(n), LINE_Z, written ? -0.36 : -0.22, written ? 0.68 : 0.32, 0.175, written ? 0.075 : 0.05, written ? '#12343b' : '#ffffff'),
        ]
      }),
    ])
  }, [line, marks, pad])
  useFrame(({ clock }) => {
    if (!ring.current) return
    ring.current.visible = aim !== null
    if (aim !== null) ring.current.position.x = x(aim)
    ring.current.scale.setScalar(1 + (still ? 0 : Math.sin(clock.elapsedTime * 9) * 0.07))
  })
  const pointed = (e: ThreeEvent<PointerEvent>) => marks[THREE.MathUtils.clamp(Math.round((e.point.x / LENGTH + 0.5) * (marks.length - 1)), 0, marks.length - 1)]
  // Plates may be as wide as the space to the next written number.
  const room = Math.min(...line.shown.slice(1).map((n, i) => n - line.shown[i])) / line.step * pitch
  const wide = Math.min(0.95, room * 0.9)
  return (
    <>
      <mesh position={[0, 0.05, 1.05]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}><planeGeometry args={[7.8, 7.7]} /><meshLambertMaterial color="#4cbfdc" /></mesh>
      <mesh geometry={banks} material={faceted} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={row} material={smooth} castShadow receiveShadow raycast={() => null} />
      {[0, 2.1, 4.4].map((offset) => <Fish key={offset} offset={offset} />)}
      {line.shown.map((n) => (
        <Plate key={n} text={nameOn(line, n)} colour={n < 0 ? '#1d5fb8' : n === 0 ? '#c77700' : '#17693a'} width={wide} height={0.52} position={[below(x(n), 0.95), 0.24, LINE_Z + 0.95]} rotation-x={-0.95} />
      ))}
      {found.map((n) => (
        <group key={n}>
          <Lotus at={[below(x(n), -0.62), 0.1, LINE_Z - 0.62]} size={0.95} />
          <Plate text={num(n)} colour="#b0266e" width={Math.min(0.85, pitch * 1.9)} height={0.52} position={[below(x(n), -1.2), 0.3, LINE_Z - 1.2]} rotation-x={-0.95} />
        </group>
      ))}
      {picked.map((n) => <Lotus key={n} at={[x(n), 0.14, LINE_Z]} size={Math.min(1.15, pitch * 2.1)} />)}
      {ends?.map((n) => <mesh key={n} geometry={flag} material={smooth} position={[x(n), 0.12, LINE_Z - 0.12]} castShadow raycast={() => null} />)}
      <group ref={ring} position={[0, 0.2, LINE_Z]} visible={false}>
        <mesh rotation-x={-Math.PI / 2} raycast={() => null}><torusGeometry args={[pad + 0.06, 0.045, 8, 28]} /><meshBasicMaterial color="#ffc93c" /></mesh>
        {/* Shows above the finger which mark is meant. */}
        <mesh position-z={-1.1} raycast={() => null}><boxGeometry args={[0.06, 0.03, 1.4]} /><meshBasicMaterial color="#ffc93c" /></mesh>
        <mesh position-z={-1.85} raycast={() => null}><sphereGeometry args={[0.16, 14, 10]} /><meshBasicMaterial color="#ffc93c" /></mesh>
      </group>
      <Frog path={path} size={Math.max(0.6, Math.min(1.25, pad * 3.4))} spot={(n) => new THREE.Vector3(x(n), 0.17, LINE_Z)} />
      {onPick && <TapHere at={[-LENGTH * 0.4, 0.3, LINE_Z + 0.1]} to={[LENGTH * 0.4, 0.3, LINE_Z + 0.1]} sway />}
      {onPick && (
        <mesh
          position={[0, 0.2, 0.9]} rotation-x={-Math.PI / 2}
          onPointerDown={(e) => setAim(pointed(e))}
          onPointerMove={(e) => { if (aim !== null) setAim(pointed(e)) }}
          onPointerUp={() => {
            if (aim !== null) onPick(aim)
            setAim(null)
          }}
          onPointerOut={() => setAim(null)}
        >
          <planeGeometry args={[8.2, 5.4]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
