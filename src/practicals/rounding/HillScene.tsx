import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { play } from '../../lib/sound'
import Plate from '../../three/Plate'
import { ball as sphere, box, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { below, rounded, type Hill } from './numbers'

const [WIDE, HIGH, DEEP] = [3.3, 1.5, 2]
const COLOURS = ['#e8364a', '#2f73d0', '#8a4fd0', '#ff8a1f', '#14a3a8']
const grass = new THREE.MeshLambertMaterial({ color: '#6fc46b' })
/** Height of the ground. It repeats with every multiple, so every multiple is a valley. */
const ground = (n: number, unit: number) => 0.35 + (HIGH * (1 - Math.cos((n / unit) * Math.PI * 2))) / 2
const point = new THREE.Vector3()

/** A ball with its number. Let go, it rolls down to the nearest multiple. */
function Ball({ n, goal, rolled, wait, label, colour, xOf, unit, wall }: { n: number; goal: number; rolled: boolean; wait: number; label: boolean; colour: string; xOf(n: number): number; unit: number; wall: number }) {
  const group = useRef<THREE.Group>(null)
  const skin = useRef<THREE.Mesh>(null)
  const age = useRef(-0.4 - wait)
  const roll = useRef(-wait)
  const landed = useRef(false)
  const size = label ? 0.38 : 0.28
  useFrame((_, delta) => {
    const step = still ? 9 : Math.min(delta, 0.05)
    age.current = Math.min(1, age.current + step * 1.5)
    if (rolled) roll.current += step
    const t = Math.max(roll.current, 0)
    // It leaves slowly, the nearer to the top the slower, and swings in the valley until it rests.
    const swing = Math.cos(Math.min(t * 1.5, 1) * Math.PI / 2 + Math.max(0, t - 0.667) * 4.2) * Math.exp(-Math.max(0, t - 0.667) * 1.7)
    const at = goal + (n - goal) * (wall ? Math.abs(swing) * Math.sign(n - goal) * Math.sign(n - goal) : swing)
    const fall = Math.max(age.current, 0)
    const drop = fall < 0.7 ? (1 - (fall / 0.7) ** 2) * 4 : Math.sin(((fall - 0.7) / 0.3) * Math.PI) * 0.25
    group.current?.position.set(xOf(at), ground(at, unit) + size + drop, 0.35)
    if (group.current) group.current.visible = age.current > 0
    if (skin.current) skin.current.rotation.z = -xOf(at) / size
    if (t > 0.6 && !landed.current) {
      landed.current = true
      play('place')
      sparkle(point.set(xOf(goal), 0.8, 0.35), '#ffd447', 18)
    }
    if (!rolled) landed.current = false
  })
  return (
    <group ref={group}>
      <mesh ref={skin} geometry={sphere} scale={size} castShadow raycast={() => null}><meshLambertMaterial color={colour} /></mesh>
      {label && <Plate text={String(n)} colour="#fffaf0" ink="#12343b" width={0.95} height={0.6} position={[0, size + 0.42, 0]} rotation-x={-0.7} />}
    </group>
  )
}

interface Props {
  hill: Hill
  /** Which of the multiples and the middle are written. */
  signs: { low: boolean; high: boolean; middle: boolean }
  rolled: boolean
  closed: boolean
}

/** Hills with a valley at each multiple. A number stands where it belongs and rolls to the nearest one. */
export default function HillScene({ hill: { unit, balls, around }, signs, rolled, closed }: Props) {
  const from = around === undefined ? below(balls[0], unit) : around - unit
  const to = around === undefined ? from + unit : around + unit
  const xOf = (n: number) => ((n - from) / (to - from) - 0.5) * 2 * WIDE
  const land = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-WIDE - 0.4, 0)
    for (let i = 0; i <= 80; i++) shape.lineTo((i / 40 - 1) * WIDE, ground(from + ((to - from) * i) / 80, unit))
    shape.lineTo(WIDE + 0.4, ground(to, unit) + 0.45)
    shape.lineTo(WIDE + 0.4, 0)
    shape.lineTo(-WIDE - 0.4, 0)
    const g = new THREE.ExtrudeGeometry(shape, { depth: DEEP, bevelEnabled: false })
    g.translate(0, 0.01, -DEEP / 2 + 0.35)
    return g
  }, [from, to, unit])
  const posts = useMemo(() => {
    const parts: Part[] = []
    const step = unit / 10
    for (let n = from; n <= to; n += step) {
      const big = n % unit === 0
      const mid = n % unit === unit / 2
      const y = ground(n, unit)
      const x = ((n - from) / (to - from) - 0.5) * 2 * WIDE
      parts.push({ shape: box, colour: big ? '#e2332b' : mid ? '#ffc93c' : '#fffaf0', at: [x, y - 0.12, 0.35 + DEEP / 2 + 0.02], size: [big || mid ? 0.12 : 0.06, big || mid ? 0.5 : 0.3, 0.06] })
    }
    return sculpt(parts)
  }, [from, to, unit])
  useEffect(() => () => { land.dispose(); posts.dispose() }, [land, posts])
  if (closed) return null
  const middle = from + unit / 2
  const sign = (n: number, shown: boolean, colour: string, ink?: string) => (
    <Plate key={n} text={shown ? String(n) : '?'} colour={colour} ink={ink} width={1.3} height={0.72} position={[Math.max(-3.15, Math.min(3.15, xOf(n))), 0.36, 2.5]} rotation-x={-0.8} />
  )
  return (
    <>
      <mesh geometry={land} material={grass} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={posts} material={smooth} raycast={() => null} />
      {balls.map((n, i) => (
        <Ball key={n} n={n} goal={rounded(n, unit)} rolled={rolled} wait={i * 0.12} label={balls.length < 4 || i === 0 || i === balls.length - 1} colour={COLOURS[i % 5]} xOf={xOf} unit={unit} wall={around === undefined ? 1 : 0} />
      ))}
      {around === undefined ? [sign(from, signs.low, '#c2304f'), sign(middle, signs.middle, '#ffc93c', '#12343b'), sign(to, signs.high, '#c2304f')]
        : [sign(from, true, '#c2304f'), sign(around, true, '#2f73d0'), sign(to, true, '#c2304f')]}
    </>
  )
}
