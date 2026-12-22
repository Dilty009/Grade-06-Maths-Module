import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import Drops, { type Place } from '../../three/Drops'
import Plate from '../../three/Plate'
import { box, cone, faceted, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import type { Sight } from './estimates'

interface Shown { step: number }
const grid = (across: number, down: number, place: (i: number, j: number) => Place) => Array.from({ length: across * down }, (_, k) => place(k % across, Math.floor(k / across)))
const sign = (text: string, x: number, z: number, wide = 1.4) => <Plate text={text} colour="#fff3c9" ink="#12343b" width={wide} height={0.72} position={[x, 0.32, z]} rotation-x={-0.8} />

/* The oil barrel */
const can = sculpt([{ shape: box, colour: '#2f7fe0', at: [0, 0.32, 0], size: [0.5, 0.62, 0.34] }, { shape: box, colour: '#1f5fb8', at: [0, 0.68, 0], size: [0.34, 0.1, 0.12] }, { shape: rod, colour: '#e2332b', at: [-0.16, 0.7, 0], size: [0.07, 0.12, 0.07] }])
const CANS = grid(4, 6, (i, j) => [0.55 + i * 0.86, 0, -1.7 + j * 0.92])
const wall = new THREE.CylinderGeometry(1.2, 1.2, 3, 32, 1, true)
const clear = new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })
const oil = new THREE.MeshLambertMaterial({ color: '#2a2230' })
const rings = sculpt(Array.from({ length: 7 }, (_, i): Part => ({ shape: new THREE.TorusGeometry(1.22, 0.035, 6, 40), colour: i % 6 ? '#ffc93c' : '#55606b', at: [0, i * 0.5, 0], turn: [Math.PI / 2, 0, 0] })))
function Barrel({ step }: Shown) {
  const level = useRef<THREE.Mesh>(null)
  const full = useRef(1)
  useFrame((_, delta) => {
    full.current += ((step > 1 ? 0.004 : 5 / 6) - full.current) * (1 - Math.exp(-2.2 * Math.min(delta, 0.05)))
    level.current?.scale.set(1.14, full.current * 3, 1.14)
    if (level.current) level.current.position.y = full.current * 1.5 + 0.02
  })
  return (
    <>
      <group position={[-1.9, 0.03, 0.8]}>
        <mesh ref={level} geometry={rod} material={oil} castShadow raycast={() => null} />
        <mesh geometry={rings} material={smooth} raycast={() => null} />
        <mesh geometry={wall} material={clear} position-y={1.5} raycast={() => null} />
      </group>
      <Drops shape={can} places={CANS} count={step > 1 ? 24 : 4} within={2} />
      {step > 0 && sign(step > 2 ? '24' : step > 1 ? '4 + 20' : '4', 1.8, 4.25, step === 2 ? 1.9 : 1.2)}
    </>
  )
}

/* The paved yard */
const yard = sculpt([
  { shape: box, colour: '#a58466', at: [0, 0.04, 0.8], size: [7.3, 0.08, 6.4] }, { shape: box, colour: '#5fae45', at: [0, 0.08, -1.1], size: [6.6, 0.08, 1.86] }, { shape: box, colour: '#5fae45', at: [0, 0.08, 2.7], size: [6.6, 0.08, 1.86] },
  ...Array.from({ length: 90 }, (_, i): Part => ({ shape: cone, colour: i % 2 ? '#4a9a3a' : '#74c255', at: [((i * 0.618) % 1) * 6.4 - 3.2, 0.17, (i % 2 ? -1.95 : 1.85) + ((i * 0.377) % 1) * 1.7], size: [0.05, 0.14, 0.05] })),
])
const slab = sculpt([{ shape: box, colour: '#e9dcc6', size: [0.63, 0.12, 0.59] }])
const SLABS = [0.8, -1.1, 2.7].flatMap((z) => grid(10, 3, (i, j): Place => [(i - 4.5) * 0.66, 0.2, z + (j - 1) * 0.62]))
const Paving = ({ step }: Shown) => (
  <>
    <mesh geometry={yard} material={smooth} receiveShadow raycast={() => null} />
    <Drops shape={slab} places={SLABS} count={step > 2 ? 90 : 30} within={2.4} />
    {step > 0 && sign(step > 2 ? '30 × 2 = 60' : '30', 0, 4.35, step > 2 ? 2.9 : 1.2)}
  </>
)

/* The house with solar panels */
const TILT = 0.42
const slope = (side: number) => ({ y: 1.95, z: 0.7 + side * 1.32 })
const home = sculpt([
  { shape: box, colour: '#fbfaf5', at: [0, 0.75, 0.7], size: [6.6, 1.5, 4.4] }, { shape: box, colour: '#6b4226', at: [2.5, 0.55, 2.92], size: [0.6, 1.1, 0.05] },
  ...[-2.4, -0.8, 0.8].map((x): Part => ({ shape: box, colour: '#9cc7dc', at: [x, 0.8, 2.92], size: [0.8, 0.7, 0.05] })),
  ...[1, -1].flatMap((side): Part[] => {
    const { y, z } = slope(side)
    const lines = [...Array(9).keys()].map((i): Part => ({ shape: box, colour: '#a9b0b8', at: [(i - 4) * 0.84, y + 0.06, z], turn: [side * TILT, 0, 0], size: [0.03, 0.06, 2.8] }))
    return [{ shape: box, colour: '#3a3f47', at: [0, y, z], turn: [side * TILT, 0, 0], size: [6.8, 0.12, 2.9] }, ...lines, { shape: box, colour: '#a9b0b8', at: [0, y + 0.06, z], turn: [side * TILT, 0, 0], size: [6.72, 0.06, 0.03] }]
  }),
])
const panelFor = (side: number) => {
  const parts: Part[] = [{ shape: box, colour: '#e8f1ff', size: [0.76, 0.08, 1.28] }, { shape: box, colour: '#2352c8', at: [0, 0.02, 0], size: [0.7, 0.08, 1.22] }]
  for (let i = -1; i < 2; i++) parts.push({ shape: box, colour: '#7fa6ff', at: [i * 0.18, 0.065, 0], size: [0.015, 0.01, 1.2] }, { shape: box, colour: '#7fa6ff', at: [0, 0.065, i * 0.31], size: [0.7, 0.01, 0.015] })
  return sculpt(parts).applyMatrix4(new THREE.Matrix4().makeRotationX(side * TILT))
}
const PANELS = [1, -1].map((side) => ({
  shape: panelFor(side), places: grid(8, 2, (i, j): Place => {
    const { y, z } = slope(side)
    const along = (j ? 1 : -1) * 0.68
    return [(i - 3.5) * 0.84, y + 0.13 - side * Math.sin(TILT) * along, z + Math.cos(TILT) * along]
  }),
}))
const Roof = ({ step }: Shown) => (
  <>
    <mesh geometry={home} material={smooth} castShadow receiveShadow raycast={() => null} />
    <Drops shape={PANELS[0].shape} places={PANELS[0].places} count={step > 1 ? 16 : step > 0 ? 8 : 1} />
    <Drops shape={PANELS[1].shape} places={PANELS[1].places} count={step > 2 ? 16 : 0} />
    {step > 0 && sign(['', '8', '16', '32'][step], 0, 4.3, 1.3)}
  </>
)

/* Vesak lanterns: six squares and eight triangles each */
const lantern = (() => {
  const edge = Math.SQRT2
  const paper: number[] = []
  const inks: number[] = []
  const push = (points: THREE.Vector3[], colour: string) => {
    const c = new THREE.Color(colour)
    const flip = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).dot(points[0]) < 0
    for (let i = 1; i + 1 < points.length; i++) for (const p of flip ? [points[0], points[i + 1], points[i]] : [points[0], points[i], points[i + 1]]) {
      paper.push(...p.toArray())
      inks.push(c.r, c.g, c.b)
    }
  }
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  for (const s of [1, -1]) {
    push([v(s, 1, 0), v(s, 0, 1), v(s, -1, 0), v(s, 0, -1)], '#2f9e64')
    push([v(1, s, 0), v(0, s, 1), v(-1, s, 0), v(0, s, -1)], '#2f9e64')
    push([v(1, 0, s), v(0, 1, s), v(-1, 0, s), v(0, -1, s)], '#2f9e64')
    for (const t of [1, -1]) for (const u of [1, -1]) push([v(s, t, 0), v(0, t, u), v(s, 0, u)], '#ee2b30')
  }
  const faces = new THREE.BufferGeometry()
  faces.setAttribute('position', new THREE.Float32BufferAttribute(paper, 3))
  faces.setAttribute('color', new THREE.Float32BufferAttribute(inks, 3))
  faces.computeVertexNormals()
  const points = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [v(a, b, 0), v(a, 0, b), v(0, a, b)]))
  const up = v(0, 1, 0)
  const sticks: Part[] = []
  points.forEach((p, i) => points.slice(i + 1).forEach((q) => {
    if (Math.abs(p.distanceTo(q) - edge) > 0.01) return
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, q.clone().sub(p).normalize()))
    const m = p.clone().add(q).multiplyScalar(0.505)
    sticks.push({ shape: rod, colour: '#d9b25f', at: [m.x, m.y, m.z], turn: [e.x, e.y, e.z], size: [0.035, edge, 0.035] })
  }))
  return { faces, sticks: sculpt(sticks) }
})()
const glow = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffb35c', emissiveIntensity: 0.12 })
const sheets = (colour: string, pieces: Part[]) => sculpt([{ shape: box, colour: '#fffdf6', size: [2.3, 0.05, 3.1] }, { shape: box, colour, at: [0, 0.02, 0], size: [2.2, 0.05, 3] }, ...pieces])
const greenSheet = sheets('#2f9e64', [...[-1, 0, 1, 2].map((i): Part => ({ shape: box, colour: '#eafff2', at: [0, 0.05, (i - 0.5) * 0.7 + 0.35], size: [2.1, 0.01, 0.025] })), ...[-1, 0, 1, 2].map((i): Part => ({ shape: box, colour: '#eafff2', at: [(i - 0.5) * 0.7, 0.05, -0.35], size: [0.025, 0.01, 2.8] })), { shape: box, colour: '#eafff2', at: [0, 0.05, -1.75 + 0.35], size: [2.1, 0.01, 0.025] }])
const redSheet = sheets('#ee2b30', [-1, 0, 1].flatMap((c): Part[] => [-0.33, 0.33].map((d): Part => ({ shape: box, colour: '#ffecec', at: [c * 0.68 + d, 0.05, 0], size: [0.02, 0.01, 2.9] })).concat([...Array(8).keys()].map((i): Part => ({ shape: box, colour: '#ffecec', at: [c * 0.68, 0.05, (i - 3.5) * 0.36], turn: [0, i % 2 ? 0.5 : -0.5, 0], size: [0.75, 0.01, 0.02] })))))
const HANG: Place[] = [[-2.7, 0, -1.4], [-0.9, 0, -1.4], [0.9, 0, -1.4], [2.7, 0, -1.4]]
function Lanterns({ step }: Shown) {
  const spin = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => spin.current.forEach((g, i) => {
    if (!g) return
    g.rotation.y = clock.elapsedTime * 0.5 + i
    g.position.y = 1.15 + Math.sin(clock.elapsedTime * 1.3 + i) * 0.08
  }))
  return (
    <>
      {HANG.map((p, i) => (
        <group key={i} ref={(g) => { spin.current[i] = g }} position={[p[0], 1.15, p[2]]} scale={0.72}>
          <mesh geometry={lantern.sticks} material={smooth} castShadow raycast={() => null} />
          {(i === 0 || step > 0) && <mesh geometry={lantern.faces} material={glow} raycast={() => null} />}
        </group>
      ))}
      <Drops shape={greenSheet} places={GREEN} count={step > 1 ? 2 : 1} size={0.72} />
      <Drops shape={redSheet} places={RED} count={step > 3 ? 2 : 1} size={0.72} />
      {sign('12', -1.95, 3.9, 0.95)}
      {sign('24', 1.95, 3.9, 0.95)}
    </>
  )
}
const GREEN: Place[] = [[-2.8, 0.05, 1.9], [-1.05, 0.05, 1.9]]
const RED: Place[] = [[1.05, 0.05, 1.9], [2.8, 0.05, 1.9]]

/* The coconut estate */
const palm = sculpt([{ shape: rod, colour: '#9a7146', at: [0, 0.18, 0], size: [0.018, 0.36, 0.018] }, ...Array.from({ length: 6 }, (_, i): Part => ({ shape: cone, colour: i % 2 ? '#3f9b3c' : '#5cb848', at: [Math.cos(i * 1.047) * 0.075, 0.37, Math.sin(i * 1.047) * 0.075], turn: [Math.PI / 2 + 0.25, -i * 1.047 + Math.PI / 2, 0, ] as [number, number, number], size: [0.045, 0.17, 0.02] }))])
const [CELL_X, CELL_Z] = [1.42, 1.9]
const PALMS = grid(5, 3, (i, j): Place => [(i - 2) * CELL_X, 0.08, 0.75 + (1 - j) * CELL_Z]).flatMap(([x, y, z]) => grid(5, 4, (u, w): Place => [x + (u - 2) * 0.27, y, z + (w - 1.5) * 0.44]))
const soil = sculpt([{ shape: box, colour: '#cdb27c', at: [0, 0.04, 0.75], size: [7.3, 0.08, 5.9] }])
const frame = sculpt([-1, 1].flatMap((s): Part[] => [{ shape: box, colour: '#ffe000', at: [0, 0, (s * CELL_Z) / 2], size: [CELL_X, 0.1, 0.07] }, { shape: box, colour: '#ffe000', at: [(s * CELL_X) / 2, 0, 0], size: [0.07, 0.1, CELL_Z] }]))
const FRAMES = grid(5, 3, (i, j): Place => [(i - 2) * CELL_X, 0.14, 0.75 + (1 - j) * CELL_Z])
const Palms = ({ step }: Shown) => (
  <>
    <mesh geometry={soil} material={smooth} receiveShadow raycast={() => null} />
    <Drops shape={palm} material={faceted} places={PALMS} count={300} size={1.35} within={1.6} turn={(i) => i * 1.3} />
    <Drops shape={frame} places={FRAMES} count={step > 1 ? 15 : step > 0 ? 5 : 1} />
    {sign(['20', '20 × 5 × ?', '20 × 15', '300'][step], 0, 4.4, step === 1 ? 2.6 : 1.9)}
  </>
)

/* Small boxes in a large one */
const carton = (wide: number, high: number, deep: number, colour: string, tape: string) => sculpt([
  { shape: box, colour, size: [wide, high, deep] }, { shape: box, colour: tape, size: [wide * 0.14, high + 0.01, deep + 0.01] }, { shape: box, colour: tape, size: [wide + 0.01, high + 0.01, deep * 0.12] },
])
const small = carton(1.92, 1.05, 1.42, '#d6cf2c', '#f3efad')
const SMALL: Place[] = [0, 1].flatMap((k) => grid(2, 2, (i, j): Place => [(i - 0.5) * 2 - 0.9, 0.62 + k * 1.1, 0.8 + (j - 0.5) * 1.5]))
const big = new THREE.BoxGeometry(4.15, 2.3, 3.15)
const bigEdges = new THREE.EdgesGeometry(big)
const card = new THREE.MeshLambertMaterial({ color: '#ee9b57', transparent: true, opacity: 0.28, depthWrite: false })
const ink = new THREE.LineBasicMaterial({ color: '#a8571f' })
const LONE: Place[] = [[2.75, 0.55, 2.9]]
const Boxes = ({ step }: Shown) => (
  <>
    <group position={[-0.9, 1.2, 0.8]}>
      <mesh geometry={big} material={card} raycast={() => null} />
      <lineSegments geometry={bigEdges} material={ink} raycast={() => null} />
    </group>
    {step < 2 && <Drops shape={small} places={LONE} count={1} size={0.8} />}
    <Drops shape={small} places={SMALL} count={[0, 4, 8][step]} height={3} />
    {step > 0 && sign(['', '4', '8'][step], -0.9, 4, 1.2)}
  </>
)

/* The car park */
const car = sculpt([{ shape: box, colour: '#e8364a', at: [0, 0.1, 0], size: [0.3, 0.12, 0.56] }, { shape: box, colour: '#cfeaff', at: [0, 0.2, 0.02], size: [0.26, 0.1, 0.3] }, { shape: box, colour: '#e8364a', at: [0, 0.255, 0.02], size: [0.24, 0.02, 0.26] }])
const blue = sculpt([{ shape: box, colour: '#2f73d0', at: [0, 0.1, 0], size: [0.3, 0.12, 0.56] }, { shape: box, colour: '#eaf6ff', at: [0, 0.2, 0.02], size: [0.26, 0.1, 0.3] }, { shape: box, colour: '#2f73d0', at: [0, 0.255, 0.02], size: [0.24, 0.02, 0.26] }])
const GAP = 0.42
const slots = (floor: number) => grid(7, 6, (i, j): Place => [(i - 3) * 0.78, 0.12 + floor * GAP, 0.4 + (j - 2.5) * 0.72])
const building = sculpt([0, 1, 2, 3, 4, 5].flatMap((f): Part[] => [
  { shape: box, colour: f % 2 ? '#aeb4ba' : '#9aa1a8', at: [0, 0.07 + f * GAP, 0.4], size: [5.9, 0.08, 4.7] },
  ...(f === 5 ? grid(8, 7, (i, j): Place => [(i - 3.5) * 0.78, 0, 0.4 + (j - 3) * 0.72]).flatMap(([x, , z], k): Part[] => (k < 48 ? [{ shape: box, colour: '#fff', at: [x, 0.12 + f * GAP, z + 0.36], size: [0.03, 0.01, 0.6] }] : [])) : []),
]).concat([-2.9, 2.9].flatMap((x) => [-1.9, 0.4, 2.7].map((z): Part => ({ shape: box, colour: '#4a4f57', at: [x, 1.2, z], size: [0.14, 2.6, 0.14] }))), [-3.4, 3.4].flatMap((x) => [0, 1.6, 3].map((z): Part => ({ shape: cone, colour: '#3e9e2c', at: [x, 0.6, z], size: [0.3, 1.2, 0.3] })))))
/** Every other car is blue. The top floor fills first. */
const PARKED = [5, 4, 3, 2, 1, 0].flatMap(slots)
const [ODD, EVEN] = [PARKED.filter((_, i) => i % 2), PARKED.filter((_, i) => i % 2 === 0)]
const Cars = ({ step }: Shown) => {
  const half = [4, 21, 126, 126, 126][step]
  return (
    <>
      <mesh geometry={building} material={smooth} castShadow receiveShadow raycast={() => null} />
      <Drops shape={car} places={EVEN} count={half} within={2} />
      <Drops shape={blue} places={ODD} count={half} within={2} />
      {step > 0 && sign(['', '42', '252', '250', '300'][step], 0, 4.1, 1.5)}
    </>
  )
}

const SCENES: Record<Sight, (shown: Shown) => React.ReactNode> = { barrel: Barrel, paving: Paving, roof: Roof, lantern: Lanterns, palms: Palms, boxes: Boxes, cars: Cars }

/** One thing whose number is worked out from a part of it. */
export default function SightScene({ sight, step, closed }: { sight: Sight; step: number; closed: boolean }) {
  const Shown = useMemo(() => SCENES[sight], [sight])
  return closed ? null : <Shown step={step} />
}
