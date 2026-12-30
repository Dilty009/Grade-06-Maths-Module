import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import NameTag from '../../three/NameTag'
import TapHere from '../../three/TapHere'
import Plate from '../../three/Plate'
import { paint, write } from '../../three/paint'
import { ball, box, cone, faceted, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { levelsOf, type Gauge } from './heat'
import { num } from './line'

const TOP = -2.35
const BOTTOM = 3.55
const TUBE = -1.75
const FLAKES = 130
/** The table is seen at a slant, so whatever shows the level lies as low as the marks. Higher up it would seem to be at another number. */
const LOW = 0.125
/** The right end of the marks, which the pointer touches. */
const MARKS_TO = TUBE - 0.3

const house = sculpt([
  { shape: box, colour: '#fff0d2', at: [1.9, 0.55, 0.6], size: [1.5, 0.9, 1.2] }, { shape: box, colour: '#8a5a33', at: [1.9, 0.4, 1.21], size: [0.36, 0.6, 0.04] },
  { shape: box, colour: '#8fd3ea', at: [1.4, 0.65, 1.21], size: [0.3, 0.3, 0.04] }, { shape: box, colour: '#8fd3ea', at: [2.4, 0.65, 1.21], size: [0.3, 0.3, 0.04] },
  ...[-1, 1].map((s): Part => ({ shape: box, colour: '#d9482f', at: [1.9 + s * 0.44, 1.2, 0.6], turn: [0, 0, -s * 0.62], size: [1.15, 0.1, 1.5] })),
  ...[[0.1, -0.6], [3.2, -0.9], [0.2, 2.6]].flatMap(([x, z]): Part[] => [
    { shape: rod, colour: '#8a5a33', at: [x, 0.3, z], size: [0.1, 0.5, 0.1] },
    ...[0, 1, 2].map((i): Part => ({ shape: cone, colour: ['#2f8f4e', '#38a059', '#46b268'][i], at: [x, 0.75 + i * 0.36, z], size: [0.58 - i * 0.14, 0.55, 0.58 - i * 0.14] })),
  ]),
])
/** Snow on the roof and the trees, which grows as it gets colder. */
const snow = sculpt([
  ...[-1, 1].map((s): Part => ({ shape: box, colour: '#ffffff', at: [1.9 + s * 0.44, 1.3, 0.6], turn: [0, 0, -s * 0.62], size: [1.18, 0.13, 1.54] })),
  ...[[0.1, -0.6], [3.2, -0.9], [0.2, 2.6]].flatMap(([x, z]) => [0, 1, 2].map((i): Part => ({ shape: cone, colour: '#ffffff', at: [x, 0.9 + i * 0.36, z], size: [0.47 - i * 0.11, 0.38, 0.47 - i * 0.11] }))),
  ...[[1.1, 2.9, 0.4], [2.9, 3.2, 0.5], [3.3, 1.6, 0.34], [-0.5, 1, 0.36]].map(([x, z, r]): Part => ({ shape: ball, colour: '#ffffff', at: [x, 0.05, z], size: [r * 1.5, r * 0.6, r] })),
])
const cloud = sculpt([[0, 0, 0.42], [0.45, -0.05, 0.32], [-0.45, -0.05, 0.34]].map(([x, y, r]): Part => ({ shape: ball, colour: '#ffffff', at: [x, y, 0], size: r })))
const WARM = new THREE.Color('#7ccf5b')
const DRY = new THREE.Color('#f0cf6a')
const COLD = new THREE.Color('#f3fbff')
const WATER = new THREE.Color('#3fa9e0')
const ICE = new THREE.Color('#d9f3ff')

function Village({ level }: { level: { current: number } }) {
  const ground = useRef<THREE.MeshLambertMaterial>(null)
  const pool = useRef<THREE.MeshLambertMaterial>(null)
  const cover = useRef<THREE.Mesh>(null)
  const sun = useRef<THREE.Mesh>(null)
  const clouds = useRef<THREE.Group>(null)
  const flakes = useRef<THREE.InstancedMesh>(null)
  const tools = useMemo(() => ({
    matrix: new THREE.Matrix4(),
    seeds: Array.from({ length: FLAKES }, () => [Math.random(), Math.random(), Math.random()]),
  }), [])
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    const cold = THREE.MathUtils.clamp((6 - level.current) / 10, 0, 1)
    const hot = THREE.MathUtils.clamp((level.current - 22) / 18, 0, 1)
    ground.current?.color.copy(WARM).lerp(DRY, hot).lerp(COLD, cold)
    pool.current?.color.copy(WATER).lerp(ICE, cold)
    if (cover.current) {
      cover.current.visible = cold > 0.02
      cover.current.scale.set(1, cold, 1)
      cover.current.position.y = (1 - cold) * 0.9
    }
    sun.current?.scale.setScalar(0.15 + (1 - cold) * 0.4 + hot * 0.35 + Math.sin(t * 3) * 0.02)
    if (clouds.current) {
      clouds.current.position.x = Math.sin(t * 0.4) * 0.25
      clouds.current.scale.setScalar(Math.max(0.001, 1 - hot))
    }
    tools.seeds.forEach(([a, b, c], i) => {
      const fall = 1 - ((c + t * (0.16 + a * 0.12)) % 1)
      const size = i / FLAKES < cold ? 0.045 + b * 0.035 : 0
      flakes.current?.setMatrixAt(i, tools.matrix.makeScale(size, size, size).setPosition(-0.9 + a * 4.6 + Math.sin(t + i) * 0.12, fall * 2.8 + 0.1, -2.4 + b * 6.8))
    })
    if (flakes.current) flakes.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh position={[1.4, 0.04, 1]} receiveShadow><boxGeometry args={[4.75, 0.08, 7.3]} /><meshLambertMaterial ref={ground} /></mesh>
      <mesh position={[2.1, 0.1, 3.3]} scale={[1.15, 1, 0.65]}><cylinderGeometry args={[1, 1, 0.05, 30]} /><meshLambertMaterial ref={pool} /></mesh>
      <mesh geometry={house} material={faceted} castShadow receiveShadow />
      <mesh ref={cover} geometry={snow} material={faceted} />
      <mesh ref={sun} position={[2.95, 1.3, -2.5]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#ffc21f" /></mesh>
      <group ref={clouds}><mesh geometry={cloud} material={smooth} position={[1.8, 1.1, -2.2]} /></group>
      <instancedMesh ref={flakes} args={[ball, undefined, FLAKES]} frustumCulled={false}><meshBasicMaterial color="#ffffff" /></instancedMesh>
    </>
  )
}

const polygon = (points: [number, number][]) => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))))
const ship = sculpt([
  { shape: box, colour: '#d9482f', at: [0, 0.12, 0.02], size: [1.1, 0.2, 0.3] }, { shape: box, colour: '#ffffff', at: [-0.1, 0.14, -0.26], size: [0.6, 0.2, 0.28] },
  { shape: box, colour: '#ffc93c', at: [0.02, 0.14, -0.52], size: [0.16, 0.18, 0.26] },
])
/** The sea cut open: sky above zero, water and most of the iceberg below. */
function Sea({ z, found }: { z(n: number): number; found: number[] }) {
  const [above, below] = useMemo(() => {
    const y = (n: number) => -z(n)
    return [
      polygon([[0.5, y(0)], [0.9, y(45)], [1.25, y(60)], [1.6, y(100)], [2, y(70)], [2.3, y(55)], [2.8, y(0)]]),
      polygon([[0.5, y(0)], [-0.1, y(-45)], [0.2, y(-100)], [0.8, y(-140)], [1.5, y(-200)], [2.2, y(-150)], [3.1, y(-95)], [3.3, y(-40)], [2.8, y(0)]]),
    ]
  }, [z])
  const swim = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    swim.current?.children.forEach((c) => { c.position.x = -0.55 + Math.sin(t * 0.8) * 0.12 })
  })
  const flat = -Math.PI / 2
  return (
    <>
      <mesh position={[1.4, 0.03, (TOP - 0.3 + z(0)) / 2]} rotation-x={flat}><planeGeometry args={[4.75, z(0) - TOP + 0.3]} /><meshLambertMaterial color="#bfe9fb" /></mesh>
      <mesh position={[1.4, 0.03, (BOTTOM + 0.9 + z(0)) / 2]} rotation-x={flat}><planeGeometry args={[4.75, BOTTOM + 0.9 - z(0)]} /><meshLambertMaterial color="#1f78c0" /></mesh>
      <mesh geometry={above} position-y={0.07} rotation-x={flat}><meshLambertMaterial color="#ffffff" /></mesh>
      <mesh geometry={below} position-y={0.06} rotation-x={flat}><meshLambertMaterial color="#8fd0f0" /></mesh>
      <group ref={swim}>
        <mesh geometry={ship} material={smooth} position={[-0.55, 0, z(0) - 0.1]} visible={found.includes(0)} castShadow />
      </group>
    </>
  )
}

const bank = (side: number): Part[] => [
  { shape: box, colour: '#a9794b', at: [1.4 + side * 1.95, 0.03, 1.2], size: [0.85, 0.06, 6.9] },
  { shape: box, colour: '#6fbf52', at: [1.4 + side * 1.95, 0.07, 1.2], size: [0.95, 0.04, 6.9] },
  ...[-1.55, 0.33, 2.2, 4.05].map((z, i): Part => ({ shape: ball, colour: i % 2 ? '#4fae4a' : '#83cc5c', at: [1.4 + side * 2.1, 0.09, z], size: [0.24, 0.12, 0.24] })),
]
const banks = sculpt([...bank(-1), ...bank(1), { shape: box, colour: '#d8f1fb', at: [1.4, 0.03, 1.2], size: [3.2, 0.06, 6.9] }])

/** A spill canal seen against its measuring board: the water stands as high as the level. */
function Canal({ z, level }: { z(n: number): number; level: { current: number } }) {
  const water = useRef<THREE.Mesh>(null)
  const waves = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    const top = z(level.current)
    const base = BOTTOM + 1.05
    if (water.current) {
      water.current.scale.y = base - top
      water.current.position.z = (base + top) / 2
    }
    waves.current?.children.forEach((c, i) => c.position.set(0.15 + i * 0.42, 0.1, top + 0.2 + Math.sin(t * 2.4 + i * 1.3) * 0.05))
  })
  return (
    <>
      <mesh geometry={banks} material={faceted} castShadow receiveShadow />
      <mesh ref={water} position={[1.4, 0.1, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[3.05, 1]} /><meshLambertMaterial color="#2f95d8" /></mesh>
      <group ref={waves}>{Array.from({ length: 7 }, (_, i) => <mesh key={i} geometry={ball} scale={[0.26, 0.02, 0.07]}><meshLambertMaterial color="#e9f9ff" /></mesh>)}</group>
    </>
  )
}

/** Its point touches the marks, and its middle line runs across the tube. */
const pointer = (() => {
  const shape = new THREE.Shape([[MARKS_TO - TUBE + 0.02, 0], [-0.02, 0.15], [-0.02, 0.025], [0.42, 0.025], [0.42, -0.025], [-0.02, -0.025], [-0.02, -0.15]].map(([x, y]) => new THREE.Vector2(x, y)))
  return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)
})()

const LENS = 2.2
/** A magnifying glass over the marks beside the level, for a scale with narrow steps. It shows the marks and no more than the numbers of the scale. */
function Lens({ gauge: { from, to, step, every }, level }: { gauge: Gauge; level: number }) {
  const texture = useMemo(() => paint(420, 420, (g) => {
    const gap = 54
    g.fillStyle = '#5b3a22'
    g.beginPath()
    g.roundRect(2, 2, 416, 416, 80)
    g.fill()
    g.fillStyle = '#fffaf0'
    g.beginPath()
    g.roundRect(18, 18, 384, 384, 64)
    g.fill()
    // Three steps each way: whole numbers fit, so that no minus sign is cut off.
    for (let n = level - 3 * step; n <= level + 3 * step; n += step) {
      if (n < from || n > to) continue
      const y = 210 - ((n - level) / step) * gap
      const big = n % every === 0
      g.fillStyle = n === 0 ? '#e0a100' : '#12343b'
      g.fillRect(big ? 170 : 210, y - (big ? 5 : 3), big ? 100 : 60, big ? 10 : 6)
      g.fillStyle = n < 0 ? '#1d5fb8' : n === 0 ? '#c77700' : '#b3261e'
      if (big) write(g, num(n), 102, y, 72)
    }
    g.fillStyle = '#e08a00'
    g.beginPath()
    g.moveTo(276, 210)
    g.lineTo(330, 184)
    g.lineTo(330, 236)
    g.fill()
    g.fillRect(326, 205, 70, 10)
  }), [from, to, step, every, level])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={[2.35, 0.02, 0]} rotation-x={-Math.PI / 2} renderOrder={6}><planeGeometry args={[LENS, LENS]} /><meshBasicMaterial map={texture} transparent depthTest={false} /></mesh>
}

interface Props {
  gauge: Gauge
  level: number
  /** Levels already set right. */
  found: number[]
  /** The table is cleared for the finale. */
  closed: boolean
  /** Left out while the level may not be moved. */
  onSlide?: (n: number) => void
}

/** A gauge lying on the table, so that it reads as an upright number line. */
export default function GaugeScene({ gauge, level, found, closed, onSlide }: Props) {
  const { from, to, step, every } = gauge
  const heat = gauge.scene === 'heat'
  /** The steps are too narrow to tell apart on a phone. */
  const fine = (step / (to - from)) * (BOTTOM - TOP) < 0.2
  const z = useMemo(() => (n: number) => BOTTOM - ((n - from) / (to - from)) * (BOTTOM - TOP), [from, to])
  const shown = useRef(gauge.start)
  const liquid = useRef<THREE.Mesh>(null)
  const paintwork = useRef<THREE.MeshLambertMaterial>(null)
  const knob = useRef<THREE.Group>(null)
  const held = useRef(false)
  const marks = useMemo(() => levelsOf(gauge), [gauge])
  const ruler = useMemo(() => sculpt([
    { shape: box, colour: '#fffaf0', at: [-2.45, 0.05, 0.85], size: [2.6, 0.1, 7.5] },
    ...marks.map((n): Part => {
      const big = n % every === 0
      return { shape: box, colour: n === 0 ? '#e0a100' : '#12343b', at: [MARKS_TO - (big ? 0.2 : 0.11), 0.11, z(n)], size: [big ? 0.4 : 0.22, 0.02, n === 0 ? 0.08 : big ? 0.055 : 0.035] }
    }),
  ]), [marks, every, z])
  useFrame((_, delta) => {
    shown.current += (level - shown.current) * (still ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.05)))
    const height = z(shown.current)
    const base = BOTTOM + 0.5
    if (liquid.current) {
      liquid.current.scale.y = base - height
      liquid.current.position.z = (base + height) / 2
    }
    knob.current?.position.setZ(height)
    paintwork.current?.color.set(shown.current < -0.2 ? '#2f73d0' : '#e2332b')
  })
  const slide = (e: ThreeEvent<PointerEvent>) => {
    const n = from + ((BOTTOM - e.point.z) / (BOTTOM - TOP)) * (to - from)
    onSlide?.(THREE.MathUtils.clamp(Math.round(n / step) * step, from, to))
  }
  if (closed) return null
  const size = (every / (to - from)) * (BOTTOM - TOP)
  return (
    <>
      <mesh geometry={ruler} material={smooth} receiveShadow />
      {marks.filter((n) => n % every === 0).map((n) => (
        <Plate key={n} text={num(n)} colour={n < 0 ? '#1d5fb8' : n === 0 ? '#c77700' : '#b3261e'} width={0.95} height={Math.min(0.5, size * 0.86)} position={[-3.1, 0.13, z(n)]} rotation-x={-Math.PI / 2} />
      ))}
      <mesh position={[TUBE, 0.1, 0.85]} rotation-x={Math.PI / 2} scale={[1, 1, 0.03]}><capsuleGeometry args={[0.24, 6.5, 6, 18]} /><meshLambertMaterial color="#cfe6ec" /></mesh>
      <mesh ref={liquid} position={[TUBE, 0.115, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.3, 1]} /><meshLambertMaterial ref={paintwork} /></mesh>
      <mesh position={[TUBE + 0.08, 0.12, 0.85]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.05, 6.5]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.45} /></mesh>
      {heat && <mesh position={[TUBE, 0.1, BOTTOM + 0.62]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.42, 24, 16]} /><meshLambertMaterial color="#e2332b" /></mesh>}
      <group ref={knob} position={[TUBE, LOW, 0]}>
        <mesh geometry={pointer} position-y={0.008}><meshBasicMaterial color="#e08a00" /></mesh>
        {onSlide && <mesh position-x={0.58} castShadow><sphereGeometry args={[0.24, 20, 14]} /><meshLambertMaterial color="#ffc93c" /></mesh>}
        {!heat && <mesh position={[3, 0, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[5.4, 0.05]} /><meshBasicMaterial color="#ffc93c" /></mesh>}
        {fine && <Lens gauge={gauge} level={level} />}
      </group>
      {heat ? <Village level={shown} /> : gauge.scene === 'sea' ? <Sea z={z} found={found} /> : <Canal z={z} level={shown} />}
      {gauge.tasks.map((t) => t.kind !== 'ask' && t.name && found.includes(t.to) && <NameTag key={t.name} front lines={[t.name]} width={t.name.length > 9 ? 2.9 : 1.9} height={0.72} position={[TUBE + (t.name.length > 9 ? 2.6 : 2.1) + (fine ? 2.55 : 0), 0.14, z(t.to)]} rotation-x={-Math.PI / 2} />)}
      {onSlide && <TapHere at={[TUBE + 0.58, 0.3, z(level)]} to={[TUBE + 0.58, 0.3, z(level) + (z(level) - 1.6 > TOP ? -1.6 : 1.6)]} sway />}
      {onSlide && (
        <mesh
          position={[0, LOW, 0.8]} rotation-x={-Math.PI / 2}
          onPointerDown={(e) => { held.current = true; slide(e) }}
          onPointerMove={(e) => { if (held.current) slide(e) }}
          onPointerUp={() => { held.current = false }}
          onPointerOut={() => { held.current = false }}
        >
          <planeGeometry args={[8.2, 8]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
