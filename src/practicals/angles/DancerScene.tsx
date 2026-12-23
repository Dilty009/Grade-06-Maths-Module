import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import NameTag from '../../three/NameTag'
import { sparkle } from '../../three/Sparkles'
import { box, orb, sculpt, smooth, type Part } from '../../three/sculpt'
import Board, { type BoardProps } from './Board'
import { DANCER, onPaper, PAPER_SIZE } from './figures'

const { columns, rows, cell } = PAPER_SIZE
const [middleX, middleZ] = onPaper([columns / 2, rows / 2])
const paper = sculpt([
  { shape: box, colour: '#fffdf6', at: [middleX, 0.05, middleZ], size: [columns * cell + 0.5, 0.1, rows * cell + 0.4] },
  ...Array.from({ length: columns + 1 }, (_, i): Part => ({ shape: box, colour: '#e6b3cf', at: [onPaper([i, 0])[0], 0.102, middleZ], size: [0.02, 0.01, rows * cell] })),
  ...Array.from({ length: rows + 1 }, (_, i): Part => ({ shape: box, colour: '#e6b3cf', at: [middleX, 0.102, onPaper([0, i])[1]], size: [columns * cell, 0.01, 0.02] })),
])
const HEAD = onPaper([11.2, 3.4])
const mouth = new THREE.TorusGeometry(0.24, 0.045, 8, 20, Math.PI)
const head = sculpt([
  { shape: orb, colour: '#ffc02e', at: [0, 0, 0], size: [0.5, 0.2, 0.5] },
  ...[-1, 1].flatMap((s): Part[] => [{ shape: orb, colour: '#fff', at: [s * 0.17, 0.15, -0.12], size: [0.11, 0.08, 0.13] }, { shape: orb, colour: '#23303a', at: [s * 0.16, 0.22, -0.1], size: 0.05 }]),
  { shape: mouth, colour: '#9c2b16', at: [0, 0.17, 0.08], turn: [Math.PI / 2, 0, 0] },
])
const BODY = [{ a: DANCER.D, b: DANCER.K }, { a: DANCER.D, b: onPaper([10.8, 4.9]) }]

/** The empty squares beside the body, clear of every point and marked angle. */
const TAG = onPaper([15.2, 10])
const TAG_WIDTH = 2.7
const tail = new THREE.CircleGeometry(0.2, 3, Math.PI)

/** A long name of several words goes on two lines, split where they come out most even. */
function rowsOf(name: string) {
  const words = name.split(' ')
  if (name.length < 11 || words.length < 2) return [name]
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return splits.reduce((a, b) => (Math.max(...b.map((r) => r.length)) < Math.max(...a.map((r) => r.length)) ? b : a))
}

/** The dancer's name on a tag that springs out of its body. */
function Called({ name }: { name: string }) {
  const tag = useRef<THREE.Group>(null)
  const age = useRef(0)
  const lines = useMemo(() => rowsOf(name), [name])
  useEffect(() => sparkle(new THREE.Vector3(TAG[0], 0.7, TAG[1]), '#ffc02e', 26, 2.6), [])
  useFrame((_, delta) => {
    const g = tag.current
    if (!g) return
    age.current += Math.min(delta, 0.05)
    const t = still ? 1 : Math.min(1, age.current / 0.9)
    // Overshoots, swings and comes to rest.
    const swing = 2 ** (-9 * t) * Math.cos(t * 14)
    g.scale.setScalar(t === 1 ? 1 : Math.max(0.001, 1 - swing))
    g.rotation.z = t === 1 ? 0 : swing * 0.5
  })
  return (
    <group position={[TAG[0] - TAG_WIDTH / 2, 0.5, TAG[1]]} rotation-x={-1}>
      <group ref={tag} scale={0.001}>
        <mesh geometry={tail} position={[-0.06, 0, -0.01]} raycast={() => null}><meshBasicMaterial color="#12343b" /></mesh>
        <NameTag lines={lines} width={TAG_WIDTH} height={lines.length > 1 ? 1.15 : 0.85} colour="#ffe08a" position={[TAG_WIDTH / 2, 0, 0]} />
      </group>
    </group>
  )
}

/** The figure on squared paper. It dances once all its points are joined, and leaps when it gets its name. */
export default function DancerScene({ dancing, name, lines = [], ...board }: BoardProps & { dancing: boolean; name: string }) {
  const figure = useRef<THREE.Group>(null)
  const face = useRef<THREE.Mesh>(null)
  const power = useRef(0)
  const joy = useRef(0)
  useEffect(() => { joy.current = name && !still ? 1 : 0 }, [name])
  const all = useMemo(() => [...BODY, ...lines].map((l) => ({ ...l, colour: '#2f73d0', thick: 0.07 })), [lines])
  useFrame(({ clock }, delta) => {
    power.current = THREE.MathUtils.lerp(power.current, dancing && !still ? 1 : 0, 1 - Math.exp(-5 * Math.min(delta, 0.05)))
    joy.current = Math.max(0, joy.current - Math.min(delta, 0.05) / 1.6)
    const t = clock.elapsedTime * 5
    const g = figure.current
    if (g) {
      g.rotation.y = Math.sin(t) * 0.13 * power.current
      g.position.y = Math.abs(Math.sin(t)) * (0.5 + joy.current * 0.8) * power.current
    }
    if (face.current) face.current.rotation.y = Math.sin(t * 1.3) * 0.25 * power.current
  })
  if (board.closed) return null
  return (
    <>
      <mesh geometry={paper} material={smooth} receiveShadow raycast={() => null} />
      <group ref={figure}>
        <mesh ref={face} geometry={head} material={smooth} position={[HEAD[0], 0.3, HEAD[1]]} castShadow raycast={() => null} />
        <Board {...board} lines={all} />
        {name && <Called key={name} name={name} />}
      </group>
    </>
  )
}
