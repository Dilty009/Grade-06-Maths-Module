import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { knock, play } from '../lib/sound'
import { footpath, spanOf, TREAD } from './footpath'
import Child from './people/Child'
import { depths, type Place } from './places'
import { ball, box, rod, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

/** Seconds in which a bridge is built, and in which the child walks over it. */
export const BUILDING = 2.5, WALKING = 3.6
const GAP = 0.27, FALL = 0.42
const ROPE = '#f4e3bd'
/** The knobs of the posts have the colour of the country. */
const KNOBS = ['#ff5a4f', '#2f8f6b', '#ff86bd']
const board = (colour: string, i: number): Part[] => [
  { shape: box, colour: i ? '#c98a4b' : '#b87639', size: [0.92, 0.08, GAP * 0.9] },
  ...[-0.42, 0.42].flatMap((x): Part[] => [
    { shape: rod, colour: ROPE, at: [x, 0.36, 0], turn: [Math.PI / 2, 0, 0], size: [0.028, GAP * 1.12, 0.028] },
    ...(i ? [] : [{ shape: rod, colour: '#8a5a33', at: [x, 0.19, 0], size: [0.04, 0.42, 0.04] }, { shape: ball, colour, at: [x, 0.43, 0], size: 0.075 }] as Part[]),
  ]),
]
const BOARDS = KNOBS.map((colour) => [0, 1].map((i) => sculpt(board(colour, i))))
const spare = new THREE.Object3D(), spot = new THREE.Vector3()

/** A wooden bridge between two islands of a country. Plank after plank falls into its place when the second one opens. */
export function Bridge({ from, to }: { from: Place; to: Place }) {
  const phase = useWorld((s) => {
    if (!s.isles.includes(from.id) || !s.isles.includes(to.id)) return 'no'
    if (s.hop?.to !== to.id) return 'yes'
    return s.hop.step === 'build' ? 'coming' : s.hop.step === 'walk' ? 'yes' : 'no'
  })
  const all = useRef<(THREE.InstancedMesh | null)[]>([])
  const group = useRef<THREE.Group>(null)
  const state = useRef({ time: phase === 'yes' ? 99 : 0, landed: 0, drawn: -1 })
  const planks = useMemo(() => {
    const span = spanOf(from, to)
    // An odd number, so that both ends have posts.
    const count = Math.max(5, Math.floor(span.length / GAP / 2) * 2 + 1)
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count
      return { at: span.at(t).setY(span.at(t).y + TREAD - 0.04), turn: new THREE.Euler(-span.slope(t), span.turn, 0, 'YXZ'), long: span.length / count / GAP, when: (i / (count - 1)) * (BUILDING - FALL - 0.25) }
    })
  }, [from, to])
  useFrame((_, delta) => {
    const s = state.current
    s.time = phase === 'yes' ? 99 : phase === 'no' ? 0 : still ? 99 : s.time + Math.min(delta, 0.05)
    if (group.current) {
      group.current.visible = s.time > 0
      // An island that dives takes its bridges along.
      group.current.position.y = Math.min(depths.get(from.id) ?? 0, depths.get(to.id) ?? 0)
    }
    if (phase === 'no') s.landed = 0
    if (s.drawn === s.time && all.current[0]?.userData.of === planks) return
    s.drawn = s.time
    planks.forEach(({ at, turn, when, long }, i) => {
      const k = THREE.MathUtils.clamp((s.time - when) / FALL, 0, 1)
      // Falls, and springs a little when it lands.
      spare.position.copy(at).y += (1 - k * k) * 2.6
      spare.rotation.copy(turn)
      spare.rotation.z = (1 - k) * (i % 2 ? 1.4 : -1.4)
      const size = k > 0 ? 0.4 + 0.6 * k + Math.sin(k * Math.PI) * 0.25 : 0.0001
      spare.scale.set(size, size, size * long)
      spare.updateMatrix()
      all.current[i % 2]?.setMatrixAt(i >> 1, spare.matrix)
      if (phase === 'coming' && k === 1 && i >= s.landed) {
        s.landed = i + 1
        knock(i)
        sparkle(spot.copy(at), i % 2 ? '#ffd447' : '#ffffff', 8, 1.5)
        if (s.landed === planks.length) {
          play('found')
          for (const end of [0, 0.5, 1]) sparkle(spanOf(from, to).at(end), '#ffd447', 18, 2.6)
        }
      }
    })
    all.current.forEach((m) => { if (m) { m.instanceMatrix.needsUpdate = true; m.userData.of = planks } })
  })
  return (
    <group ref={group}>
      {BOARDS[from.country].map((shape, i) => {
        const count = i ? planks.length >> 1 : (planks.length + 1) >> 1
        return <instancedMesh key={`${i}-${count}`} ref={(m) => { all.current[i] = m }} args={[shape, smooth, count]} frustumCulled={false} raycast={() => null} castShadow receiveShadow />
      })}
    </group>
  )
}

/** The child walks over the new bridge to the island that has just opened. */
export default function Crossing({ places }: { places: Place[] }) {
  const character = useCharacter((s) => s.character)
  const hop = useWorld((s) => s.hop)!
  const child = useRef<THREE.Group>(null)
  const state = useRef({ time: 0, steps: 0 })
  const walking = useRef(true)
  const way = useMemo(() => {
    const [from, to] = [hop.from, hop.to].map((id) => places.find((p) => p.id === id)!)
    return footpath(from, to)
  }, [places, hop.from, hop.to])
  useFrame((_, delta) => {
    const g = child.current
    if (!g) return
    const s = state.current
    s.time += Math.min(delta, 0.05)
    const t = still ? 1 : Math.min(1, s.time / (WALKING - 0.25))
    walking.current = t < 1
    follow(g, way, t, delta)
    const steps = Math.floor(t * way.getLength() * 1.6)
    if (steps > s.steps && t < 1) sparkle(spot.copy(g.position), '#fff1c4', 5, 0.8)
    s.steps = steps
  })
  return <group ref={child} position={way.getPointAt(0)}>{character && <Child character={character} walking={walking} scale={0.74} />}</group>
}

const ahead = new THREE.Vector3()
/** Puts a walker on the way, looking where it goes. At the end it turns to the viewer. */
export function follow(g: THREE.Group, way: THREE.Curve<THREE.Vector3>, t: number, delta: number) {
  way.getPointAt(t, g.position)
  way.getTangentAt(Math.min(0.999, t), ahead)
  const goal = t < 1 ? Math.atan2(ahead.x, ahead.z) : 0
  const turn = Math.atan2(Math.sin(goal - g.rotation.y), Math.cos(goal - g.rotation.y))
  g.rotation.y += turn * (still ? 1 : 1 - Math.exp(-11 * Math.min(delta, 0.05)))
}
