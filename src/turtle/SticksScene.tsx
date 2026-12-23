import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { L } from '../lang'
import { still } from '../lib/motion'
import { AT_PLACES } from '../practicals/place-value/zones'
import NameTag from '../three/NameTag'
import Plate from '../three/Plate'
import { Baby } from '../three/Turtle'
import { digitsOf, placesOf, type Product } from './multiply'

const GOLD = '#ffc422'
/** One colour for each place, from the ones up. */
const COLOURS = ['#e0457b', '#2f8f5b', '#2f73d0', '#8a4fc4']
const FIRST = '#0f7f8c', SECOND = '#d9622b'
/** How much a table seen from the front seems flatter than it is: the sticks cross a little flatter too, as in the book. */
const FLAT = 0.72
/** Sticks reach this far beyond the last crossing, and the digits lie at their beginning. */
const REACH = 0.62
const TOP = -2.45, TAGS = 4.05
const stick = new THREE.CylinderGeometry(0.045, 0.045, 1, 8).rotateX(Math.PI / 2)
const bulb = new THREE.SphereGeometry(1, 14, 10)
const disc = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2)

/** One stick, which falls onto the table. For the digit 0 it is a broken line. */
function Stick({ from, to, y, colour, broken, wait }: { from: THREE.Vector2; to: THREE.Vector2; y: number; colour: string; broken: boolean; wait: number }) {
  const group = useRef<THREE.Group>(null)
  const fall = useRef({ age: 0, y: 5, speed: 0 })
  useFrame((_, delta) => {
    const f = fall.current, step = Math.min(delta, 0.04)
    f.age += step
    if (still) f.y = 0
    else if (f.age > wait) {
      f.speed -= 26 * step
      f.y += f.speed * step
      if (f.y < 0) { f.y = 0; f.speed = Math.abs(f.speed) > 1.5 ? -f.speed * 0.28 : 0 }
    }
    if (group.current) {
      group.current.position.y = y + f.y
      group.current.visible = still || f.age > wait
    }
  })
  const length = from.distanceTo(to), bits = broken ? Math.round(length / 0.34) : 1
  return (
    <group ref={group} position={[(from.x + to.x) / 2, y, (from.y + to.y) / 2]} rotation-y={Math.atan2(to.x - from.x, to.y - from.y)}>
      {Array.from({ length: bits }, (_, i) => (
        <mesh key={i} geometry={stick} position-z={((i + 0.5) / bits - 0.5) * length} scale={[1, 1, broken ? 0.18 : length]} castShadow><meshLambertMaterial color={broken ? '#8b9aa0' : colour} /></mesh>
      ))}
    </group>
  )
}

/** The bulbs at the crossings of one place. They glimmer while they are asked for, and shine when they are counted. */
function Bulbs({ spots, size, colour, asked, counted }: { spots: THREE.Vector2[]; /** The gap between two sticks. */ size: number; colour: string; asked: boolean; counted: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }, delta) => {
    group.current?.children.forEach((b, i) => {
      const goal = (counted ? 0.42 : asked ? 0.38 + (still ? 0 : Math.sin(clock.elapsedTime * 5 + i) * 0.04) : 0.26) * size
      b.scale.setScalar(THREE.MathUtils.lerp(b.scale.x, goal, still ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.05))))
    })
  })
  return <group ref={group}>{spots.map((s, i) => <mesh key={i} geometry={bulb} position={[s.x, 0.2, s.y]} scale={0.01}><meshLambertMaterial color={counted ? GOLD : asked ? '#ffffff' : colour} emissive={counted ? '#ff9d00' : asked ? '#ffe9a6' : '#000'} emissiveIntensity={0.55} /></mesh>)}</group>
}

export default function SticksScene({ product, laid, counted, asked }: { product: Product; /** How many of the two numbers lie on the table. */ laid: number; /** How many places are counted, from the ones up. */ counted: number; /** The place that is asked for. */ asked: number | null }) {
  const plan = useMemo(() => {
    const [first, second] = [digitsOf(product.a), digitsOf(product.b)]
    const [n, m] = [first.length, second.length]
    // From one place to the next. Both numbers together are always at least 2 bundles deep.
    const wide = Math.min(2.15, 7.1 / (n + m - 2 + 2 * REACH + 0.35))
    const gap = Math.min(0.3, (wide * 1.02) / 6)
    const high = wide * FLAT
    const middle = (n + m - 2) / 2
    const base = (i: number, j: number) => new THREE.Vector2((i + j - middle) * wide, TOP + (j - i + n - 1 + REACH) * high + 0.25)
    // Sticks of one bundle lie beside each other along the other number.
    const offset = (k: number, of: number) => (k - (of - 1) / 2) * gap
    const along = { a: new THREE.Vector2(wide, high).normalize(), b: new THREE.Vector2(wide, -high).normalize() }
    const sticks = [
      ...first.flatMap((digit, i) => Array.from({ length: digit || 1 }, (_, k) => {
        const move = along.b.clone().multiplyScalar(offset(k, digit || 1))
        return { number: 0, digit, from: base(i, -REACH).add(move), to: base(i, m - 1 + REACH).add(move) }
      })),
      ...second.flatMap((digit, j) => Array.from({ length: digit || 1 }, (_, k) => {
        const move = along.a.clone().multiplyScalar(offset(k, digit || 1))
        return { number: 1, digit, from: base(-REACH, j).add(move), to: base(n - 1 + REACH, j).add(move) }
      })),
    ]
    const tags = [
      ...first.map((digit, i) => ({ number: 0, digit, at: base(i, -REACH - 0.17) })),
      ...second.map((digit, j) => ({ number: 1, digit, at: base(-REACH - 0.17, j) })),
    ]
    const places = placesOf(product).map((place) => ({
      ...place,
      x: (n + m - 2 - place.power - middle) * wide,
      spots: place.crossings.flatMap(({ i, j, a, b }) => Array.from({ length: a * b }, (_, k) => base(i, j).add(along.b.clone().multiplyScalar(offset(k % a, a))).add(along.a.clone().multiplyScalar(offset(Math.floor(k / a), b))))),
      groups: place.crossings.map(({ i, j }) => base(i, j)),
    }))
    return { sticks, tags, places, wide, high, gap }
  }, [product])
  const { sticks, tags, places, wide, high, gap } = plan
  return (
    <>
      {sticks.map((s, i) => s.number < laid && <Stick key={i} from={s.from} to={s.to} y={s.number ? 0.15 : 0.06} colour={s.number ? SECOND : FIRST} broken={!s.digit} wait={0.15 + (i - (s.number ? sticks.findIndex((x) => x.number === 1) : 0)) * 0.09} />)}
      {tags.map((t, i) => t.number < laid && <Plate key={i} text={String(t.digit)} colour={t.number ? SECOND : FIRST} width={0.5} height={0.56} position={[t.at.x, 0.05, t.at.y]} rotation-x={-Math.PI / 2} />)}
      {laid === 2 && places.map(({ power, x, spots, groups, count }) => {
        const done = power < counted, now = asked === power
        const name = AT_PLACES[power]
        return (
          <group key={power}>
            {groups.map((g, i) => <mesh key={i} geometry={disc} position={[g.x, 0.02, g.y]} scale={[wide * 0.47, 1, high * 0.62]}><meshBasicMaterial color={now ? '#fff3b8' : COLOURS[power]} transparent opacity={now ? 0.95 : 0.2} /></mesh>)}
            <Bulbs spots={spots} size={gap} colour={COLOURS[power]} asked={now} counted={done} />
            <NameTag lines={[L(name.slice(0, -1), name.replace(' place', ''))]} colour="#fffaf0" ink={COLOURS[power]} width={Math.min(wide * 0.96, 1.9)} height={0.46} position={[x, 0.04, TAGS - 0.42]} rotation-x={-Math.PI / 2} />
            <Plate text={done ? String(count) : '?'} colour={done ? GOLD : now ? '#ffffff' : '#fff1d6'} ink={done ? '#7a3b00' : COLOURS[power]} width={Math.min(wide * 0.8, 1.3)} height={0.72} position={[x, 0.035, TAGS + 0.22]} rotation-x={-Math.PI / 2} />
          </group>
        )
      })}
      <group position={[-3.3, 0, -2.3]} rotation-y={0.35}><Baby size={1.05} /></group>
    </>
  )
}
