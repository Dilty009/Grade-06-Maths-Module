import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { DRAG_HEIGHT, useDrag } from '../three/motion'
import { paint, write } from '../three/paint'
import { Baby } from '../three/Turtle'
import { angleOf, HIGH, stateOf, stepsOf, type Figure, type Laid, type Side } from './tarsia'

const COLOURS = ['#c2417c', '#2f73d0', '#1d8a58', '#c65f22', '#7a4fb5', '#178a92']
const rad = THREE.MathUtils.degToRad
/** How large a triangle is, where the middle of the figure lies, and the row in front of the child, for each figure. */
const LAYOUT: Record<string, { size: number; middle: number; row: number }> = {
  '1': { size: 2.3, middle: -0.6, row: 3.4 },
  '2': { size: 1.75, middle: 0.1, row: 4.12 },
  '3': { size: 2.05, middle: 0.8, row: 3.92 },
}
/** Where the stack of the others lies, and how small they are there. */
const STACK = { x: 3.25, z: -2.1, scale: 0.55 }

/** A triangle with its point at the back, its middle at 0, and its sides a little shorter than 1. */
function triangle(side: number) {
  const r = side / Math.sqrt(3)
  return new THREE.Shape([90, 210, 330].map((a) => new THREE.Vector2(Math.cos(rad(a)) * r, Math.sin(rad(a)) * r)))
}
const flat = new THREE.ShapeGeometry(triangle(0.95)).rotateX(-Math.PI / 2)
const block = new THREE.ExtrudeGeometry(triangle(0.9), { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }).rotateX(-Math.PI / 2)
const TOP = 0.13
const face = new THREE.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2)
const bar = new THREE.CapsuleGeometry(0.028, 0.5, 4, 10).rotateZ(Math.PI / 2)

/** Lengths along a side, for a side of 1. */
const EDGE = 0.055
const emOf = (side: Side) => (side.length < 4 ? 0.25 : side.length < 6 ? 0.19 : 0.165)
const longOf = (side: Side) => side.length * 0.52 * emOf(side)
const highOf = (side: Side) => emOf(side) * 0.72
/** How far each writing has to move along its side, so that long ones do not meet in a corner. */
function shiftsOf(sides: Side[]) {
  const steps = [0, 0.03, -0.03, 0.06, -0.06, 0.09, -0.09, 0.12, -0.12, 0.15, -0.15]
  // Points around a writing, as seen from the next side: along that side from the shared corner, and away from it.
  const meet = (a: number, moveA: number, b: number, moveB: number) => {
    const [endA, startB] = [0.5 - moveA - longOf(sides[a]) / 2, 0.5 + moveB - longOf(sides[b]) / 2]
    let hits = 0
    for (let u = endA; u < 0.7; u += 0.03) {
      for (const v of [EDGE, EDGE + highOf(sides[a]) / 2, EDGE + highOf(sides[a])]) {
        const [along, away] = [u / 2 + v * HIGH, u * HIGH - v / 2]
        if (along > startB - 0.03 && away > EDGE - 0.03 && away < EDGE + highOf(sides[b]) + 0.03) hits++
      }
    }
    return hits
  }
  let best = [0, 0, 0], least = Infinity
  for (const x of steps) for (const y of steps) for (const z of steps) {
    const moves = [x, y, z]
    if (moves.some((m, i) => (m && !sides[i]) || Math.abs(m) + longOf(sides[i]) / 2 > 0.44)) continue
    let cost = Math.abs(x) + Math.abs(y) + Math.abs(z)
    for (let i = 0; i < 3 && cost < least; i++) if (sides[i] && sides[(i + 1) % 3]) cost += 10 * meet(i, moves[i], (i + 1) % 3, moves[(i + 1) % 3])
    if (cost < least) [best, least] = [moves, cost]
  }
  return best
}

/** The writing along the three sides. After every turn it is written anew, so that none of it stands on its head. */
function writeSides(sides: Side[], shifts: number[], steps: number) {
  const px = 384, unit = px / 1.2
  return paint(px, px, (g) => {
    g.fillStyle = '#fff'
    sides.forEach((side, i) => {
      if (!side) return
      g.save()
      g.translate(px / 2, px / 2)
      g.rotate(rad(angleOf(i, 0) - 90))
      // Clockwise along the side is to the left here.
      g.translate(-unit * shifts[i], unit * (HIGH / 3 - EDGE - highOf(side) / 2))
      // Seen on the table, the line would now lean by this much.
      const lean = ((angleOf(i, steps) - 90 + 540) % 360) - 180
      if (Math.abs(lean) > 90) g.rotate(Math.PI)
      write(g, side.replace('-', '−'), 0, 0, unit * emOf(side))
      g.restore()
    })
  })
}

interface PieceProps { sides: Side[]; size: number; home: THREE.Vector3; steps: number; order: number; colour: string; held: boolean; seated: boolean; /** Still in the stack. */ asleep: boolean; solved: boolean; onTap(): void; onDrop(x: number, z: number): void }
function Piece({ sides, size, home, steps, order, colour, held, seated, asleep, solved, onTap, onDrop }: PieceProps) {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const shifts = useMemo(() => shiftsOf(sides), [sides])
  const texture = useMemo(() => writeSides(sides, shifts, steps), [sides, shifts, steps])
  useEffect(() => () => texture.dispose(), [texture])
  const handlers = useDrag(group, { order, colour, seated, onTap, rest: (target) => { target.copy(home) }, onDrop })
  const goal = -steps * (Math.PI / 3)
  useFrame(({ clock }, delta) => {
    const g = inner.current
    if (!g) return
    // The short way round.
    const away = Math.atan2(Math.sin(goal - g.rotation.y), Math.cos(goal - g.rotation.y))
    const blend = still ? 1 : 1 - Math.exp(-13 * Math.min(delta, 0.05))
    g.rotation.y += away * blend
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, size * (asleep ? STACK.scale : 1), blend))
    g.position.y = solved && !still ? Math.max(0, Math.sin(clock.elapsedTime * 3 - home.x - home.z)) * 0.25 : Math.min(Math.abs(away), 1) * 0.3
  })
  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={block} castShadow {...(asleep ? {} : handlers)}><meshLambertMaterial color={colour} emissive={held ? '#ffb200' : solved ? colour : '#000'} emissiveIntensity={held ? 0.22 : 0.25} /></mesh>
        <mesh geometry={face} visible={!asleep} position-y={TOP + 0.006} raycast={() => null}><meshBasicMaterial map={texture} transparent depthWrite={false} /></mesh>
      </group>
    </group>
  )
}

interface SceneProps { figure: Figure; laid: Laid; held: number | null; glow: number | null; solved: boolean; onTurn(piece: number): void; onDrop(piece: number, slot: number | null): void }
export default function TarsiaScene({ figure, laid, held, glow, solved, onTurn, onDrop }: SceneProps) {
  const { slots, pieces, joints, first, queue, id } = figure
  const { size, middle, row } = LAYOUT[id]
  const whole = useRef<THREE.Group>(null)
  const spun = useRef(solved ? 1 : 0)
  useFrame((_, delta) => {
    // The finished figure turns once, all the way round.
    spun.current = solved ? Math.min(1, spun.current + (still ? 1 : Math.min(delta, 0.05) / 2.2)) : 0
    const t = spun.current
    if (whole.current) whole.current.rotation.y = -Math.PI * 2 * t * t * (3 - 2 * t)
  })
  /** In front of the child the points are up and down in turn, so that the triangles lie close together. */
  const seats = useMemo(() => laid.hand.map((_, i) => {
    const up = i % 2 === 0
    // The middle of a triangle is nearer to its flat side.
    return { up, home: new THREE.Vector3((i - (laid.hand.length - 1) / 2) * size * 0.58, 0.02, row + (up ? 1 : -1) * (HIGH / 6) * size - middle) }
  }), [laid.hand.length, size, middle, row])
  const stack = useMemo(() => pieces.map((_, i) => new THREE.Vector3(STACK.x, 0.02 + ((queue.length - 1 - queue.indexOf(i)) * TOP + 0.005) * size * STACK.scale, STACK.z - middle)), [pieces, queue, size, middle])
  const homes = useMemo(() => slots.map(({ x, y }) => new THREE.Vector3(x * size, 0.06, y * size)), [slots, size])
  const drop = (piece: number, x: number, z: number) => {
    // The camera looks down at a slant, so a lifted triangle covers what lies a little behind it. The child aims at that.
    const seen = z - DRAG_HEIGHT * 0.75
    const near = homes.map((h, i) => ({ i, far: Math.hypot(h.x - x, h.z - seen) })).filter(({ i }) => i !== first).sort((a, b) => a.far - b.far)[0]
    onDrop(piece, near.far < size * 0.55 ? near.i : null)
  }
  return (
    <>
      <group ref={whole} position={[0, 0, middle]}>
        {slots.map(({ x, y, up }, i) => (
          <group key={i} position={[x * size, 0.02, y * size]} rotation-y={up ? 0 : Math.PI} scale={size}>
            <mesh geometry={flat} scale={1.09} receiveShadow><meshLambertMaterial color="#1f7a55" /></mesh>
            <mesh geometry={flat} position-y={0.01} receiveShadow><meshLambertMaterial color={glow === i ? '#fff' : '#cfeedd'} emissive={glow === i ? '#ffb200' : '#000'} emissiveIntensity={0.45} /></mesh>
          </group>
        ))}
        {joints.map((joint) => {
          const state = stateOf(figure, laid, joint)
          if (state === 'open') return null
          const right = state === 'right'
          return (
            <mesh key={joint.slots.join()} geometry={bar} position={[joint.x * size, 0.06 + (TOP - 0.012) * size, joint.y * size]} rotation-y={rad(90 - joint.angles[0])} scale={size}>
              <meshLambertMaterial color={right ? '#ffc422' : '#e0392b'} emissive={right ? '#ff9d00' : '#7a0d05'} emissiveIntensity={0.55} />
            </mesh>
          )
        })}
        {pieces.map((sides, i) => {
          const slot = laid.at.indexOf(i), seat = laid.hand.indexOf(i)
          const { home, up } = slot >= 0 ? { home: homes[slot], up: slots[slot].up } : seat >= 0 ? seats[seat] : { home: stack[i], up: true }
          return (
            <Piece
              key={i} sides={sides} size={size} home={home} steps={stepsOf(up, laid.turns[i])} asleep={slot < 0 && seat < 0}
              order={i === first ? 0 : 1 + queue.indexOf(i) * 0.6} colour={i === first && !solved ? '#3b4650' : COLOURS[i % COLOURS.length]} held={held === i && !solved} seated={slot >= 0} solved={solved}
              onTap={() => onTurn(i)} onDrop={(x, z) => (i === first ? onTurn(i) : drop(i, x, z - middle))}
            />
          )
        })}
      </group>
      <group position={[-3.2, 0, -2.3]} rotation-y={0.35}><Baby size={1.15} /></group>
    </>
  )
}
