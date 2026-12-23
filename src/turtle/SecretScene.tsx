import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useDrag } from '../three/motion'
import { paint, write } from '../three/paint'
import Plate from '../three/Plate'
import { Baby } from '../three/Turtle'
import { lampOf, type Row } from './divide'

const CELL = 0.84, SLOTS = -0.9, WAIT = 2.75
const flat = -Math.PI / 2
const block = new RoundedBoxGeometry(CELL * 0.88, 0.32, CELL * 0.98, 3, 0.09)
const face = new THREE.PlaneGeometry(CELL * 0.74, CELL * 0.82)
const slotX = (i: number) => (i - 4) * CELL
const home = (digit: number): [number, number] => (digit < 6 ? [(digit - 3) * 1.25, WAIT] : [(digit - 7.5) * 1.25, WAIT + 1.2])

function Digit({ digit, slot, held, open, onTap, onDrop }: { digit: number; slot: number; held: boolean; open: boolean; onTap(): void; onDrop(x: number, z: number): void }) {
  const group = useRef<THREE.Group>(null)
  const colour = open ? '#ffc422' : held ? '#ff7a1a' : '#1f8f86'
  const texture = useMemo(() => paint(150, 166, (g) => { g.fillStyle = colour; g.fillRect(0, 0, 150, 166); g.fillStyle = open ? '#7a3b00' : '#fff'; write(g, String(digit), 75, 83, 145) }), [digit, colour, open])
  useEffect(() => () => texture.dispose(), [texture])
  const [x, z] = slot < 0 ? home(digit) : [slotX(slot), SLOTS]
  const handlers = useDrag(group, { order: digit * 0.5, colour, seated: slot >= 0, onTap, onDrop, rest: (target) => { target.set(x, 0.2 + (held ? 0.35 : 0), z) } })
  return (
    <group ref={group}>
      <mesh geometry={block} castShadow {...handlers}><meshLambertMaterial color={colour} /></mesh>
      <mesh geometry={face} rotation-x={flat} position-y={0.166} raycast={() => null}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}

/** Nine places for nine digits. Under each a lamp tells whether the number up to there can be divided by its place. */
export default function SecretScene({ row, held, open, onDigit, onDrop, onSlot }: { row: Row; held: number | null; open: boolean; onDigit(digit: number): void; onDrop(digit: number, slot: number | null): void; onSlot(slot: number): void }) {
  const drop = (digit: number, x: number, z: number) => {
    const slot = Math.round(x / CELL + 4)
    onDrop(digit, Math.abs(z - SLOTS) < 1.15 && slot >= 0 && slot < 9 ? slot : null)
  }
  return (
    <>
      <mesh position={[0, 0.03, SLOTS + 0.35]} receiveShadow castShadow><boxGeometry args={[CELL * 9 + 0.16, 0.06, 2.1]} /><meshLambertMaterial color={open ? '#e39a00' : '#1f7a55'} /></mesh>
      {row.map((_, i) => {
        const lamp = lampOf(row, i + 1)
        return (
          <group key={i} onClick={() => onSlot(i)}>
            <mesh position={[slotX(i), 0.07, SLOTS]} receiveShadow><boxGeometry args={[CELL * 0.92, 0.04, CELL * 1.04]} /><meshLambertMaterial color="#cfeedd" /></mesh>
            {/* Everything can be divided by 1, so the book says nothing about it. */}
            {i > 0 && <Plate text={`÷${i + 1}`} colour={lamp === 'right' ? '#ffc422' : lamp === 'wrong' ? '#f7b3a6' : '#e8f5ee'} ink={lamp === 'right' ? '#7a3b00' : lamp === 'wrong' ? '#a3221a' : '#1f7a55'} width={CELL * 0.88} height={0.62} position={[slotX(i), 0.07, SLOTS + 0.95]} rotation-x={flat} />}
          </group>
        )
      })}
      {Array.from({ length: 9 }, (_, i) => i + 1).map((d) => <Digit key={d} digit={d} slot={row.indexOf(d)} held={held === d} open={open} onTap={() => onDigit(d)} onDrop={(x, z) => drop(d, x, z)} />)}
      <group position={[-3.2, 0, -2.4]} rotation-y={0.35}><Baby size={1.05} /></group>
    </>
  )
}
