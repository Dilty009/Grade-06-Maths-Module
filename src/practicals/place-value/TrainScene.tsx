import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onMoment } from '../../fx/bus'
import { still } from '../../lib/motion'
import { play } from '../../lib/sound'
import { useDrag } from '../../three/motion'
import TapHere from '../../three/TapHere'
import { paint, write } from '../../three/paint'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { ZONES } from './zones'

const TRACK_Z = -0.85
const ROW_Z = 2.35
const FLOOR = 0.5
const ENGINE = 1.3
/** Away on the right, at the table, or gone to the left. */
export type Trip = 'coming' | 'here' | 'gone'

interface Train { x: number; moved: number; time: number; arrived: boolean }

/** Sizes and places for a number with this many digits. */
function plan(count: number) {
  const zones = Math.ceil(count / 3)
  const pitch = [0.7, 0.7, 0.7, 0.62, 0.465][zones]
  const wagon = pitch * 3 + 0.3
  const engine = ENGINE * (zones === 4 ? 0.86 : 1)
  const right = (zones * wagon + engine) / 2
  const wagonX = (zone: number) => right - wagon * (zone + 0.5)
  const step = Math.min(0.86, (7.5 - (zones - 1) * 0.24) / count)
  return {
    zones, pitch, wagon, wagonX, step,
    engineX: right - zones * wagon - engine / 2, engineSize: engine / ENGINE,
    /** The middle of a digit in the row, counted from the right, once the cuts have pushed the groups apart. */
    rowX: (fromRight: number, cuts: number[]) =>
      ((count - 1) / 2 - fromRight) * step - (cuts.filter((c) => c <= fromRight).length - cuts.length / 2) * 0.24,
    aboardX: (fromRight: number) => wagonX(Math.floor(fromRight / 3)) + (1 - (fromRight % 3)) * pitch,
  }
}
type Plan = ReturnType<typeof plan>

const blockGeometry = new RoundedBoxGeometry(0.92, 0.5, 0.92, 3, 0.09)
const faceGeometry = new THREE.PlaneGeometry(0.8, 0.8)
const digitFace = (digit: number, back: string, ink: string) =>
  paint(160, 160, (g) => {
    g.fillStyle = back
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = ink
    write(g, String(digit), 80, 80, 158)
  })

interface BlockProps {
  digit: number
  fromRight: number
  order: number
  cuts: number[]
  loading: boolean
  lit: boolean
  layout: Plan
  train: Train
}

/** One digit. It waits in the row, then jumps into its carriage and rides along. */
function Block({ digit, fromRight, order, cuts, loading, lit, layout, train }: BlockProps) {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const colour = ZONES[Math.floor(fromRight / 3)].colour
  const plain = useMemo(() => digitFace(digit, '#fffaf0', '#12343b'), [digit])
  const painted = useMemo(() => digitFace(digit, colour, '#ffffff'), [digit, colour])
  useEffect(() => () => {
    plain.dispose()
    painted.dispose()
  }, [plain, painted])
  const since = useRef(0)
  const time = useRef(0)
  const aboard = loading && train.arrived

  useDrag(group, {
    order: order * 0.7, colour, seated: aboard, onTap() {}, onDrop() {},
    rest(target) {
      const object = group.current!
      const jumping = loading && train.arrived && train.time > since.current + order * 0.09
      if (!jumping) {
        target.set(layout.rowX(fromRight, cuts), 0.25 * layout.step, ROW_Z)
      } else {
        object.position.x += train.moved
        target.set(layout.aboardX(fromRight) + train.x, FLOOR + 0.25 * layout.pitch, TRACK_Z)
        // Over the side of the carriage, not through it.
        if (Math.abs(object.position.z - TRACK_Z) > 0.5) target.y += 1.1
        if (lit && !still) target.y += 0.32 + Math.sin(time.current * 6) * 0.1
      }
    },
  })
  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05)
    if (!train.arrived) since.current = train.time
    const goal = aboard ? layout.pitch : layout.step
    if (inner.current) inner.current.scale.setScalar(THREE.MathUtils.lerp(inner.current.scale.x, goal, still ? 1 : 1 - Math.exp(-8 * Math.min(delta, 0.05))))
  })
  return (
    <group ref={group}>
      <group ref={inner} scale={layout.step}>
        <mesh geometry={blockGeometry} castShadow><meshStandardMaterial color={loading ? colour : '#fff3dc'} roughness={0.55} /></mesh>
        <mesh geometry={faceGeometry} rotation-x={-Math.PI / 2} position-y={0.255}><meshStandardMaterial map={loading ? painted : plain} roughness={0.55} /></mesh>
      </group>
    </group>
  )
}

/** A little signal gate that drops between two zones. */
function Gate({ x, colour }: { x: number; colour: string }) {
  const group = useRef<THREE.Group>(null)
  const shape = useMemo(() => sculpt([
    { shape: box, colour, at: [0, 0.42, 0], size: [0.1, 0.84, 0.95] },
    { shape: ball, colour: '#ffd447', at: [0, 0.92, -0.38], size: 0.13 }, { shape: ball, colour: '#ffd447', at: [0, 0.92, 0.38], size: 0.13 },
  ]), [colour])
  const fall = useRef({ y: still ? 0 : 2.6, speed: 0 })
  useFrame((_, delta) => {
    const g = group.current
    const f = fall.current
    if (!g) return
    const step = Math.min(delta, 0.05)
    f.speed -= 26 * step
    f.y += f.speed * step
    if (f.y < 0) {
      f.y = 0
      f.speed = f.speed < -1.5 ? -f.speed * 0.35 : 0
    }
    g.position.set(THREE.MathUtils.lerp(g.position.x, x, 1 - Math.exp(-12 * step)), f.y, ROW_Z)
  })
  return <group ref={group} position={[x, 3, ROW_Z]}><mesh geometry={shape} material={smooth} castShadow /></group>
}

/**
 * Small lights in the gaps where the number can still be cut. Gaps are narrower than a thumb on a phone, so pressing
 * only shows the gate; it follows the finger, and the cut is made where the finger lifts.
 */
function Gaps({ count, cuts, layout, onCut }: { count: number; cuts: number[]; layout: Plan; onCut(cut: number): void }) {
  const lights = useRef<THREE.Group>(null)
  const [aim, setAim] = useState<number | null>(null)
  const open = Array.from({ length: count - 1 }, (_, i) => i + 1).filter((c) => !cuts.includes(c))
  const nearest = (x: number) => open.reduce((best, cut) => (Math.abs(gapX(cut) - x) < Math.abs(gapX(best) - x) ? cut : best), open[0])
  const gapX = (cut: number) => (layout.rowX(cut, cuts) + layout.rowX(cut - 1, cuts)) / 2
  useFrame(({ clock }) => {
    if (!still) lights.current?.children.forEach((l, i) => l.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4 + i * 0.9) * 0.3))
  })
  return (
    <>
      <group ref={lights}>
        {open.map((cut) => (
          <mesh key={cut} position={[gapX(cut), 0.1, ROW_Z + layout.step * 0.5 + 0.22]}>
            <sphereGeometry args={[0.075, 12, 8]} /><meshBasicMaterial color="#ff8a1f" />
          </mesh>
        ))}
      </group>
      <TapHere at={[gapX(open[0]), 0.4, ROW_Z + layout.step * 0.5 + 0.1]} to={[gapX(open.at(-1)!), 0.4, ROW_Z + layout.step * 0.5 + 0.1]} sway />
      {aim !== null && (
        <group position={[gapX(aim), 0, ROW_Z]}>
          <mesh position-y={0.55}><boxGeometry args={[0.09, 1.1, 1.05]} /><meshBasicMaterial color="#ff8a1f" transparent opacity={0.8} /></mesh>
          <mesh position={[0, 0.7, -0.95]} rotation-x={-0.9}><coneGeometry args={[0.24, 0.5, 4]} /><meshBasicMaterial color="#ff8a1f" /></mesh>
        </group>
      )}
      <mesh
        position={[0, 0.5 * layout.step, ROW_Z + 0.1]} rotation-x={-Math.PI / 2}
        onPointerDown={(e) => setAim(nearest(e.point.x))}
        onPointerMove={(e) => { if (aim !== null) setAim(nearest(e.point.x)) }}
        onPointerUp={() => {
          if (aim !== null) onCut(aim)
          setAim(null)
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => {
          document.body.style.cursor = ''
          setAim(null)
        }}
      >
        <planeGeometry args={[7.9, 1.9]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </>
  )
}

const wheels = (xs: number[], size: number): Part[] => xs.flatMap((x) => [-0.42, 0.42].flatMap((z): Part[] => [
  { shape: rod, colour: '#2b3440', at: [x, size + 0.06, z], turn: [Math.PI / 2, 0, 0], size: [size, 0.09, size] },
  { shape: rod, colour: '#ffd447', at: [x, size + 0.06, z + Math.sign(z) * 0.03], turn: [Math.PI / 2, 0, 0], size: [size * 0.45, 0.09, size * 0.45] },
]))

const engineShape = sculpt([
  { shape: box, colour: '#c2262f', at: [0.05, 0.36, 0], size: [1.16, 0.16, 0.86] },
  { shape: rod, colour: '#1f8f83', at: [-0.2, 0.72, 0], turn: [0, 0, Math.PI / 2], size: [0.3, 0.72, 0.3] },
  { shape: ball, colour: '#ffd447', at: [-0.56, 0.72, 0], size: [0.09, 0.27, 0.27] },
  { shape: box, colour: '#1f8f83', at: [0.38, 0.86, 0], size: [0.46, 0.86, 0.78] },
  { shape: box, colour: '#fff3dc', at: [0.38, 1.02, 0], size: [0.3, 0.3, 0.8] },
  { shape: box, colour: '#c2262f', at: [0.38, 1.33, 0], size: [0.62, 0.1, 0.94] },
  { shape: rod, colour: '#2b3440', at: [-0.38, 1.12, 0], size: [0.09, 0.36, 0.09] }, { shape: rod, colour: '#ffd447', at: [-0.38, 1.3, 0], size: [0.14, 0.08, 0.14] },
  { shape: ball, colour: '#ffd447', at: [-0.05, 1.04, 0], size: 0.12 },
  { shape: box, colour: '#ffd447', at: [-0.62, 0.24, 0], turn: [0, 0, 0.5], size: [0.24, 0.1, 0.8] },
  ...wheels([-0.34, 0.06], 0.17), ...wheels([0.42], 0.2),
])

function Wagon({ zone, layout, lit }: { zone: number; layout: Plan; lit: boolean }) {
  const group = useRef<THREE.Group>(null)
  const { colour } = ZONES[zone]
  const long = layout.wagon - 0.16
  const deep = layout.pitch + 0.2
  const shape = useMemo(() => sculpt([
    { shape: box, colour, at: [0, 0.42, 0], size: [long, 0.14, deep] },
    ...[-1, 1].flatMap((s): Part[] => [
      { shape: box, colour, at: [0, 0.6, s * (deep / 2)], size: [long, 0.26, 0.07] },
      { shape: box, colour: '#fff3dc', at: [0, 0.745, s * (deep / 2)], size: [long + 0.04, 0.045, 0.1] },
      { shape: box, colour, at: [s * (long / 2 - 0.03), 0.6, 0], size: [0.07, 0.26, deep] },
    ]),
    { shape: box, colour: '#2b3440', at: [long / 2 + 0.06, 0.38, 0], size: [0.22, 0.06, 0.1] },
    ...wheels([-long * 0.3, long * 0.3], 0.16),
  ]), [colour, long, deep])
  useFrame(({ clock }) => {
    if (group.current) group.current.position.y = lit && !still ? Math.abs(Math.sin(clock.elapsedTime * 4)) * 0.16 : 0
  })
  return <group ref={group} position={[layout.wagonX(zone), 0, 0]}><mesh geometry={shape} material={smooth} castShadow receiveShadow /></group>
}

const track = sculpt([
  { shape: box, colour: '#a9713f', at: [0, -0.02, 0], size: [30, 0.06, 1.2] },
  ...[-0.42, 0.42].map((z): Part => ({ shape: box, colour: '#7d8b97', at: [0, 0.045, z], size: [30, 0.06, 0.07] })),
  ...Array.from({ length: 50 }, (_, i): Part => ({ shape: box, colour: '#7a4c28', at: [-14.7 + i * 0.6, 0.015, 0], size: [0.18, 0.04, 1.12] })),
  ...[-12, -9.5, -7, -5, 5, 7, 9.5, 12].flatMap((x) => [-0.45, 0.45].map((z): Part => ({ shape: box, colour: '#8f5d33', at: [x, -0.75, z], size: [0.16, 1.45, 0.16] }))),
])
const puffGeometry = new THREE.SphereGeometry(0.2, 10, 8)

interface SceneProps {
  digits: number[]
  /** Places where the number has been cut, as the number of digits to the right. */
  cuts: number[]
  trip: Trip
  /** The carriage or the digit that a question is about, counted from the right. */
  litZone: number | null
  litPlace: number | null
  onCut(cut: number): void
}

export default function TrainScene({ digits, cuts, trip, litZone, litPlace, onCut }: SceneProps) {
  const layout = useMemo(() => plan(digits.length), [digits])
  const train = useMemo<Train>(() => ({ x: 15, moved: 0, time: 0, arrived: false }), [])
  const group = useRef<THREE.Group>(null)
  const puffs = useRef<THREE.Group>(null)
  const state = useRef({ trip: 'coming' as Trip, since: 0, hop: 0 })
  useEffect(() => onMoment((m) => {
    if (m.kind === 'cheer' && m.size === 2) state.current.hop = 1
  }), [])

  // Before the digits, so that they never lag behind their carriage.
  useFrame((_, delta) => {
    const s = state.current
    const step = Math.min(delta, 0.05)
    train.time += step
    if (trip !== s.trip) {
      s.trip = trip
      s.since = train.time
      if (trip !== 'coming') play('train')
    }
    const t = train.time - s.since
    const before = train.x
    if (trip === 'here') train.x = still ? 0 : 15 * (1 - Math.min(t / 2.1, 1)) ** 2.4
    if (trip === 'gone') train.x = still ? 0 : -Math.min(1.6 * t * t, 24)
    train.moved = train.x - before
    train.arrived ||= trip === 'here' && train.x < 0.01
    s.hop = Math.max(0, s.hop - step)
    if (group.current) {
      group.current.position.x = train.x
      group.current.position.y = Math.abs(train.moved) > 0.001 ? Math.abs(Math.sin(train.time * 16)) * 0.03 : 0
      group.current.visible = trip !== 'coming' && train.x > -22
    }
    // Smoke from the chimney.
    puffs.current?.children.forEach((p, i) => {
      const age = still ? 0.2 : (train.time * 0.8 + i / 6) % 1
      p.visible = trip !== 'coming' && !still
      p.position.set(age * 0.9 + (train.moved < -0.01 ? age * 1.4 : 0), age * 1.5, -age * 0.2)
      p.scale.setScalar((0.35 + age * 1.3) * (1 - age ** 3))
    })
  }, -0.4)

  return (
    <>
      <group position={[0, 0.02, TRACK_Z]}>
        <mesh geometry={track} material={smooth} receiveShadow castShadow />
        <group ref={group} visible={false}>
          <group position={[layout.engineX, 0, 0]} scale={layout.engineSize}>
            <mesh geometry={engineShape} material={smooth} castShadow />
            <group ref={puffs} position={[-0.38, 1.35, 0]}>
              {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={puffGeometry}><meshLambertMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}
            </group>
          </group>
          {Array.from({ length: layout.zones }, (_, zone) => <Wagon key={zone} zone={zone} layout={layout} lit={litZone === zone} />)}
        </group>
      </group>
      {digits.map((digit, i) => {
        const fromRight = digits.length - 1 - i
        return (
          <Block
            key={i} digit={digit} fromRight={fromRight} order={i} cuts={cuts} loading={trip !== 'coming'} layout={layout} train={train}
            lit={litPlace === fromRight || (litZone !== null && Math.floor(fromRight / 3) === litZone)}
          />
        )
      })}
      {trip === 'coming' && cuts.map((cut) => <Gate key={cut} x={(layout.rowX(cut, cuts) + layout.rowX(cut - 1, cuts)) / 2} colour={ZONES[cut / 3].colour} />)}
      {trip === 'coming' && <Gaps count={digits.length} cuts={cuts} layout={layout} onCut={onCut} />}
    </>
  )
}
