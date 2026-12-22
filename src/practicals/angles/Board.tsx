import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { sparkle } from '../../three/Sparkles'
import { along, bearing, distance, type Spot } from './angle'

const RAD = Math.PI / 180
export interface Line { a: Spot; b: Spot; colour?: string; thick?: number; /** Seconds before it falls. */ wait?: number; ghost?: boolean }
export interface Mark { at: Spot; from: number; sweep: number; colour: string; r?: number }
export interface Letter { at: Spot; text: string; colour?: string; size?: number }
export interface Pad { at: Spot; size: Spot; colour: string }
export interface Curve { points: Spot[]; colour?: string }
export interface Dot { at: Spot; colour?: string; size?: number; beat?: boolean }

const round = new THREE.CylinderGeometry(1, 1, 1, 12)
const knob = new THREE.SphereGeometry(1, 14, 10)
const STICK = '#8a4b1f'
const HEIGHT = 0.2

/** A stick that falls on to the table, or the glow of a place for one. */
function Stick({ a, b, colour = STICK, thick = 0.075, wait = 0, ghost }: Line) {
  const group = useRef<THREE.Group>(null)
  const age = useRef(-wait)
  const length = distance(a, b)
  useFrame(({ clock }, delta) => {
    age.current += Math.min(delta, 0.05)
    const g = group.current
    if (!g) return
    const t = still || ghost ? 1 : THREE.MathUtils.clamp(age.current / 0.5, 0, 1)
    g.visible = t > 0
    // Falls, and bounces once.
    g.position.y = HEIGHT + (t < 0.7 ? (1 - (t / 0.7) ** 2) * 4 : Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.25)
    g.scale.setScalar(ghost && !still ? 1 + Math.sin(clock.elapsedTime * 6) * 0.03 : 1)
  })
  return (
    <group ref={group} position={[(a[0] + b[0]) / 2, HEIGHT, (a[1] + b[1]) / 2]} rotation-y={bearing(a, b) * RAD} visible={false}>
      <mesh geometry={round} rotation-z={Math.PI / 2} scale={[thick, length, thick]} castShadow={!ghost} raycast={() => null}>
        <meshLambertMaterial color={ghost ? '#ffc93c' : colour} transparent={ghost} opacity={ghost ? 0.6 : 1} />
      </mesh>
      {!ghost && [-1, 1].map((s) => <mesh key={s} geometry={knob} position-x={(s * length) / 2} scale={thick * 1.02} raycast={() => null}><meshLambertMaterial color={colour} /></mesh>)}
    </group>
  )
}

/** The space of an angle, which sweeps open from one arm to the other. A right angle is square. */
function Wedge({ at, from, sweep, colour, r = 0.9 }: Mark) {
  const fill = useRef<THREE.Mesh>(null)
  const square = Math.abs(sweep - 90) < 0.6
  const shape = useMemo(() => {
    if (!square) return new THREE.CircleGeometry(r, Math.max(6, Math.ceil(sweep / 6)), from * RAD, sweep * RAD)
    const [p, q] = [new THREE.Vector2(Math.cos(from * RAD), Math.sin(from * RAD)).multiplyScalar(r * 0.75), new THREE.Vector2(-Math.sin(from * RAD), Math.cos(from * RAD)).multiplyScalar(r * 0.75)]
    return new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(), p, p.clone().add(q), q]))
  }, [from, sweep, r, square])
  const edge = useMemo(() => (square ? null : new THREE.TorusGeometry(r, 0.04, 6, Math.max(8, Math.ceil(sweep / 5)), sweep * RAD).rotateZ(from * RAD)), [from, sweep, r, square])
  useEffect(() => () => { shape.dispose(); edge?.dispose() }, [shape, edge])
  useEffect(() => sparkle(new THREE.Vector3(at[0], 0.3, at[1]), colour, 14, 1.8), [at, colour])
  const age = useRef(0)
  useFrame((_, delta) => {
    age.current = Math.min(1, age.current + Math.min(delta, 0.05) * 2.6)
    const t = still ? 1 : 1 - (1 - age.current) ** 3
    fill.current?.scale.setScalar(Math.max(t, 0.001))
  })
  return (
    <mesh ref={fill} geometry={shape} position={[at[0], 0.13, at[1]]} rotation-x={-Math.PI / 2} raycast={() => null}>
      <meshBasicMaterial color={colour} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
      {edge && <mesh geometry={edge} position-z={0.02} raycast={() => null}><meshBasicMaterial color={colour} /></mesh>}
    </mesh>
  )
}

function Bend({ points, colour = STICK }: Curve) {
  const shape = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, HEIGHT, z))), 40, 0.075, 8), [points])
  useEffect(() => () => shape.dispose(), [shape])
  return <mesh geometry={shape} castShadow raycast={() => null}><meshLambertMaterial color={colour} /></mesh>
}

function Tray({ at, size: [w, d], colour }: Pad) {
  const shape = useMemo(() => new RoundedBoxGeometry(w, 0.1, d, 3, 0.05), [w, d])
  useEffect(() => () => shape.dispose(), [shape])
  const paint = useRef<THREE.MeshLambertMaterial>(null)
  const goal = useMemo(() => new THREE.Color(colour), [colour])
  useFrame(() => { paint.current?.color.lerp(goal, 0.2) })
  return <mesh geometry={shape} position={[at[0], 0.05, at[1]]} receiveShadow raycast={() => null}><meshLambertMaterial ref={paint} /></mesh>
}

function Bead({ at, colour = '#2f73d0', size = 0.16, beat }: Dot) {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => { mesh.current?.scale.setScalar(size * (beat && !still ? 1.25 + Math.sin(clock.elapsedTime * 7) * 0.3 : 1)) })
  return <mesh ref={mesh} geometry={knob} position={[at[0], 0.2, at[1]]} castShadow raycast={() => null}><meshLambertMaterial color={colour} /></mesh>
}

export type Touch = (phase: 'down' | 'move' | 'up', at: Spot) => void
/** Follows a finger over the whole table. */
export function Finger({ onTouch }: { onTouch: Touch }) {
  const held = useRef(false)
  const tools = useMemo(() => ({ plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), at: new THREE.Vector3() }), [])
  const tell = (phase: 'down' | 'move' | 'up', e: ThreeEvent<PointerEvent>) => {
    if (e.ray.intersectPlane(tools.plane, tools.at)) onTouch(phase, [tools.at.x, tools.at.z])
  }
  return (
    <mesh
      position={[0, 0.2, 1.05]} rotation-x={-Math.PI / 2}
      onPointerDown={(e) => {
        ;(e.target as Element).setPointerCapture(e.pointerId)
        held.current = true
        tell('down', e)
      }}
      onPointerMove={(e) => { if (held.current) tell('move', e) }}
      onPointerUp={(e) => { if (held.current) tell('up', e); held.current = false }}
      onPointerCancel={() => { held.current = false }}
    >
      <planeGeometry args={[8.4, 8.6]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  )
}

export interface BoardProps {
  pads?: Pad[]
  lines?: Line[]
  curves?: Curve[]
  marks?: Mark[]
  letters?: Letter[]
  dots?: Dot[]
  onTouch?: Touch
  /** The table is cleared for the finale. */
  closed?: boolean
  children?: ReactNode
}
const place = (s: Spot) => s.map((n) => n.toFixed(2)).join()

/** A drawing of sticks, coloured angles and letters on the table. */
export default function Board({ pads = [], lines = [], curves = [], marks = [], letters = [], dots = [], onTouch, closed, children }: BoardProps) {
  if (closed) return null
  return (
    <>
      {pads.map((p) => <Tray key={place(p.at)} {...p} />)}
      {lines.map((l) => <Stick key={`${place(l.a)} ${place(l.b)} ${l.ghost}`} {...l} />)}
      {curves.map((c) => <Bend key={place(c.points[1])} {...c} />)}
      {marks.map((m) => <Wedge key={`${place(m.at)} ${m.from} ${m.sweep}`} {...m} />)}
      {dots.map((d) => <Bead key={place(d.at)} {...d} />)}
      {letters.map(({ at, text, colour = '#12343b', size = 0.62 }) => <Plate key={`${text}${place(at)}`} text={text} colour="#fffaf0" ink={colour} width={size} height={size} position={[at[0], 0.42, at[1]]} rotation-x={-1} />)}
      {children}
      {onTouch && <Finger onTouch={onTouch} />}
    </>
  )
}

/** Two arms from one corner. */
export const armsOf = (at: Spot, { from, sweep }: { from: number; sweep: number }, length: number, colour?: string): Line[] =>
  [from, from + sweep].map((deg, i) => ({ a: at, b: along(at, deg, length), colour, wait: i * 0.15 }))
