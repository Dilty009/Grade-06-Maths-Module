import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import Plate from '../three/Plate'
import { sparkle } from '../three/Sparkles'
import { Baby } from '../three/Turtle'
import { Tile } from './MagicScene'
import { isNext, type Maze } from './maze'

const HOP = 0.42
const BLUE = '#3f8fe0', DEEP = '#2b6cb8', PINK = '#d6336c', PALE = '#f0b429'

/** The little turtle. It hops in an arc to where it should be, and looks where it goes. */
function Hopper({ to, size, glad }: { to: THREE.Vector3; size: number; glad: boolean }) {
  const group = useRef<THREE.Group>(null)
  const way = useRef({ from: to.clone(), to: to.clone(), time: 1, turn: 0 })
  useFrame(({ clock }, delta) => {
    const g = group.current, w = way.current
    if (!g) return
    if (!w.to.equals(to)) {
      w.from.copy(g.position)
      w.to.copy(to)
      w.time = 0
      w.turn = Math.atan2(to.x - w.from.x, to.z - w.from.z)
    }
    const before = w.time
    w.time = still ? 1 : Math.min(1, w.time + Math.min(delta, 0.05) / HOP)
    g.position.lerpVectors(w.from, w.to, w.time)
    g.position.y += Math.sin(w.time * Math.PI) * 1.1
    if (before < 1 && w.time === 1) sparkle(g.position, '#ffd447', 12, 2)
    // On the ground it turns back to the child.
    const turn = w.time < 1 ? w.turn : glad && !still ? Math.sin(clock.elapsedTime * 5) * 0.6 : 0
    g.rotation.y += Math.atan2(Math.sin(turn - g.rotation.y), Math.cos(turn - g.rotation.y)) * (still ? 1 : 1 - Math.exp(-14 * Math.min(delta, 0.05)))
  })
  return <group ref={group} position={to}><Baby size={size} /></group>
}

const pool = new RoundedBoxGeometry(1, 1, 1, 3, 0.08)
export default function MazeScene({ maze, path, left, glow, out, onStone }: { maze: Maze; path: number[]; left: number; glow: number | null; out: boolean; onStone(stone: number): void }) {
  const { stones, size, start, target, shown } = maze
  const cell = 7.5 / (size + 1)
  const at = (i: number): [number, number] => [((i % size) - (size - 1) / 2) * cell, -2.65 + (Math.floor(i / size) + 0.5) * cell]
  const here = path.at(-1)!
  const door: [number, number] = [at(size - 1)[0], -2.65 + (size + 0.5) * cell + 0.1]
  // The last hop leads out of the pool.
  const spot = useMemo(() => {
    const [x, z] = out ? door : at(here)
    return new THREE.Vector3(x, 0.5 + cell * 0.14, z)
  }, [here, out, maze]) // eslint-disable-line react-hooks/exhaustive-deps
  const colour = (i: number) => {
    if (glow === i) return '#ff7a1a'
    if (i === start) return PINK
    if (shown.includes(i)) return PALE
    return !out && isNext(maze, here, i) ? BLUE : DEEP
  }
  return (
    <>
      <mesh geometry={pool} position={[0, 0.03, -2.65 + (size * cell) / 2]} scale={[size * cell + 0.16, 0.12, size * cell + 0.12]} receiveShadow><meshLambertMaterial color="#8fdcf0" /></mesh>
      {stones.map((n, i) => <Tile key={i} n={n} at={at(i)} size={cell * 0.86} colour={colour(i)} up={path.includes(i) || glow === i} plain={glow === i || i === start} onClick={() => onStone(i)} />)}
      <Tile n={target} at={door} size={cell * 0.9} colour={PINK} up={out} onClick={() => onStone(size * size - 1)} />
      {/* What is left lies beside the way out, so that the two can be compared. */}
      <Plate text={String(left)} colour={out ? '#ffc422' : '#fffaf0'} ink={out ? '#7a3b00' : left < target ? '#c0261c' : '#12343b'} width={cell * 1.9} height={cell * 0.86} position={[at(0)[0] + cell * 0.55, 0.05, door[1]]} rotation-x={-Math.PI / 2} />
      <Hopper to={spot} size={cell * 0.62} glad={out} />
    </>
  )
}
