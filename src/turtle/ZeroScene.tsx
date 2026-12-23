import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { paint, write } from '../three/paint'
import { Baby } from '../three/Turtle'
import type { Row } from './zero'

const COLOURS = ['#2f9e6b', '#f0a92b', '#3f8fe0', '#e8658f', '#8a5fd0', '#1f9aa3']
/** From the middle of the figure to a corner of the outermost square that stands on its point. */
const REACH = 3.55
const MIDDLE = 1.05
/** How much higher each square lies than the one around it, for a square of size 1. */
const STEP = 0.09
/** Numbers lie in the middle of the triangle between a corner and the square inside. */
const OUT = 0.71
const slab = new THREE.BoxGeometry(Math.SQRT2, 1, Math.SQRT2).translate(0, -0.5, 0)
const coin = new THREE.CylinderGeometry(1, 1.06, 0.3, 36).translate(0, 0.15, 0)
const face = new THREE.CircleGeometry(0.95, 36).rotateX(-Math.PI / 2)
/** Each square is this much larger than the one inside, whose corners touch its sides. */
const sizeOf = (ring: number) => Math.SQRT2 ** ring
const smooth = (delta: number, pull: number) => (still ? 1 : 1 - Math.exp(-pull * Math.min(delta, 0.05)))

type Look = 'plain' | 'asked' | 'empty' | 'pair' | 'zero'
const LOOKS: Record<Look, [string, string]> = { plain: ['#fffaf0', '#12343b'], asked: ['#ffffff', '#c2417c'], empty: ['#ffffff', '#ffffff'], pair: ['#ffc422', '#7a3b00'], zero: ['#ffc422', '#7a3b00'] }
function Coin({ n, look, wait }: { n: number | null; look: Look; wait: number }) {
  const [colour, ink] = LOOKS[look]
  const text = n === null ? (look === 'asked' ? '?' : '') : String(n)
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = ink
    write(g, text, 80, 80, text.length > 1 ? 122 : 138)
  }), [text, colour, ink])
  useEffect(() => () => texture.dispose(), [texture])
  const group = useRef<THREE.Group>(null)
  const age = useRef(0)
  useFrame(({ clock }, delta) => {
    age.current += Math.min(delta, 0.05)
    const g = group.current
    if (!g) return
    const size = still || age.current > wait ? (look === 'empty' ? 0.45 : 1) : 0.01
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, size, smooth(delta, 11)))
    g.position.y = look === 'asked' && !still ? 0.35 + Math.sin(clock.elapsedTime * 4) * 0.3 : 0
  })
  return (
    <group ref={group} scale={0.01}>
      <mesh geometry={coin} castShadow><meshLambertMaterial color={colour} transparent={look === 'empty'} opacity={look === 'empty' ? 0.45 : 1} /></mesh>
      <mesh geometry={face} position-y={0.31}><meshLambertMaterial map={texture} transparent={look === 'empty'} opacity={look === 'empty' ? 0 : 1} /></mesh>
    </group>
  )
}

function Square({ row, ring, corner, pair, done, last }: { row: Row; ring: number; /** The corner that is asked for, on this square. */ corner: number | null; /** The corners whose difference is asked for. */ pair: number[]; done: boolean; last: boolean }) {
  const size = sizeOf(ring)
  const group = useRef<THREE.Group>(null)
  const height = useRef<THREE.Group>(null)
  useFrame(({ clock }, delta) => {
    // It grows out from under the square inside.
    if (group.current) group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, size, smooth(delta, 7)))
    // At the end a wave runs from the middle to the outside.
    if (height.current) height.current.position.y = -STEP * size + (done && !still ? Math.max(0, Math.sin(clock.elapsedTime * 3.4 - ring * 0.8)) * 0.09 * size : 0)
  })
  return (
    <group ref={height} position-y={-STEP * size}>
      <group ref={group} scale={ring ? size / Math.SQRT2 : size} rotation-y={-ring * (Math.PI / 4)}>
        <mesh geometry={slab} rotation-y={Math.PI / 4} scale={[1, STEP * 0.9, 1]} castShadow receiveShadow><meshLambertMaterial color={COLOURS[ring % COLOURS.length]} /></mesh>
        {row.map((n, i) => {
          const angle = (i - 1) * (Math.PI / 2)
          return (
            <group key={i} position={[Math.cos(angle) * OUT, 0, Math.sin(angle) * OUT]} rotation-y={ring * (Math.PI / 4)} scale={0.19}>
              <Coin n={n} look={n === null ? (corner === i ? 'asked' : 'empty') : pair.includes(i) ? 'pair' : done && last ? 'zero' : 'plain'} wait={ring || n === null ? 0.1 + i * 0.05 : 0.4 + i * 0.15} />
            </group>
          )
        })}
      </group>
    </group>
  )
}

export interface Shown { /** From the smallest square to the largest. */ rows: Row[]; /** The corner of the largest that is asked for. */ corner: number | null }
/** Squares around squares. The whole figure grows smaller as squares come around it, so that the newest is always large. */
export default function ZeroScene({ rows, corner, done }: Shown & { done: boolean }) {
  const last = rows.length - 1
  // A square on its sides reaches no further than the one on its point inside it.
  const goal = REACH / sizeOf(last - (last % 2))
  const figure = useRef<THREE.Group>(null)
  const ground = useRef(sizeOf(last))
  useFrame((_, delta) => {
    const g = figure.current
    if (!g) return
    const blend = smooth(delta, 4)
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, goal, blend))
    ground.current = THREE.MathUtils.lerp(ground.current, sizeOf(last), blend)
    g.position.y = STEP * 1.9 * ground.current * g.scale.x + 0.02
  })
  return (
    <group ref={figure} position={[0, 0, MIDDLE]} scale={goal}>
      {rows.map((row, ring) => (
        <Square key={ring} row={row} ring={ring} done={done} last={ring === last} corner={ring === last ? corner : null} pair={corner !== null && last > 0 && ring === last - 1 ? [corner, (corner + 1) % 4] : []} />
      ))}
      <group position-y={-STEP}><Baby size={0.3} /></group>
    </group>
  )
}
