import { useMemo } from 'react'
import * as THREE from 'three'
import Plate from '../../three/Plate'
import Arrive from './Arrive'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { along, bearing, distance, type Spot } from './angle'
import Board, { armsOf } from './Board'
import type { Thing, ThingName } from './figures'

const RAD = Math.PI / 180
/** A flat bar from one place to another. */
const bar = (a: Spot, b: Spot, wide: number, colour: string, high = 0.16, y = high / 2): Part => ({
  shape: box, colour, at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], turn: [0, bearing(a, b) * RAD, 0], size: [distance(a, b), high, wide],
})
const block = (x: number, z: number, w: number, d: number, colour: string, high = 0.12, y = high / 2): Part => ({ shape: box, colour, at: [x, y, z], size: [w, high, d] })
const disc = (at: Spot, r: number, colour: string, high = 0.12, y = high / 2): Part => ({ shape: rod, colour, at: [at[0], y, at[1]], size: [r, high, r] })
const ring = (at: Spot, r: number, thick: number, colour: string, y = 0.14): Part => ({ shape: new THREE.TorusGeometry(r, thick, 10, 48), colour, at: [at[0], y, at[1]], turn: [Math.PI / 2, 0, 0] })
/** A flat shape cut from a sheet. */
const sheet = (points: Spot[], colour: string, high = 0.1, y = 0): Part => ({
  shape: new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: high, bevelEnabled: false }), colour, at: [0, y, 0], turn: [-Math.PI / 2, 0, 0],
})
const car = (x: number, z: number, colour: string, across: boolean): Part[] => [
  block(x, z, across ? 0.8 : 0.42, across ? 0.42 : 0.8, colour, 0.2, 0.2), block(x, z, across ? 0.42 : 0.36, across ? 0.36 : 0.42, '#dff3ff', 0.14, 0.36),
]
const tree = (x: number, z: number): Part[] => [disc([x, z], 0.1, '#7a4a25', 0.4), { shape: ball, colour: '#3e9e4c', at: [x, 0.6, z], size: 0.42 }, { shape: ball, colour: '#5dbb63', at: [x + 0.15, 0.8, z - 0.1], size: 0.26 }]
const wood = '#a8642e'
const half = Array.from({ length: 25 }, (_, i) => along([0, 2.6], i * 7.5, 2.7))
const fan = Array.from({ length: 25 }, (_, i) => along([0, 3], 15 + i * 6.25, 3.5))
const leaf = Array.from({ length: 25 }, (_, i) => along([0, 3], 15 + i * 6.25, 1.9))

const MADE: Record<ThingName, () => Part[]> = {
  road: () => [
    block(0, 1, 7.4, 7, '#8ed081', 0.06), block(0, 1, 7.4, 1.1, '#55606b', 0.1), block(0, 1, 1.1, 7, '#55606b', 0.1),
    ...[-3.2, -2.3, -1.4, 1.4, 2.3, 3.2].flatMap((d) => [block(d, 1, 0.45, 0.07, '#fff', 0.02, 0.11), block(0, 1 + d, 0.07, 0.45, '#fff', 0.02, 0.11)]),
    ...car(-2, 1.27, '#e2332b', true), ...car(0.27, 3.2, '#2f73d0', false), ...tree(-2.6, -1), ...tree(-1.5, -1.6), ...tree(2.8, 3.4), ...tree(-2.7, 3.2),
  ],
  scissors: () => [
    ...[72, 108].flatMap((deg, i): Part[] => {
      const [tip, back] = [along([0, 1.5], deg, 3.6), along([0, 1.5], deg + 180, 1.2)]
      return [bar([0, 1.5], tip, 0.3, '#c3ccd4', 0.1, 0.1 + i * 0.06), bar([0, 1.5], back, 0.26, '#e2332b', 0.16, 0.12), ring(along([0, 1.5], deg + 180, 1.85), 0.62, 0.15, '#e2332b')]
    }),
    disc([0, 1.5], 0.16, '#55606b', 0.3),
  ],
  window: () => [
    block(0, 1, 4, 4.8, '#bfe6ff', 0.06), block(-1, 0.1, 0.5, 1.6, '#e9f8ff', 0.02, 0.07), block(1.1, 2.4, 0.5, 1.4, '#e9f8ff', 0.02, 0.07),
    block(0, -1.6, 4.8, 0.4, wood, 0.22), block(0, 3.6, 4.8, 0.4, wood, 0.22), block(-2.2, 1, 0.4, 5.2, wood, 0.22), block(2.2, 1, 0.4, 5.2, wood, 0.22),
    block(0, 1, 0.2, 4.8, wood, 0.16), block(0, 1, 4, 0.2, wood, 0.16), block(0, 3.95, 5.4, 0.35, '#8a4b1f', 0.3),
  ],
  pyramid: () => [
    block(0, 3.75, 7.4, 1.3, '#f0d08a', 0.08), sheet([[0, -1.9], [2.887, 3.1], [-2.887, 3.1]], '#dca24a', 0.12),
    ...Array.from({ length: 8 }, (_, i) => block(0, -1.1 + i * 0.55, 2 * (0.8 + i * 0.55) * Math.tan(30 * RAD), 0.05, '#b87f2e', 0.02, 0.125)),
    ...Array.from({ length: 7 }, (_, i) => Array.from({ length: i + 1 }, (_, k) => block((k - i / 2) * 0.62, -0.82 + i * 0.55, 0.05, 0.5, '#b87f2e', 0.02, 0.125))).flat(),
    disc([2.7, -1.6], 0.6, '#ffc93c', 0.1),
  ],
  wheel: () => [ring([0, 1], 2.75, 0.2, '#6b3b1a'), ring([0, 1], 2.5, 0.1, wood), ...Array.from({ length: 8 }, (_, i) => bar([0, 1], along([0, 1], 22.5 + i * 45, 2.6), 0.2, wood)), disc([0, 1], 0.42, '#6b3b1a', 0.26)],
  arch: () => [
    sheet(half, '#bfe6ff', 0.06), { shape: new THREE.TorusGeometry(2.8, 0.18, 8, 40, Math.PI), colour: wood, at: [0, 0.12, 2.6], turn: [-Math.PI / 2, 0, 0] },
    ...[36, 72, 108, 144].map((deg) => bar([0, 2.6], along([0, 2.6], deg, 2.7), 0.12, wood)), bar([-3, 2.68], [3, 2.68], 0.2, wood, 0.18), block(0, 3.4, 5.6, 1.2, '#bfe6ff', 0.06), block(-2.8, 3.4, 0.3, 1.4, wood, 0.2), block(2.8, 3.4, 0.3, 1.4, wood, 0.2), block(0, 3.4, 0.16, 1.3, wood, 0.16),
  ],
  chair: () => [
    block(0, 3.6, 7.2, 1.2, '#8ed081', 0.05), bar([-0.6, 1.72], [3, 1.72], 0.26, '#8fa3b0', 0.2), bar([-0.52, 1.68], along([-0.52, 1.68], 135, 3), 0.26, '#8fa3b0', 0.2),
    bar([-0.3, 1.8], [-0.7, 3.2], 0.16, '#55606b'), bar([2.5, 1.8], [2.8, 3.2], 0.16, '#55606b'), bar(along([-0.6, 1.6], 135, 1.7), [-1.9, 3.2], 0.12, '#55606b'),
    disc([2.6, -1.4], 0.65, '#ffc93c', 0.1),
  ],
  stop: () => [
    block(0, 4.3, 0.34, 1.6, '#8fa3b0', 0.08),
    sheet(Array.from({ length: 8 }, (_, i) => along([0, 1], 22.5 + i * 45, 2.706)), '#fff', 0.08), sheet(Array.from({ length: 8 }, (_, i) => along([0, 1], 22.5 + i * 45, 2.52)), '#d8212b', 0.11),
  ],
  pipe: () => [
    { shape: rod, colour: '#3aa6d8', at: [0, 0.2, 1], turn: [0, 30 * RAD, Math.PI / 2], size: [0.2, 7, 0.2] },
    ...[-2.2, 0.9, 2.4].map((d): Part => { const p = along([0, 1], 30, d); return { shape: rod, colour: '#1f6f98', at: [p[0], 0.2, p[1]], turn: [0, 30 * RAD, Math.PI / 2], size: [0.27, 0.3, 0.27] } }),
  ],
  fan: () => [
    sheet([[0, 3], ...fan], '#fff3e0', 0.05), sheet([[0, 3], ...leaf], '#c8875a', 0.08),
    ...Array.from({ length: 13 }, (_, i) => bar([0, 3], along([0, 3], 15 + i * 12.5, 3.5), i % 12 ? 0.07 : 0.2, i % 12 ? '#a4633a' : '#7a3f1d', i % 12 ? 0.1 : 0.16)), disc([0, 3], 0.2, '#7a3f1d', 0.24),
  ],
  sofa: () => {
    const [corner, back, foot]: Spot[] = [[1.1, 1], along([1.1, 1], 170, 3.2), along([1.1, 1], 285, 2.4)]
    // The cushion lies inside the angle, so its edges are the arms.
    return [
      bar(along(corner, 285, 0.22), along(back, 285, 0.22), 0.4, '#7a4a33', 0.24), bar(along(corner, 190, 0.1), along(foot, 190, 0.1), 0.2, '#3f2a1c', 0.2), bar([-1.6, 0.9], [-1.9, 3.3], 0.2, '#3f2a1c', 0.2),
      bar(along(back, 285, 0.4), along(back, 108, 2.7), 0.55, '#8f5a3e', 0.26), bar([-1.9, 3.2], [1.7, 3.25], 0.14, '#3f2a1c', 0.12),
    ]
  },
}

/** Something from around us, with the arms of its angle marked. */
export default function ThingsScene({ thing, colour, closed }: { thing: Thing; colour: string | null; closed: boolean }) {
  const shape = useMemo(() => sculpt(MADE[thing.name]()), [thing])
  const arms = useMemo(() => armsOf(thing.at, thing.angle, 1.7, '#ffd21f'), [thing])
  if (closed) return null
  return (
    <>
      <Arrive key={thing.name}>
        <mesh geometry={shape} material={smooth} castShadow receiveShadow raycast={() => null} />
        {thing.name === 'stop' && <Plate text="STOP" colour="#d8212b" ink="#fff" width={3.6} height={1.5} position={[0, 0.13, 1]} rotation-x={-Math.PI / 2} />}
      </Arrive>
      <group position-y={0.2}><Board key={thing.name} lines={arms} marks={[{ at: thing.at, ...thing.angle, colour: colour ?? '#ffd21f', r: 0.95 }]} /></group>
    </>
  )
}
