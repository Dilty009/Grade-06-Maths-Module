import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { onMoment } from '../fx/bus'
import { still } from '../lib/motion'
import { atGate, DOORWAY } from './footpath'
import type { Place } from './places'
import { spaceShot } from './planets'
import { gala } from './parade'
import { useWorld, view, type Shot } from './world'

interface Framing { focus: THREE.Vector3; from: THREE.Vector3; keep: THREE.Vector3[]; fill: number }
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

const TABLE: Record<'lesson' | 'play' | 'finale', Framing> = {
  play: { focus: v(0, 0, 0.75), from: v(0, 1.22, 1), keep: [v(-3.95, 0, 5), v(3.95, 0, 5), v(-3.95, 0, -2.8), v(0, 2.0, -3.75)], fill: 0.99 },
  lesson: { focus: v(0, 0.9, -1.6), from: v(-0.42, 0.42, 1), keep: [v(-2.9, 0, 0), v(2.9, 0, 0), v(0, 2.9, -3.7), v(0, -0.3, 1)], fill: 0.9 },
  finale: { focus: v(0.15, 3.25, -4), from: v(0, -0.01, 1), keep: [v(-1.7, 0.2, -3.7), v(2.3, 0.2, -3.7), v(0, 6.7, -4), v(0, -0.2, -3)], fill: 0.98 },
}

function onMap(all: Place[], turtle: Place, palace: Place, shot: Shot, country: number | null, chest?: string, hop?: { from: string; to: string; step: string } | null, leaving?: { from: number; step: string }): Framing {
  if (shot === 'shell') {
    const { x, z } = turtle
    return { focus: v(x, -0.3, z + 0.4), from: v(0, 1.75, 1), keep: [v(x - 2.35, -0.5, z), v(x + 2.35, -0.5, z), v(x, 0, z - 2.5), v(x, -0.6, z + 3.5)], fill: 0.97 }
  }
  if (shot === 'award') {
    const { x, z } = turtle
    return { focus: v(x + 0.55, 0.35, z + 2), from: v(0.1, 0.42, 1), keep: [v(x - 2.4, -0.8, z + 1.5), v(x + 3.7, -0.8, z + 3), v(x, 2.2, z), v(x + 2.5, 1.9, z + 3.3), v(x, -1, z + 4.6)], fill: 0.95 }
  }
  if (shot === 'palace') {
    const { x, z } = palace
    return { focus: v(x, 1.5, z), from: v(0.1, 0.42, 1), keep: [v(x - 2.7, 0, z + 1), v(x + 2.7, 0, z + 1), v(x, 4.6, z - 0.8), v(x, -0.8, z + 2.6)], fill: 0.95 }
  }
  const treasure = all.find((p) => p.id === chest)
  if (treasure) {
    const { x, z } = treasure
    return { focus: v(x, 0.95, z + 0.9), from: v(0.12, 0.34, 1), keep: [v(x - 1.5, 0, z + 1), v(x + 1.3, 0, z + 1), v(x, 2.35, z + 1), v(x, -0.4, z + 1.6)], fill: 0.95 }
  }
  const gate = leaving && all.find((p) => p.gate && p.country === leaving.from)
  if (gate) {
    const at = (forward: number, side: number, y: number) => atGate(gate, forward, side).setY(y)
    if (leaving!.step === 'shore') {
      // From the side: out of the gate and straight on into the boat.
      const eye = at(0, 1, 0).sub(at(0, 0, 0)).setY(0.42)
      return { focus: at(1.7, 0, 0.5), from: eye, keep: [at(-0.2, 0, 0), at(gate.radius + 2.9, 0, -0.8), at(DOORWAY, 0, 2.95), at(1.5, 1.6, -0.9)], fill: 0.92 }
    }
    // From the front, half turned to the door, and closer when the light comes.
    const turn = -gate.through * 0.45, near = leaving!.step === 'light'
    return {
      focus: at(near ? 0.3 : 0.1, near ? 0 : 0.2, near ? 0.95 : 1.1), from: v(Math.sin(turn), near ? 0.3 : 0.42, Math.cos(turn)),
      keep: near ? [at(DOORWAY, -1.05, 0.1), at(DOORWAY, 1.05, 0.1), at(DOORWAY, 0, 2.15), at(-0.7, 0.6, -0.05)] : [at(DOORWAY, -1.5, 0), at(DOORWAY, 1.5, 0), at(DOORWAY, 0, 3), at(-0.8, 0.9, -0.6)], fill: 0.95,
    }
  }
  const [from, to] = [hop?.from, hop?.to].map((id) => all.find((p) => p.id === id))
  if (hop && from && to) {
    const middle = v((from.x + to.x) / 2, 0.3, (from.z + to.z) / 2)
    // Both islands while the lock breaks, then closer to the bridge.
    const near = hop.step === 'build' || hop.step === 'walk'
    const ends = [from, to].flatMap((p) => (near ? [v(p.x + 0.1, 0, p.z + 1.1), v(p.x + 0.8, 1.5, p.z + 0.9)] : [v(p.x - p.radius, 0, p.z), v(p.x + p.radius, 0, p.z), v(p.x, 2.6, p.z), v(p.x, -0.6, p.z + p.radius)]))
    return { focus: middle, from: v(0.1, 0.72, 1), keep: ends, fill: 0.9 }
  }
  const places = shot === 'map' && country !== null ? all.filter((p) => p.country === country) : all
  const { x, z } = all[0]
  if (shot === 'choose') {
    return { focus: v(x + 0.1, 0.72, z + 1), from: v(0, 0.16, 1), keep: [v(x - 1, 0, z + 1), v(x + 1.2, 0, z + 1), v(x, 1.75, z + 1), v(x, -0.1, z + 1.2)], fill: 0.95 }
  }
  if (shot === 'dress') {
    return { focus: v(x + 0.1, 0.78, z + 1), from: v(0, 0.13, 1), keep: [v(x - 0.65, 0, z + 1), v(x + 0.85, 0, z + 1), v(x + 0.1, 1.98, z + 1), v(x + 0.1, -0.08, z + 1.2)], fill: 0.95 }
  }
  if (shot === 'login') {
    return { focus: v(x, 1.6, z), from: v(0.12, 0.14, 1), keep: [v(x - 2.3, 0, z), v(x + 2.3, 0, z), v(x, 3.95, z - 1.5), v(x, -0.6, z + 2)], fill: 0.97 }
  }
  // Space below for the name buttons, which look bigger from far away.
  const room = shot === 'world' ? 6 : 2.6
  // And at the sides of the world for the turtle, which swims round every country.
  const side = shot === 'world' ? 2.6 : 0.2
  const xs = places.flatMap((p) => [p.x - p.radius - side, p.x + p.radius + side])
  const near = Math.max(...places.map((p) => p.z + p.radius)) + room
  const far = Math.min(...places.map((p) => p.z - p.radius))
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  return {
    focus: v((left + right) / 2, 0, (near + far) / 2), from: v(0, 1.25, 1),
    keep: [v(left, 0, near - room), v(right, 0, near - room), v(left, 0, far), v(right, 1.4, far), v((left + right) / 2, -0.5, near)], fill: 0.98,
  }
}

const trial = new THREE.PerspectiveCamera(36, 1, 0.1, 400)

/** The nearest spot from which everything in `keep` is in the picture, whatever the shape of the screen. */
function standAt({ focus, from, keep, fill }: Framing, aspect: number) {
  trial.aspect = aspect
  trial.updateProjectionMatrix()
  const way = from.clone().normalize()
  const point = new THREE.Vector3()
  let near = 3
  let far = 140
  for (let i = 0; i < 15; i++) {
    const distance = (near + far) / 2
    trial.position.copy(focus).addScaledVector(way, distance)
    trial.lookAt(focus)
    trial.updateMatrixWorld()
    const fits = keep.every((k) => {
      point.copy(k).applyMatrix4(trial.matrixWorldInverse)
      if (point.z > -0.5) return false
      point.applyMatrix4(trial.projectionMatrix)
      return Math.abs(point.x) < fill && Math.abs(point.y) < fill
    })
    if (fits) far = distance
    else near = distance
  }
  return far
}

/** Flies the camera between shots and keeps each shot inside the uncovered part of the window. */
export default function Rig({ places, turtle, palace }: { places: Place[]; turtle: Place; palace: Place }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const now = useRef({ at: v(0, 9, 14), look: v(0, 0, 0), x: 0, y: 0, width: 0, height: 0, scene: '', settle: 0, beyond: false, kick: 0, dive: 0, key: '', goal: v(0, 9, 14), focus: v(0, 0, 0) })
  const aim = useMemo(() => v(0, 0, 0), [])
  useEffect(() => onMoment((m) => {
    if (m.kind === 'cheer' && m.size === 2) now.current.kick = 1
  }), [])

  // Runs before the drag handlers, so they always see this frame's camera.
  useFrame(({ size, clock }, delta) => {
    const { shot, finale, diving, country, island, chest, hop, voyage, landing, flight } = useWorld.getState()
    if (!shot) return
    const n = now.current
    const leaving = voyage && (voyage.step === 'gate' || voyage.step === 'light' || voyage.step === 'shore') ? voyage : undefined
    const table = shot === 'lesson' || shot === 'play'
    const scene = shot === 'space' ? 'space' : table ? 'table' : 'map'
    const tall = size.width < size.height * 1.05
    const aspect = view.width / view.height
    const key = `${shot}${finale !== null}${aspect.toFixed(3)}${places.length}${places[1].x}${country}${chest?.isle}${hop?.to}${hop?.step === 'build' || hop?.step === 'walk'}${leaving?.step}${landing}${flight?.step}${tall}`
    if (key !== n.key) {
      const framing = shot === 'space' ? spaceShot(tall, landing, flight) : table ? TABLE[finale !== null ? 'finale' : shot] : onMap(places, turtle, palace, shot, country, chest?.isle, hop, leaving)
      n.key = key
      n.focus.copy(framing.focus)
      n.goal.copy(framing.focus).addScaledVector(framing.from.clone().normalize(), standAt(framing, aspect))
    }
    // The parade has a camera of its own, which moves all the time.
    if (shot === 'gala') {
      n.goal.copy(gala.eye)
      n.focus.copy(gala.look)
    }
    // While all is white the camera goes to the other side of the gate.
    const cut = leaving?.step === 'shore' && !n.beyond
    n.beyond = leaving?.step === 'shore'
    const jump = still || cut || n.width === 0 || n.scene !== scene
    if (jump) {
      // Out of space the map lies far below, and the camera sinks down to it.
      const fall = n.scene === 'space' && scene === 'map'
      n.settle = fall ? 1 : 0
      n.look.copy(n.focus)
      // Come out of the clouds a little too far away, then settle.
      n.at.copy(n.goal).sub(n.focus).multiplyScalar(still ? 1 : cut ? 1.08 : fall ? 2.7 : scene === 'space' ? 1.35 : 1.7).add(n.focus)
      n.scene = scene
      n.dive = 0
    }
    const step = Math.min(delta, 0.05)
    n.settle = Math.max(0, n.settle - step / 2.6)
    const ease = jump && still ? 1 : 1 - Math.exp(-(scene === 'space' ? (landing !== null ? 2.4 : 1.9) : n.settle ? 1.5 : finale !== null ? 2.2 : shot === 'gala' ? gala.pace : shot === 'world' || shot === 'map' || shot === 'shell' || shot === 'award' ? 2.6 : 3.6) * step)
    n.at.lerp(n.goal, ease)
    n.look.lerp(n.focus, ease)
    const slide = jump ? 1 : 1 - Math.exp(-6 * step)
    n.x += (view.x - n.x) * slide
    n.y += (view.y - n.y) * slide
    n.width += (view.width - n.width) * slide
    n.height += (view.height - n.height) * slide
    n.kick *= Math.exp(-5 * step)
    n.dive += ((diving ? 1 : 0) - n.dive) * (1 - Math.exp(-5 * step))

    camera.position.copy(n.at)
    aim.copy(n.look)
    if (!still && shot !== 'play') {
      camera.position.x += Math.sin(clock.elapsedTime * 0.3) * 0.22
      camera.position.y += Math.sin(clock.elapsedTime * 0.23) * 0.1
    }
    if (n.dive > 0.01 && !table) {
      const home = places.find((p) => p.id === island) ?? places[0]
      camera.position.lerp(v(home.x, 3.2, home.z + 5), n.dive * 0.9)
      aim.lerp(v(home.x, 0.4, home.z), n.dive)
    }
    camera.lookAt(aim)
    camera.fov = 36 - n.kick * 1.6
    camera.aspect = n.width / n.height
    // The frame of the shot is the open part; the camera also draws what lies behind the panels.
    camera.setViewOffset(n.width, n.height, -n.x, -n.y, size.width, size.height)
    camera.updateMatrixWorld()
  }, -1)
  return null
}
