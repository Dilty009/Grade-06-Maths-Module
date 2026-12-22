import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { onMoment } from '../fx/bus'
import { still } from '../lib/motion'
import { sparkle } from './Sparkles'
import { ball, cone, orb, rod, sculpt, smooth } from './sculpt'
import { trunkTip } from './world'

const SKIN = '#8fb0c6'
const DARK = '#7597af'
const PINK = '#f4a6b4'
const RED = '#e0403f'
const GOLD = '#ffc93c'
const JOINTS = 6

const body = sculpt([
  { shape: orb, colour: SKIN, at: [0, 0.78, -0.1], size: [0.64, 0.6, 0.76] },
  // A festival cloth over the back.
  { shape: orb, colour: RED, at: [0, 0.83, -0.16], size: [0.665, 0.6, 0.5] },
  { shape: new THREE.TorusGeometry(1, 0.05, 8, 32), colour: GOLD, at: [0, 0.83, 0.17], size: [0.6, 0.55, 0.9] },
  ...[-0.33, 0.33].flatMap((x) => [0.34, -0.5].flatMap((z) => [
    { shape: rod, colour: SKIN, at: [x, 0.25, z] as [number, number, number], size: [0.22, 0.52, 0.22] as [number, number, number] },
    ...[-0.12, 0, 0.12].map((d) => ({
      shape: ball, colour: '#fdf3e3', at: [x + d, 0.06, z + 0.2 - Math.abs(d) * 0.4] as [number, number, number], size: 0.055,
    })),
  ])),
])
const head = sculpt([
  { shape: orb, colour: SKIN, size: [0.56, 0.54, 0.5] },
  { shape: orb, colour: SKIN, at: [0, -0.16, 0.24], size: [0.36, 0.3, 0.3] },
  { shape: orb, colour: PINK, at: [-0.35, -0.12, 0.32], size: [0.1, 0.075, 0.06] },
  { shape: orb, colour: PINK, at: [0.35, -0.12, 0.32], size: [0.1, 0.075, 0.06] },
  { shape: cone, colour: '#fff7e6', at: [-0.24, -0.38, 0.4], turn: [2.3, 0, 0.15], size: [0.05, 0.22, 0.05] },
  { shape: cone, colour: '#fff7e6', at: [0.24, -0.38, 0.4], turn: [2.3, 0, -0.15], size: [0.05, 0.22, 0.05] },
  // The cap.
  { shape: orb, colour: RED, at: [0, 0.13, 0.04], size: [0.47, 0.45, 0.44] },
  { shape: orb, colour: GOLD, at: [0, 0.34, 0.39], size: 0.075 },
  { shape: orb, colour: GOLD, at: [-0.17, 0.4, 0.31], size: 0.05 },
  { shape: orb, colour: GOLD, at: [0.17, 0.4, 0.31], size: 0.05 },
  { shape: orb, colour: GOLD, at: [0, 0.62, 0], size: 0.1 },
])
const ear = sculpt([
  { shape: orb, colour: DARK, at: [0.36, 0, 0], size: [0.42, 0.5, 0.07] },
  { shape: orb, colour: PINK, at: [0.36, -0.02, 0.045], size: [0.31, 0.38, 0.05] },
])
const eye = sculpt([
  { shape: orb, colour: '#17262e', size: [0.085, 0.105, 0.05] },
  { shape: orb, colour: '#ffffff', at: [0.028, 0.04, 0.04], size: 0.03 },
])
const joint = Array.from({ length: JOINTS }, (_, i) => {
  const radius = 0.165 - i * 0.015
  return sculpt([
    { shape: orb, colour: i % 2 ? DARK : SKIN, size: radius },
    { shape: rod, colour: SKIN, at: [0, -0.08, 0], size: [radius * 0.93, 0.17, radius * 0.93] },
    ...(i === JOINTS - 1 ? [{ shape: orb, colour: PINK, at: [0, -0.17, 0] as [number, number, number], size: [0.085, 0.03, 0.085] as [number, number, number] }] : []),
  ])
})

/** The child's friend on the island. It watches the pointer, cheers for right answers and shakes its head at slips. */
export default function Elephant({ host, ...props }: { host?: boolean; position?: [number, number, number]; scale?: number; rotation?: [number, number, number] }) {
  const all = useRef<THREE.Group>(null)
  const face = useRef<THREE.Group>(null)
  const ears = useRef<(THREE.Group | null)[]>([])
  const eyes = useRef<(THREE.Mesh | null)[]>([])
  const trunk = useRef<(THREE.Group | null)[]>([])
  const mood = useRef({ cheer: 0, size: 1, oops: 0, hello: 1.6, lift: 0, beat: 0 })
  const tip = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => onMoment((moment) => {
    const m = mood.current
    if (moment.kind === 'hello') m.hello = 1.6
    else if (moment.kind === 'oops') m.oops = 0.8
    else {
      m.size = moment.size
      m.cheer = [0.9, 1.8, 6][moment.size - 1]
    }
  }), [])

  useFrame(({ clock, pointer }, delta) => {
    const root = all.current
    const h = face.current
    if (!root || !h) return
    const step = Math.min(delta, 0.05)
    const t = still ? 0 : clock.elapsedTime
    const m = mood.current
    m.cheer = Math.max(0, m.cheer - step)
    m.oops = Math.max(0, m.oops - step)
    m.hello = Math.max(0, m.hello - step)
    const cheering = m.cheer > 0 && !still
    const blend = 1 - Math.exp(-9 * step)

    // Jump with a squash on every landing.
    m.beat = cheering ? m.beat + step * 7 : 0
    const hop = cheering ? Math.abs(Math.sin(m.beat)) : 0
    root.position.y = hop * (0.35 + m.size * 0.16)
    const squash = cheering ? 1 - 0.14 * Math.max(0, 1 - hop * 3) : 1 + Math.sin(t * 2) * 0.012
    root.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
    root.rotation.y = cheering && m.size > 1 ? Math.sin(m.beat * 0.5) * 0.5 : THREE.MathUtils.lerp(root.rotation.y, 0, blend)

    h.rotation.y = m.oops > 0 ? Math.sin(m.oops * 24) * 0.3 * m.oops : THREE.MathUtils.lerp(h.rotation.y, pointer.x * 0.4, blend * 0.4)
    h.rotation.x = THREE.MathUtils.lerp(h.rotation.x, cheering ? -0.25 : 0.05 - pointer.y * 0.12 + Math.sin(t * 1.3) * 0.03, blend * 0.5)
    h.rotation.z = Math.sin(t * 0.9) * 0.04

    const flap = cheering ? Math.sin(m.beat * 2.4) * 0.55 : Math.sin(t * 2.1) * 0.13 + Math.max(0, Math.sin(t * 0.7) - 0.93) * 6 * Math.sin(t * 22)
    ears.current.forEach((e) => { if (e) e.rotation.y = 0.3 + flap })
    const blink = !still && t % 3.7 < 0.13 ? 0.1 : 1
    eyes.current.forEach((e) => e?.scale.set(1, blink, 1))

    // The trunk hangs in an S, and curls up over the head to cheer or to wave.
    m.lift = THREE.MathUtils.lerp(m.lift, cheering || m.hello > 0 ? 1 : 0, blend * 0.7)
    trunk.current.forEach((j, i) => {
      if (!j) return
      const rest = i === 0 ? -0.55 : 0.12 + Math.sin(t * 1.4 - i * 0.5) * 0.06 - (i > 3 ? 0.42 : 0)
      const raised = i === 0 ? -1.75 : -0.24
      j.rotation.x = THREE.MathUtils.lerp(rest, raised, m.lift)
      j.rotation.z = Math.sin(t * (m.lift > 0.5 ? 9 : 1.1) - i * 0.4) * (0.05 + m.lift * 0.09)
    })
    if (host) {
      trunk.current[JOINTS - 1]?.getWorldPosition(tip)
      if (tip.lengthSq() > 0) trunkTip.copy(tip)
      if (cheering && m.size > 1 && Math.random() < 0.3) sparkle(tip, ['#ff5a5f', '#38bdf8', '#4ade80', '#ff9f43'][Math.floor(Math.random() * 4)], 5, 1.4)
    }
  })

  return (
    <group {...props}>
      <group ref={all}>
        <mesh geometry={body} material={smooth} castShadow />
        <group ref={face} position={[0, 1.42, 0.5]}>
          <mesh geometry={head} material={smooth} castShadow />
          {[1, -1].map((side, i) => (
            <group key={side} position={[side * 0.42, 0.08, -0.08]} scale={[side, 1, 1]}>
              <group ref={(g) => { ears.current[i] = g }}><mesh geometry={ear} material={smooth} castShadow /></group>
            </group>
          ))}
          {[-0.2, 0.2].map((x, i) => (
            <mesh key={x} ref={(g) => { eyes.current[i] = g }} geometry={eye} material={smooth} position={[x, 0.0, 0.485]} />
          ))}
          <Trunk joints={trunk.current} at={0} />
        </group>
      </group>
    </group>
  )
}

function Trunk({ joints, at }: { joints: (THREE.Group | null)[]; at: number }) {
  return (
    <group ref={(g) => { joints[at] = g }} position={at ? [0, -0.17, 0] : [0, -0.16, 0.46]}>
      <mesh geometry={joint[at]} material={smooth} castShadow />
      {at + 1 < JOINTS && <Trunk joints={joints} at={at + 1} />}
    </group>
  )
}
