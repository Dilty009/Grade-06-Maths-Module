import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onMoment } from '../fx/bus'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { award, GIVING } from './award'
import { TURNS, clearance } from './turtlePath'
import { useApp } from '../store'
import { isGolden, LAYOUT } from '../turtle/shell'
import { Rider } from './Gala'
import { ACTS, gala } from './parade'
import { metal } from './people/Ceremony'
import { palaceSpot, type Place } from './places'
import { stick } from './Islands'
import { Halo } from './lamps'
import { paint, write } from './paint'
import { sculpt, smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { babyParts, cellAt, giantParts } from './turtle'
import { labels, swimmer, useWorld } from './world'

const tile = new RoundedBoxGeometry(0.9, 0.24, 0.9, 3, 0.1)
const face = new THREE.PlaneGeometry(0.74, 0.74)
const STATES = {
  later: { colour: '#5fae86', ink: '#d5efdf', glow: 0 }, open: { colour: '#fff4d2', ink: '#0d5c63', glow: 0 }, lit: { colour: '#ffc422', ink: '#7a3b00', glow: 0.35 },
}
/** Digits fade out towards their edges, so that they can lie on a glowing cell. */
const digit = (n: number, ink: string) => paint(160, 160, (g) => { g.fillStyle = ink; write(g, String(n), 80, 80, 150) })

function Cell({ index }: { index: number }) {
  const number = LAYOUT[index]
  const state = useWorld((s) => (s.shell.lit.includes(number) ? 'lit' : s.shell.open.includes(number) ? 'open' : 'later'))
  const chosen = useWorld((s) => s.shot === 'shell' && s.shell.chosen === number)
  const { colour, ink, glow } = STATES[state]
  const { at, turn } = useMemo(() => cellAt(index), [index])
  const texture = useMemo(() => digit(number, ink), [number, ink])
  useEffect(() => () => texture.dispose(), [texture])
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const material = useRef<THREE.MeshLambertMaterial>(null)
  const before = useRef(state)
  // From 1 to 0 after the cell lit up: it jumps out, spins and settles.
  const burst = useRef(0)
  useFrame(({ clock }, delta) => {
    const g = inner.current
    if (!g || !group.current || !material.current) return
    if (before.current !== state) {
      if (state === 'lit' && before.current === 'open' && !still) {
        burst.current = 1
        for (const [c, speed] of [['#ffd447', 4], ['#ffffff', 2.6]] as const) sparkle(group.current.getWorldPosition(new THREE.Vector3()), c, 26, speed)
      }
      before.current = state
    }
    burst.current = Math.max(0, burst.current - Math.min(delta, 0.05) / 1.5)
    const t = still ? 0 : clock.elapsedTime
    // Before the turtle gives its last gift, the cells flash in the order of their numbers.
    const flash = useWorld.getState().shot === 'award' ? award.time - GIVING.cells - (number - 1) * GIVING.each : -1
    if (!still && flash >= 0 && flash < 0.1 && burst.current < 0.5) {
      burst.current = 1
      sparkle(group.current.getWorldPosition(new THREE.Vector3()), '#ffd447', 9, 2)
    }
    const b = burst.current
    const up = Math.sin(b * Math.PI) * 1.5 + (chosen ? 0.2 + Math.sin(t * 3) * 0.03 : 0)
    g.position.y += (up - g.position.y) * (still ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.05)))
    g.rotation.y = (1 - (1 - b) ** 2) * Math.PI * 4
    material.current.emissiveIntensity = glow + b * 0.6 + (state === 'open' ? 0.06 + Math.sin(t * 3 + index) * 0.06 : 0)
  })
  return (
    <group ref={group} position={at} quaternion={turn}>
      <group ref={inner}>
        <mesh geometry={tile} castShadow receiveShadow><meshLambertMaterial ref={material} color={colour} emissive={state === 'later' ? '#000000' : '#ffb200'} emissiveIntensity={glow} /></mesh>
        <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.126} raycast={() => null}><meshBasicMaterial map={texture} transparent depthWrite={false} /></mesh>
        {chosen && <mesh rotation-x={-Math.PI / 2} position-y={-0.08} raycast={() => null}><ringGeometry args={[0.5, 0.68, 4, 1, Math.PI / 4]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} /></mesh>}
      </group>
    </group>
  )
}

const GLOWING = { current: 1 }
const ROAMING = 1.9, FAST = 9.5
/** On its way round it is a little smaller than when it comes close. */
const SMALL = 0.82

/** The turtle of the further learning module. It swims round among the islands, dives where the way is narrow, and comes to its button when it is called. */
export default function Turtle({ home, places, tall }: { home: Place; places: Place[]; tall: boolean }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const giving = useWorld((s) => s.shot === 'award')
  const near = useWorld((s) => s.shot === 'shell' || s.shot === 'award')
  const gift = useWorld((s) => s.shell.gift)
  const plain = useWorld((s) => s.shell.plain)
  const golden = useApp((s) => isGolden(s.progress)) && !plain
  const riding = useWorld((s) => s.shot === 'gala')
  const middle = useMemo(() => palaceSpot(tall), [tall])
  const path = useMemo(() => TURNS(tall, home), [tall, home])
  const length = useMemo(() => path.getLength(), [path])
  const place = useRef<THREE.Group>(null)
  /** `way` is how far round it is, from 0 to 1. `trip` is the straight way home after a call. */
  const swim = useRef({ way: 0, x: home.x, z: home.z, turn: 0, depth: 0, scale: 1, trip: null as null | { from: THREE.Vector3; bend: THREE.Vector3; time: number; takes: number } })
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const fins = useRef<THREE.Group>(null)
  const shell = useRef<THREE.Mesh>(null)
  const joy = useRef(0)
  const at = useMemo(() => new THREE.Vector3(), [])
  const shapes = useMemo(() => ({ shell: sculpt(giantParts.shell(golden)), head: sculpt(giantParts.head()), front: sculpt(giantParts.front()), back: sculpt(giantParts.back()) }), [golden])
  useEffect(() => () => Object.values(shapes).forEach((s) => s.dispose()), [shapes])
  useEffect(() => onMoment((m) => { if (m.kind === 'cheer') joy.current = m.size * 0.8 }), [])
  useEffect(() => () => { swimmer.radius = 0 }, [])
  useFrame(({ clock }, delta) => {
    joy.current = Math.max(0, joy.current - Math.min(delta, 0.05))
    const t = still ? 0 : clock.elapsedTime
    const s = swim.current
    const step = Math.min(delta, 0.05)
    const { call, shot, voyage, bridge } = useWorld.getState()
    const parading = shot === 'gala'
    const called = shot === 'shell' || shot === 'award' || call !== null
    const [oldX, oldZ] = [s.x, s.z]
    const away = Math.hypot(home.x - s.x, home.z - s.z)
    if (parading) Object.assign(s, { x: gala.x, z: gala.z, trip: null })
    else if (still) Object.assign(s, { x: home.x, z: home.z, trip: null })
    else if (called) {
      if (!s.trip && away > 0.05) {
        // The last part leads towards the viewer, so that it arrives with its face to the front.
        s.trip = { from: new THREE.Vector3(s.x, 0, s.z), bend: new THREE.Vector3(home.x, 0, home.z - Math.min(5, away * 0.6)), time: 0, takes: THREE.MathUtils.clamp(away / FAST, 0.9, 2.6) }
      }
      if (s.trip) {
        s.trip.time += step
        const k = THREE.MathUtils.smoothstep(s.trip.time / s.trip.takes, 0, 1)
        const { from, bend } = s.trip
        s.x = (1 - k) ** 2 * from.x + 2 * k * (1 - k) * bend.x + k * k * home.x
        s.z = (1 - k) ** 2 * from.z + 2 * k * (1 - k) * bend.z + k * k * home.z
        if (k >= 1) s.trip = null
      }
    } else {
      s.trip = null
      path.getPointAt(s.way, at)
      const gap = Math.hypot(at.x - s.x, at.z - s.z)
      // After a call that came to nothing it first swims back to where it was.
      const part = gap > 0.4 ? Math.min(1, (3 * step) / gap) : 1
      if (part === 1) s.way = (s.way + (step * ROAMING) / length) % 1
      s.x += (at.x - s.x) * part
      s.z += (at.z - s.z) * part
    }
    // From its button it starts a new round.
    if (called && Math.hypot(home.x - s.x, home.z - s.z) < 0.05) s.way = 0
    const moving = Math.hypot(s.x - oldX, s.z - oldZ) > step * 0.3
    if (call === 'coming' && !s.trip && Math.hypot(home.x - s.x, home.z - s.z) < 0.05) {
      useWorld.setState({ call: 'here' })
      joy.current = 1.4
    }
    // It turns the shorter way round.
    const goal = parading ? gala.turn : moving ? Math.atan2(s.x - oldX, s.z - oldZ) : called ? 0 : s.turn
    s.turn += Math.atan2(Math.sin(goal - s.turn), Math.cos(goal - s.turn)) * (still ? 1 : 1 - Math.exp(-(called ? 6 : 2.2) * step))
    s.scale += ((called || still || parading ? 1 : SMALL) - s.scale) * (1 - Math.exp(-3 * step))
    const under = !still && !near && !parading && (voyage !== null || clearance(s, bridge === 'no' ? places : [...places, middle]) < 1.75 * s.scale) ? 1 : 0
    const before = s.depth
    s.depth += (under - s.depth) * (1 - Math.exp(-(called ? 9 : 3.5) * step))
    if (place.current && (before - 0.45) * (s.depth - 0.45) < 0) sparkle(at.set(s.x, -0.9, s.z), '#ffffff', 18, 2.4)
    place.current?.position.set(s.x, -s.depth * 2.4, s.z)
    place.current?.scale.setScalar(s.scale)
    if (place.current) place.current.rotation.y = s.turn
    Object.assign(swimmer, { x: s.x, z: s.z, radius: s.depth > 0.6 ? 0 : 2.3 * s.scale * (1 - s.depth) })
    // On the great parade the golden shell leaves a trail of sparks.
    if (parading && golden && moving && Math.floor(gala.time * 5) !== Math.floor((gala.time - step) * 5)) {
      const back = Math.random() * 2 - 1
      sparkle(at.set(s.x - Math.sin(s.turn + back) * 2.3, -0.5, s.z - Math.cos(s.turn + back) * 2.3), '#ffd447', 7, 1.5)
    }
    const rush = s.trip !== null || (parading && moving)
    // It is glad with the child on the podium, and its back springs up when the child jumps off.
    const off = parading && !still ? gala.time - ACTS.leap : -1
    const spring = off > 0 && off < 1.6 ? -Math.sin(off * 9) * Math.exp(-off * 2.6) * 0.4 : 0
    const glad = !still && ((near && joy.current > 0) || (off > ACTS.podium - ACTS.leap && gala.time < ACTS.name))
    // The shell swells for a moment when it turns to gold.
    const since = giving && !still ? award.time - GIVING.gold : -1
    if (shell.current) shell.current.scale.setScalar(since > 0 && since < 1 ? 1 + Math.sin(since * Math.PI) * 0.1 : 1)
    if (body.current) {
      body.current.position.y = -1.02 + Math.sin(t * 1.1) * 0.06 + (glad ? Math.abs(Math.sin(t * 6)) * 0.22 : 0) + spring
      body.current.rotation.set(Math.sin(t * 0.9) * 0.025, near ? Math.sin(t * 0.4) * 0.03 : Math.sin(t * 0.35) * 0.1, Math.sin(t * 0.7) * 0.03)
    }
    head.current?.rotation.set(-0.4 + Math.sin(t * 1.3) * 0.06, Math.sin(t * 0.6) * 0.25, glad ? Math.sin(t * 9) * 0.18 : 0)
    fins.current?.children.forEach((fin, i) => {
      const side = i % 2 ? 1 : -1
      const stroke = Math.sin(t * (glad || rush ? 8 : 2) + (i > 1 ? 1.4 : 0))
      fin.rotation.set(0, (side > 0 ? 0 : Math.PI) + side * ((i > 1 ? 0.75 : -0.35) + stroke * 0.28), stroke * 0.22 + 0.05)
    })
    const label = labels.get(home.id)
    if (label) stick(label, at.set(home.x + (tall ? 1.1 : 0), -0.6, home.z + 3.8), camera, size)
  })
  const press = () => { if (!near) labels.get(home.id)?.querySelector('button')?.click() }
  return (
    <group ref={place} position={[home.x, 0, home.z]}>
      <group
        ref={body} onClick={press}
        onPointerOver={() => { if (near || labels.get(home.id)) document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <mesh ref={shell} geometry={shapes.shell} material={golden ? metal : smooth} castShadow receiveShadow />
        <group ref={head} position={[0, 0.42, 2.75]}><mesh geometry={shapes.head} material={smooth} castShadow /></group>
        <group ref={fins}>
          {[[-1.5, 1.35], [1.5, 1.35], [-1.35, -1.6], [1.35, -1.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh geometry={i < 2 ? shapes.front : shapes.back} material={smooth} castShadow /></group>)}
        </group>
        {riding && <Rider tall={tall} />}
        {LAYOUT.map((n, i) => (
          <group key={n} onClick={(e) => { if (!near || giving) return; e.stopPropagation(); play('tap'); useWorld.setState((s) => ({ shell: { ...s.shell, chosen: n } })) }}><Cell index={i} /></group>
        ))}
      </group>
      {(riding || giving) && golden && <Halo level={GLOWING} radius={2.7} />}
      {gift && <group position={[1.6, -1, 3]} rotation-y={-0.3} scale={1.7}><Baby /></group>}
    </group>
  )
}

/** A small turtle that hops when something goes well. */
export function Baby({ size = 1 }: { size?: number }) {
  const shape = useMemo(() => sculpt(babyParts()), [])
  useEffect(() => () => shape.dispose(), [shape])
  const group = useRef<THREE.Group>(null)
  const joy = useRef(0)
  useEffect(() => onMoment((m) => { if (m.kind === 'cheer') joy.current = 0.5 + m.size * 0.6 }), [])
  useFrame(({ clock }, delta) => {
    joy.current = Math.max(0, joy.current - Math.min(delta, 0.05))
    const g = group.current
    if (!g || still) return
    const t = clock.elapsedTime
    g.position.y = joy.current > 0 ? Math.abs(Math.sin(t * 8)) * 0.35 : Math.sin(t * 1.6) * 0.015
    g.rotation.set(0, joy.current > 0 ? Math.sin(t * 8) * 0.4 : Math.sin(t * 0.8) * 0.22, 0)
  })
  return <group ref={group} scale={size}><mesh geometry={shape} material={smooth} castShadow /></group>
}
