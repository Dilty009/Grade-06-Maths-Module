import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import { paint, write } from '../../three/paint'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { ZONES } from './zones'

const WIDTH = 7.4
const TOP = -1.75
const DEPTH = 6.6
const HEIGHT = 0.26
const TRACK_Z = -2.36
const START = -3.3
const FINISH = 3

const INK = new THREE.Color('#12343b')
const WHITE = new THREE.Color('#ffffff')
const PAPER = new THREE.Color('#fffaf0')
const BLACK = new THREE.Color('#3b4650')
const PICKED = new THREE.Color('#ffc93c')
const HELP = new THREE.Color('#9be7c0')
const ZONE_COLOURS = ZONES.map((z) => new THREE.Color(z.colour))

const wheel = (x: number, z: number, size = 0.12): Part =>
  ({ shape: rod, colour: '#2b3440', at: [x, size, z], turn: [Math.PI / 2, 0, 0], size: [size, 0.08, size] })
const tukTuk = sculpt([
  { shape: box, colour: '#d8343c', at: [-0.05, 0.27, 0], size: [0.78, 0.24, 0.46] },
  { shape: box, colour: '#d8343c', at: [0.33, 0.33, 0], turn: [0, 0, 0.35], size: [0.16, 0.36, 0.34] },
  { shape: box, colour: '#2b3440', at: [-0.1, 0.72, 0], size: [0.74, 0.07, 0.5] },
  { shape: box, colour: '#fff3dc', at: [-0.42, 0.52, 0], size: [0.06, 0.36, 0.44] },
  ...[-0.2, 0.2].map((z): Part => ({ shape: rod, colour: '#2b3440', at: [0.2, 0.55, z], size: [0.025, 0.36, 0.025] })),
  { shape: ball, colour: '#ffd447', at: [0.42, 0.34, 0], size: 0.07 },
  { shape: ball, colour: '#ffd447', at: [-0.1, 0.8, 0], size: 0.09 },
  wheel(0.36, 0), wheel(-0.26, 0.23), wheel(-0.26, -0.23),
])
const tortoise = sculpt([
  { shape: ball, colour: '#4c8a3a', at: [0, 0.24, 0], size: [0.34, 0.27, 0.27] },
  { shape: ball, colour: '#7cba56', at: [0, 0.4, 0], size: [0.17, 0.13, 0.15] },
  { shape: ball, colour: '#7cba56', at: [0.2, 0.3, 0.1], size: 0.09 }, { shape: ball, colour: '#7cba56', at: [-0.2, 0.3, 0.1], size: 0.09 },
  { shape: ball, colour: '#c9d977', at: [0.42, 0.3, 0], size: [0.14, 0.13, 0.12] },
  { shape: ball, colour: '#20262c', at: [0.5, 0.35, 0.08], size: 0.03 }, { shape: ball, colour: '#20262c', at: [0.5, 0.35, -0.08], size: 0.03 },
  ...[-0.2, 0.2].flatMap((x) => [-0.18, 0.18].map((z): Part => ({ shape: ball, colour: '#c9d977', at: [x, 0.07, z], size: [0.09, 0.09, 0.08] }))),
])
const road = sculpt([
  { shape: box, colour: '#6d7a85', at: [0, 0.02, 0], size: [7.5, 0.04, 1] },
  ...Array.from({ length: 11 }, (_, i): Part => ({ shape: box, colour: '#fff7e2', at: [-3.4 + i * 0.6, 0.045, 0], size: [0.3, 0.01, 0.05] })),
  // The chequered finishing line, with its flags.
  ...Array.from({ length: 12 }, (_, i): Part => ({
    shape: box, colour: (i + Math.floor(i / 6)) % 2 ? '#20262c' : '#ffffff', at: [3.38 + Math.floor(i / 6) * 0.15, 0.045, -0.415 + (i % 6) * 0.166], size: [0.15, 0.02, 0.166],
  })),
  ...[-0.48, 0.48].flatMap((z): Part[] => [
    { shape: rod, colour: '#fff7e2', at: [3.45, 0.5, z], size: [0.03, 1, 0.03] },
    { shape: box, colour: '#ee7a12', at: [3.28, 0.86, z], size: [0.34, 0.24, 0.03] },
  ]),
])

/** Rolls towards a place on the road, from 0 at the start to 1 at the finish. */
function Racer({ shape, at, z, hop }: { shape: THREE.BufferGeometry; at: number; z: number; hop: number }) {
  const group = useRef<THREE.Group>(null)
  const goal = START + (FINISH - START) * Math.min(at, 1)
  useFrame(({ clock }, delta) => {
    const g = group.current
    if (!g) return
    const before = g.position.x
    g.position.x = THREE.MathUtils.lerp(before, goal, still ? 1 : 1 - Math.exp(-2.5 * Math.min(delta, 0.05)))
    const moving = !still && Math.abs(goal - g.position.x) > 0.004
    const beat = clock.elapsedTime * 13
    g.position.y = 0.04 + (moving ? Math.abs(Math.sin(beat)) * hop : 0)
    g.rotation.z = moving ? Math.sin(beat) * hop * 0.8 : 0
  })
  return <group ref={group} position={[START, 0.04, z]}><mesh geometry={shape} material={smooth} castShadow /></group>
}

interface SceneProps {
  size: number
  cells: (number | null)[]
  /** Squares under the finger, or the number just found. */
  picked: number[]
  found: boolean
  /** A square to look at, when the child is stuck. */
  help: number | null
  /** How far along the road each one is, from 0 to 1. */
  child: number
  rival: number
  locked: boolean
  onSlide(from: number, to: number): void
  onLift(from: number, to: number): void
}

export default function GridScene({ size, cells, picked, found, help, child, rival, locked, onSlide, onLift }: SceneProps) {
  const boxes = useRef<THREE.InstancedMesh>(null)
  const digits = useRef<(THREE.InstancedMesh | null)[]>([])
  const [w, d] = [WIDTH / size, DEPTH / size]
  const tile = useMemo(() => new RoundedBoxGeometry(w * 0.93, HEIGHT, d * 0.93, 2, 0.05), [w, d])
  const face = useMemo(() => new THREE.PlaneGeometry(Math.min(w, d) * 0.9, Math.min(w, d) * 0.9).rotateX(-Math.PI / 2), [w, d])
  const inks = useMemo(() => Array.from({ length: 10 }, (_, n) => paint(96, 96, (g) => {
    g.fillStyle = '#fff'
    write(g, String(n), 48, 48, 92)
  })), [])
  useEffect(() => () => {
    tile.dispose()
    face.dispose()
  }, [tile, face])
  useEffect(() => () => inks.forEach((t) => t.dispose()), [inks])

  /** Where each digit stands among the copies of the same digit. */
  const { slot, count } = useMemo(() => {
    const count = Array.from({ length: 10 }, () => 0)
    return { slot: cells.map((n) => (n === null ? 0 : count[n]++)), count }
  }, [cells])
  const state = useMemo(() => ({
    time: 0, foundAt: 0, matrix: new THREE.Matrix4(),
    lift: cells.map(() => 0), colour: cells.map((n) => (n === null ? BLACK : PAPER).clone()), ink: cells.map(() => INK.clone()),
  }), [cells])
  // The colours must be there before the first frame is drawn.
  useLayoutEffect(() => {
    cells.forEach((n, i) => {
      boxes.current?.setColorAt(i, state.colour[i])
      if (n !== null) digits.current[n]?.setColorAt(slot[i], INK)
    })
  }, [cells, slot, state])
  useEffect(() => { state.foundAt = state.time }, [found, state])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    state.time += step
    const glide = still ? 1 : 1 - Math.exp(-16 * step)
    cells.forEach((n, i) => {
      const [r, c] = [Math.floor(i / size), i % size]
      const order = picked.indexOf(i)
      const on = order >= 0
      const fromRight = picked.length - 1 - order
      const goal = on ? (found ? ZONE_COLOURS[Math.floor(fromRight / 3)] : PICKED) : n === null ? BLACK : i === help ? HELP : PAPER
      state.colour[i].lerp(goal, glide)
      state.ink[i].lerp(on && found ? WHITE : INK, glide)
      state.lift[i] += ((on ? 0.16 : i === help && !still ? 0.1 + Math.sin(state.time * 6) * 0.1 : 0) - state.lift[i]) * glide
      let y = HEIGHT / 2 + state.lift[i] - (n === null ? 0.1 : 0)
      if (!still) {
        // The squares rain down when the race opens, and a found number does a wave.
        const fall = Math.max(0, 1 - Math.max(0, state.time - (r + c) * 0.045) / 0.45)
        y += fall * fall * 7
        const wave = state.time - state.foundAt - order * 0.07
        if (on && found && wave > 0 && wave < 0.45) y += Math.sin((wave / 0.45) * Math.PI) * 0.75
      }
      state.matrix.makeTranslation((c - (size - 1) / 2) * w, y, TOP + (r + 0.5) * d)
      boxes.current?.setMatrixAt(i, state.matrix)
      boxes.current?.setColorAt(i, state.colour[i])
      if (n === null) return
      state.matrix.elements[13] += HEIGHT / 2 + 0.006
      digits.current[n]?.setMatrixAt(slot[i], state.matrix)
      digits.current[n]?.setColorAt(slot[i], state.ink[i])
    })
    for (const mesh of [boxes.current, ...digits.current]) {
      if (!mesh) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  const from = useRef<number | null>(null)
  const hit = useMemo(() => ({ plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -HEIGHT), at: new THREE.Vector3() }), [])
  // Read from the ray, so that the finger may run over the edge of the grid.
  const cellAt = (e: ThreeEvent<PointerEvent>) => {
    if (!e.ray.intersectPlane(hit.plane, hit.at)) return null
    const clamp = (n: number) => THREE.MathUtils.clamp(Math.floor(n), 0, size - 1)
    return clamp((hit.at.z - TOP) / d) * size + clamp(hit.at.x / w + size / 2)
  }
  const release = (e: ThreeEvent<PointerEvent>) => {
    const to = cellAt(e)
    if (from.current !== null && to !== null) onLift(from.current, to)
    from.current = null
  }

  return (
    <>
      <instancedMesh ref={boxes} args={[tile, undefined, cells.length]} frustumCulled={false} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      {count.map((n, digit) => n > 0 && (
        <instancedMesh key={digit} ref={(mesh) => { digits.current[digit] = mesh }} args={[face, undefined, n]} frustumCulled={false}>
          <meshBasicMaterial map={inks[digit]} transparent depthWrite={false} toneMapped={false} />
        </instancedMesh>
      ))}
      <mesh
        position={[0, HEIGHT, TOP + DEPTH / 2]} rotation-x={-Math.PI / 2}
        onPointerDown={(e) => {
          if (locked) return
          ;(e.target as Element).setPointerCapture(e.pointerId)
          from.current = cellAt(e)
          if (from.current !== null) onSlide(from.current, from.current)
        }}
        onPointerMove={(e) => {
          const to = from.current === null ? null : cellAt(e)
          if (to !== null) onSlide(from.current!, to)
        }}
        onPointerUp={release}
      >
        <planeGeometry args={[WIDTH + 0.9, DEPTH + 0.7]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <group position={[0, 0.01, TRACK_Z]}>
        <mesh geometry={road} material={smooth} receiveShadow castShadow />
        <Racer shape={tortoise} at={rival} z={-0.24} hop={0.03} />
        <Racer shape={tukTuk} at={child} z={0.25} hop={0.07} />
      </group>
    </>
  )
}
