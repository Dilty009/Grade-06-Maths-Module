import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onMoment } from '../fx/bus'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { LAYOUT } from '../turtle/shell'
import type { Place } from './Islands'
import { stick } from './Islands'
import { paint, write } from './paint'
import { sculpt, smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { babyParts, cellAt, giantParts } from './turtle'
import { labels, useWorld } from './world'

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

/** The turtle of the further learning module, swimming between the countries. */
export default function Turtle({ spot }: { spot: Place }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const near = useWorld((s) => s.shot === 'shell')
  const gift = useWorld((s) => s.shell.gift)
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const fins = useRef<THREE.Group>(null)
  const joy = useRef(0)
  const at = useMemo(() => new THREE.Vector3(), [])
  const shapes = useMemo(() => ({ shell: sculpt(giantParts.shell()), head: sculpt(giantParts.head()), front: sculpt(giantParts.front()), back: sculpt(giantParts.back()) }), [])
  useEffect(() => () => Object.values(shapes).forEach((s) => s.dispose()), [shapes])
  useEffect(() => onMoment((m) => { if (m.kind === 'cheer') joy.current = m.size * 0.8 }), [])
  useFrame(({ clock }, delta) => {
    joy.current = Math.max(0, joy.current - Math.min(delta, 0.05))
    const t = still ? 0 : clock.elapsedTime
    const glad = near && !still && joy.current > 0
    if (body.current) {
      body.current.position.y = -1.02 + Math.sin(t * 1.1) * 0.06 + (glad ? Math.abs(Math.sin(t * 6)) * 0.22 : 0)
      body.current.rotation.set(Math.sin(t * 0.9) * 0.025, near ? Math.sin(t * 0.4) * 0.03 : Math.sin(t * 0.35) * 0.16, Math.sin(t * 0.7) * 0.03)
    }
    head.current?.rotation.set(-0.4 + Math.sin(t * 1.3) * 0.06, Math.sin(t * 0.6) * 0.25, glad ? Math.sin(t * 9) * 0.18 : 0)
    fins.current?.children.forEach((fin, i) => {
      const side = i % 2 ? 1 : -1
      const stroke = Math.sin(t * (glad ? 7 : 1.7) + (i > 1 ? 1.4 : 0))
      fin.rotation.set(0, (side > 0 ? 0 : Math.PI) + side * ((i > 1 ? 0.75 : -0.35) + stroke * 0.28), stroke * 0.22 + 0.05)
    })
    const label = labels.get(spot.id)
    if (label) stick(label, at.set(spot.x + (spot.x > 2 ? 1.1 : 0), -0.6, spot.z + 3.1), camera, size)
  })
  const press = () => { if (!near) labels.get(spot.id)?.querySelector('button')?.click() }
  return (
    <group position={[spot.x, 0, spot.z]}>
      <group
        ref={body} onClick={press}
        onPointerOver={() => { if (near || labels.get(spot.id)) document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <mesh geometry={shapes.shell} material={smooth} castShadow receiveShadow />
        <group ref={head} position={[0, 0.42, 2.75]}><mesh geometry={shapes.head} material={smooth} castShadow /></group>
        <group ref={fins}>
          {[[-1.5, 1.35], [1.5, 1.35], [-1.35, -1.6], [1.35, -1.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh geometry={i < 2 ? shapes.front : shapes.back} material={smooth} castShadow /></group>)}
        </group>
        {LAYOUT.map((n, i) => (
          <group key={n} onClick={(e) => { if (!near) return; e.stopPropagation(); play('tap'); useWorld.setState((s) => ({ shell: { ...s.shell, chosen: n } })) }}><Cell index={i} /></group>
        ))}
      </group>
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
