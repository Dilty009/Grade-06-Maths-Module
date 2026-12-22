import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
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

/** The figure on squared paper. It dances once all its points are joined. */
export default function DancerScene({ dancing, lines = [], ...board }: BoardProps & { dancing: boolean }) {
  const figure = useRef<THREE.Group>(null)
  const face = useRef<THREE.Mesh>(null)
  const power = useRef(0)
  const all = useMemo(() => [...BODY, ...lines].map((l) => ({ ...l, colour: '#2f73d0', thick: 0.07 })), [lines])
  useFrame(({ clock }, delta) => {
    power.current = THREE.MathUtils.lerp(power.current, dancing && !still ? 1 : 0, 1 - Math.exp(-5 * Math.min(delta, 0.05)))
    const t = clock.elapsedTime * 5
    const g = figure.current
    if (g) {
      g.rotation.y = Math.sin(t) * 0.13 * power.current
      g.position.y = Math.abs(Math.sin(t)) * 0.5 * power.current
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
      </group>
    </>
  )
}
