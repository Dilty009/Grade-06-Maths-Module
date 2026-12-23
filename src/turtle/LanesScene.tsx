import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { paint, write } from '../three/paint'
import Plate from '../three/Plate'
import { sparkle } from '../three/Sparkles'
import { Baby } from '../three/Turtle'
import { cellsOf, digitsOf, lanesOf, type Product } from './multiply'

const GOLD = '#ffc422', INK = '#12343b'
/** The lanes take turns with these, dim and bright. */
const LANE = [['#cfe8f7', '#5bb8f5'], ['#ffe2b8', '#ffa62b']]
const half = (points: [number, number][]) => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2)
/** A cell is cut from the top right to the bottom left. Tens lie above the cut, ones below it. */
const upper = half([[-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]]), lower = half([[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5]])
const face = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
const box = new THREE.BoxGeometry(1, 1, 1)
/** From the middle of a cell to the middle of a half. */
const OFF = 0.21

/** A digit without a ground. It flies from one place to another when it is born. */
function Digit({ n, from, to, size, ink = INK, wait = 0, vanish = false, bright }: { n: number | string; from: [number, number]; to: [number, number]; size: number; ink?: string; wait?: number; /** It is gone when it arrives. */ vanish?: boolean; bright?: string }) {
  const mesh = useRef<THREE.Mesh>(null)
  const texture = useMemo(() => paint(128, 128, (g) => { g.fillStyle = ink; write(g, String(n), 64, 64, 120) }), [n, ink])
  useEffect(() => () => texture.dispose(), [texture])
  const time = useRef(-wait)
  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const before = time.current
    time.current += Math.min(delta, 0.05) / 0.6
    const t = still ? 1 : THREE.MathUtils.smoothstep(time.current, 0, 1)
    m.position.set(THREE.MathUtils.lerp(from[0], to[0], t), 0.13 + Math.sin(t * Math.PI) * 0.6, THREE.MathUtils.lerp(from[1], to[1], t))
    m.visible = (still || time.current > 0) && !(vanish && t === 1)
    if (bright && before < 1 && time.current >= 1 && !still) sparkle(m.position, bright, 8, 1.6)
  })
  return <mesh ref={mesh} geometry={face} scale={size} visible={false} raycast={() => null}><meshBasicMaterial map={texture} transparent depthWrite={false} /></mesh>
}

export default function LanesScene({ product, filled, summed, asking, reading }: { product: Product; /** How many cells are filled. */ filled: number; /** How many lanes are added, from the ones up. */ summed: number; /** A cell is asked for, and not a lane. */ asking: boolean; reading: boolean }) {
  const plan = useMemo(() => {
    const [n, m] = [digitsOf(product.a).length, digitsOf(product.b).length]
    // Room for the digits above and at the right, and for the answer at the left and below.
    const size = Math.min(7.3 / (n + 1.75), 6.6 / (m + 1.75), 1.95)
    const top = 1.1 - ((m + 0.15) * size) / 2
    const x = (i: number) => (i - (n - 1) / 2) * size, z = (j: number) => top + (j + 0.5) * size
    const cells = cellsOf(product), lanes = lanesOf(product)
    // The first lanes end below the cells, the others at the left of them.
    const ends = lanes.map(({ power }): [number, number] => (power < n ? [x(n - 1 - power) - size * 0.12, z(m) - size * 0.05] : [x(-1) + size * 0.05, z(m - 1 - (power - n)) + size * 0.12]))
    return { n, m, size, x, z, cells, lanes, ends }
  }, [product])
  const { n, m, size, x, z, cells, lanes, ends } = plan
  const asked = asking ? cells[filled] : null
  // What was there when the scene was opened does not fly in again.
  const [early] = useState({ filled, summed })
  const bright = (power: number) => !asking && !reading && power === summed
  const spot = (cell: number, tens: boolean): [number, number] => [x(cells[cell].i) + (tens ? -OFF : OFF) * size, z(cells[cell].j) + (tens ? -OFF : OFF) * size]
  return (
    <>
      <mesh geometry={box} position={[0, 0.03, (z(0) + z(m - 1)) / 2]} scale={[n * size + 0.16, 0.06, m * size + 0.16]} castShadow receiveShadow><meshLambertMaterial color="#c2255c" /></mesh>
      {digitsOf(product.a).map((d, i) => <Plate key={i} text={String(d)} colour={asked?.i === i ? GOLD : '#0f7f8c'} ink={asked?.i === i ? '#7a3b00' : '#fff'} width={size * 0.5} height={size * 0.5} position={[x(i), 0.04, z(-1) + size * 0.14]} rotation-x={-Math.PI / 2} />)}
      {digitsOf(product.b).map((d, j) => <Plate key={j} text={String(d)} colour={asked?.j === j ? GOLD : '#d9622b'} ink={asked?.j === j ? '#7a3b00' : '#fff'} width={size * 0.5} height={size * 0.5} position={[x(n) - size * 0.16, 0.04, z(j)]} rotation-x={-Math.PI / 2} />)}
      {cells.map((c, k) => {
        const power = n - 1 - c.i + m - 1 - c.j
        const here = asked === c
        return (
          <group key={k}>
            <group position={[x(c.i), 0.07, z(c.j)]} scale={size * 0.95}>
              <mesh geometry={upper} position={[-0.012, 0, -0.012]} receiveShadow><meshLambertMaterial color={here ? '#ffffff' : LANE[(power + 1) % 2][bright(power + 1) ? 1 : 0]} /></mesh>
              <mesh geometry={lower} position={[0.012, 0, 0.012]} receiveShadow><meshLambertMaterial color={here ? '#ffffff' : LANE[power % 2][bright(power) ? 1 : 0]} /></mesh>
            </group>
            {here && <Digit key="ask" n="?" from={[x(c.i), z(c.j)]} to={[x(c.i), z(c.j)]} size={size * 0.7} ink="#c2417c" />}
            {k < filled && [true, false].map((tens) => (
              <Digit key={String(tens)} n={tens ? Math.floor((c.a * c.b) / 10) : (c.a * c.b) % 10} from={k < early.filled ? spot(k, tens) : tens ? [x(c.i), z(-1)] : [x(n), z(c.j)]} to={spot(k, tens)} size={size * 0.44} wait={tens ? 0 : 0.25} bright={GOLD} />
            ))}
          </group>
        )
      })}
      {lanes.map(({ power, sum, digits, carry }) => {
        const [ex, ez] = ends[power], done = power < summed
        const width = size * 0.56
        return (
          <group key={power}>
            <Plate text={done ? String(sum % 10) : bright(power) ? '?' : ''} colour={done ? GOLD : bright(power) ? '#ffffff' : '#fff1d6'} ink={done ? '#7a3b00' : '#c2417c'} width={width} height={width} position={[ex, 0.04, ez]} rotation-x={-Math.PI / 2} />
            {/* The digits of the lane slide down into the answer. */}
            {done && power >= early.summed && digits.map((d, i) => <Digit key={i} n={d.n} from={spot(d.cell, d.tens)} to={[ex, ez]} size={size * 0.44} wait={i * 0.12} vanish />)}
            {/* What is more than 9 waits at the next lane. */}
            {carry > 0 && power <= summed && !asking && <Digit key={`c${power}`} n={`+${carry}`} from={ends[power - 1]} to={power < n ? [ex - size * 0.02, ez + size * 0.42] : [ex, ez + size * 0.42]} size={size * 0.34} ink="#c0261c" wait={power - 1 >= early.summed ? 0.9 : 0} bright="#ff6b5e" />}
          </group>
        )
      })}
      <group position={[-3.3, 0, -2.3]} rotation-y={0.35}><Baby size={1.05} /></group>
    </>
  )
}
