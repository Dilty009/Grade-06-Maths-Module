import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import { useDrag } from '../three/motion'
import { paint, write } from '../three/paint'
import Plate from '../three/Plate'
import { Baby } from '../three/Turtle'
import { HIDING, isFull, lineDone, lines, sumOf, type Board, type Filled } from './magic'

const GOLD = '#ffc422'
/** The quarters of a square of 16, in the colours of page 4: yellow, blue, pink and purple. */
const QUARTERS = ['#f3b81f', '#3f8fe0', '#e8658f', '#8a5fd0']
/** The same for cells that wait for a stone. */
const PALE = ['#ffe9a3', '#c3defa', '#fbcbd9', '#dccbf6']
const CELLS = ['#cfeedd', '#b5e2c9']
const Z = -0.55
const CELL: Record<number, number> = { 3: 1.24, 4: 0.96, 5: 0.8 }
const quarter = (cell: number) => (Math.floor(cell / 8) ? 2 : 0) + (cell % 4 > 1 ? 1 : 0)

const block = new RoundedBoxGeometry(1, 0.34, 1, 3, 0.1)
const face = new THREE.PlaneGeometry(0.84, 0.84)
const knob = new THREE.SphereGeometry(1, 16, 10)

function placesFor(size: number) {
  const cell = CELL[size]
  const at = (c: number): [number, number] => [((c % size) - (size - 1) / 2) * cell, Z + (Math.floor(c / size) - (size - 1) / 2) * cell]
  return { cell, at, edge: (size / 2) * cell }
}

interface StoneProps { stone: number; size: number; home: THREE.Vector3; order: number; colour: string; fixed: boolean; held: boolean; seated: boolean; solved: boolean; onTap(): void; onDrop(x: number, z: number): void }
function Stone({ stone, size, home, order, colour, fixed, held, seated, solved, onTap, onDrop }: StoneProps) {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = '#fff'
    write(g, String(stone), 80, 80, stone > 9 ? 124 : 146)
  }), [stone, colour])
  useEffect(() => () => texture.dispose(), [texture])
  const handlers = useDrag(group, {
    order, colour, seated, onTap,
    rest: (target) => { target.copy(home); if (held) target.y += 0.45 },
    onDrop: (x, z) => (fixed ? onTap() : onDrop(x, z)),
  })
  useFrame(({ clock }) => {
    // The finished square dances, one stone after the other.
    if (inner.current) inner.current.position.y = solved && !still ? Math.max(0, Math.sin(clock.elapsedTime * 3 - home.x - home.z)) * 0.22 : 0
  })
  return (
    <group ref={group}>
      <group ref={inner} scale={size}>
        <mesh geometry={block} castShadow {...handlers}><meshLambertMaterial color={colour} /></mesh>
        <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.176} raycast={() => null}><meshLambertMaterial map={texture} /></mesh>
      </group>
    </group>
  )
}

interface SceneProps { board: Board; filled: Filled; held: number | null; glow: number[]; solved: boolean; onStone(stone: number): void; onDrop(stone: number, cell: number | null): void; onCell(cell: number): void }
export default function MagicScene({ board, filled, held, glow, solved, onStone, onDrop, onCell }: SceneProps) {
  const { size, target, stones, given } = board
  const { cell, at, edge } = placesFor(size)
  const loose = stones.filter((s) => !given.includes(s))
  // The stones wait in rows in front of the square. Each keeps its own place there.
  const perRow = size === 3 ? 5 : size === 4 ? 6 : 9
  const pitch = Math.min(7.5 / perRow, cell * 1.12)
  const rows = Math.ceil(loose.length / perRow)
  const homes = useMemo(() => new Map(stones.map((stone) => {
    const on = filled.indexOf(stone)
    if (on >= 0) return [stone, new THREE.Vector3(at(on)[0], 0.12 + cell * 0.15, at(on)[1])]
    const i = loose.indexOf(stone), row = Math.floor(i / perRow)
    const inRow = Math.min(perRow, loose.length - row * perRow)
    return [stone, new THREE.Vector3(((i % perRow) - (inRow - 1) / 2) * pitch, cell * 0.15 + 0.01, 4.35 - (rows - 1 - row) * pitch)]
  })), [filled]) // eslint-disable-line react-hooks/exhaustive-deps
  const drop = (stone: number, x: number, z: number) => {
    const c = Math.round(x / cell + (size - 1) / 2), r = Math.round((z - Z) / cell + (size - 1) / 2)
    onDrop(stone, c >= 0 && c < size && r >= 0 && r < size ? r * size + c : null)
  }
  const wide = Math.min(cell * 0.86, 0.95), high = Math.min(0.62, cell * 0.7)
  return (
    <>
      <mesh position={[0, 0.03, Z]} receiveShadow castShadow><boxGeometry args={[edge * 2 + 0.2, 0.06, edge * 2 + 0.2]} /><meshLambertMaterial color="#1f7a55" /></mesh>
      {given.map((_, i) => {
        const [x, z] = at(i)
        const lit = glow.includes(i)
        return (
          <mesh key={i} position={[x, 0.08, z]} receiveShadow onClick={() => onCell(i)}>
            <boxGeometry args={[cell - 0.06, 0.06, cell - 0.06]} />
            <meshLambertMaterial color={lit ? '#ffffff' : size === 4 ? PALE[quarter(i)] : CELLS[i % 2]} emissive={lit ? '#ffb200' : '#000'} emissiveIntensity={lit ? 0.4 : 0} />
          </mesh>
        )
      })}
      {lines(size).map((line) => {
        const full = isFull(line.cells, filled), right = lineDone(line, filled, target)
        const sum = sumOf(line.cells, filled)
        if (line.kind === 'block') {
          const [x, z] = at(line.cells[0])
          return <mesh key={`b${line.index}`} geometry={knob} position={[x + cell / 2, 0.42, z + cell / 2]} scale={right ? 0.17 : 0.1}><meshLambertMaterial color={right ? GOLD : '#ffffff'} emissive={right ? '#ff9d00' : '#000'} emissiveIntensity={0.5} /></mesh>
        }
        if (!sum) return null
        const out = edge + 0.5
        const place: [number, number] = line.kind === 'row' ? [out, at(line.cells[0])[1]] : line.kind === 'column' ? [at(line.cells[0])[0], Z + out - 0.1] : line.kind === 'down' ? [out, Z + out - 0.1] : [out, Z - out + 0.1]
        return (
          <Plate
            key={line.kind + line.index} text={String(sum)} colour={right ? GOLD : full ? '#f7c9bd' : '#fffaf0'} ink={right ? '#7a3b00' : full ? '#a3221a' : '#4a666c'}
            width={wide} height={high} position={[place[0], 0.03, place[1]]} rotation-x={-Math.PI / 2}
          />
        )
      })}
      {stones.map((s) => {
        const on = filled.indexOf(s), fixed = given.includes(s)
        return (
          <Stone
            key={s} stone={s} size={cell * 0.84} home={homes.get(s)!} order={fixed ? 0 : loose.indexOf(s) * 0.5} fixed={fixed} held={held === s} seated={on >= 0} solved={solved}
            colour={solved ? '#e08a00' : fixed ? '#3b4650' : '#1f8f86'} onTap={() => onStone(s)} onDrop={(x, z) => drop(s, x, z)}
          />
        )
      })}
      <group position={[-3.15, 0, -1.9]} rotation-y={0.35}><Baby size={1.25} /></group>
    </>
  )
}

/** The finished square of page 4, on which four cells at a time are chosen. */
export function FindScene({ chosen, found, onCell }: { chosen: number[]; found: string[]; onCell(cell: number): void }) {
  const { cell, at } = placesFor(4)
  const big = 1.45
  return (
    <>
      <group position={[0, 0, 1.15]} scale={big}>
        <mesh position={[0, 0.03, Z]} receiveShadow castShadow><boxGeometry args={[cell * 4 + 0.2, 0.06, cell * 4 + 0.2]} /><meshLambertMaterial color="#1f7a55" /></mesh>
        {HIDING.map((n, i) => <Tile key={i} n={n} at={at(i)} size={cell * 0.92} colour={QUARTERS[quarter(i)]} up={chosen.includes(i)} onClick={() => onCell(i)} />)}
        {found.map((id) => {
          const [x, z] = at(Number(id))
          return <mesh key={id} geometry={knob} position={[x + cell / 2, 0.42, z + cell / 2]} scale={0.17}><meshLambertMaterial color={GOLD} emissive="#ff9d00" emissiveIntensity={0.55} /></mesh>
        })}
      </group>
      <group position={[-3.2, 0, -2.5]} rotation-y={0.35}><Baby size={1.1} /></group>
    </>
  )
}
/** A number to tap. It rises when it is chosen, and turns gold unless it is `plain`. */
export function Tile({ n, at: [x, z], size, colour, up, plain, onClick }: { n: number; at: [number, number]; size: number; colour: string; up: boolean; plain?: boolean; onClick(): void }) {
  const group = useRef<THREE.Group>(null)
  const gold = up && !plain
  const shade = gold ? '#ffc422' : colour
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = shade
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = gold ? '#7a3b00' : '#fff'
    write(g, String(n), 80, 80, n > 99 ? 88 : n > 9 ? 124 : 146)
  }), [n, shade, gold])
  useEffect(() => () => texture.dispose(), [texture])
  useFrame((_, delta) => {
    if (group.current) group.current.position.y += ((up ? 0.5 : 0.2) - group.current.position.y) * (still ? 1 : 1 - Math.exp(-14 * Math.min(delta, 0.05)))
  })
  return (
    <group ref={group} position={[x, 0.2, z]} scale={size}>
      <mesh geometry={block} castShadow onClick={(e) => { e.stopPropagation(); onClick() }} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}><meshLambertMaterial color={shade} /></mesh>
      <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.176} raycast={() => null}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}
