import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { distance, turnOf, type Opening, type Spot } from './angle'
import Board, { armsOf, type Mark } from './Board'

const RAD = Math.PI / 180
const R = 1.9
const HOMES: Spot[] = [[1.9, 3.1], [-3.6, 3.1]]
const FOLDER: Spot = [0, 1.1]

/** A quarter of a round sheet with its torn edge, lying between 270 and 360 degrees. */
const quarter = (() => {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  for (let i = 0; i <= 24; i++) {
    const deg = (-90 * i) / 24
    const r = R * (1 + 0.035 * Math.sin(i * 1.7) + 0.02 * Math.sin(i * 3.1))
    shape.lineTo(r * Math.cos(deg * RAD), r * Math.sin(deg * RAD))
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false }).rotateX(-Math.PI / 2)
})()
const paper = new THREE.MeshLambertMaterial({ color: '#ffe15a', side: THREE.DoubleSide })
const back = new THREE.MeshLambertMaterial({ color: '#f3c832', side: THREE.DoubleSide })

function Folding({ folds }: { folds: number }) {
  const first = useRef<(THREE.Group | null)[]>([])
  const second = useRef<THREE.Group>(null)
  const state = useRef([0, 0])
  useFrame((_, delta) => {
    const step = still ? 1 : Math.min(delta, 0.05) * 1.6
    state.current = state.current.map((t, i) => Math.min(1, folds > i ? t + step : t))
    const ease = (t: number) => (t * t * (3 - 2 * t)) * Math.PI
    for (const g of first.current) if (g) g.rotation.x = ease(state.current[0]) * 0.995
    if (second.current) second.current.rotation.z = -ease(state.current[1]) * 0.99
  })
  const half = (side: number) => (
    <group rotation-y={0}>
      {/* The near quarter lies still, the far one folds over it. */}
      <mesh geometry={quarter} material={paper} scale-x={side} castShadow receiveShadow />
      <group ref={(g) => { first.current[side > 0 ? 0 : 1] = g }}><mesh geometry={quarter} material={back} scale={[side, 1, -1]} castShadow /></group>
    </group>
  )
  return (
    <group position={[FOLDER[0], 0.1, FOLDER[1]]} scale={1.6}>
      {half(1)}
      <group ref={second}>{half(-1)}</group>
    </group>
  )
}

/** A folded corner, which glides to where it is held or laid. */
function Corner({ at, turn, small }: { at: Spot; turn: number; small: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const k = still ? 1 : 1 - Math.exp(-13 * Math.min(delta, 0.05))
    g.position.x += (at[0] - g.position.x) * k
    g.position.z += (at[1] - g.position.z) * k
    g.rotation.y += (turnOf(turn - g.rotation.y / RAD + 180) - 180) * RAD * k
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, small ? 0.72 : 1, k))
  })
  return <group ref={group} position={[at[0], 0.1, at[1]]}><mesh geometry={quarter} material={paper} castShadow receiveShadow /></group>
}

interface Props {
  angle: Opening
  corners: 1 | 2
  /** Corners already laid on the angle. */
  laid: number
  /** Folds made so far, while the corner is being folded. */
  folds: number | null
  /** The corner in the hand. */
  held: Spot | null
  colour: string | null
  closed: boolean
  onHold(at: Spot | null): void
  onLay(): void
  onFold(): void
}

/** An angle of sticks, to be measured with corners of folded paper. */
export default function CornerScene({ angle, corners, laid, folds, held, colour, closed, onHold, onLay, onFold }: Props) {
  const corner = useMemo((): Spot => {
    const ends = [angle.from, angle.from + angle.sweep].map((d) => [Math.cos(d * RAD) * 2.7, -Math.sin(d * RAD) * 2.7])
    return [0, 0.6].map((c, k) => c - (Math.min(0, ends[0][k], ends[1][k]) + Math.max(0, ends[0][k], ends[1][k])) / 2) as Spot
  }, [angle])
  const lines = useMemo(() => armsOf(corner, angle, 2.7), [corner, angle])
  const marks = useMemo((): Mark[] => (colour ? [{ at: corner, ...angle, colour, r: 1 }] : [{ at: corner, ...angle, colour: '#2f73d0', r: angle.sweep < 40 ? 1.1 : 0.5 }]), [corner, angle, colour])
  const start = useRef<Spot>([0, 0])
  if (closed) return null
  if (folds !== null) return <><Folding folds={folds} /><Board onTouch={(phase) => { if (phase === 'down') onFold() }} /></>
  return (
    <>
      {Array.from({ length: corners }, (_, i) => {
        const down = i < laid
        return <Corner key={i} at={down ? corner : i === laid && held ? held : HOMES[i]} turn={down || (i === laid && held) ? angle.from + 90 * (i + 1) : i ? 0 : 0} small={!down && !(i === laid && held)} />
      })}
      <group position-y={0.08}>
        <Board
          lines={lines} marks={marks}
          onTouch={laid === corners ? undefined : (phase, at) => {
            if (phase === 'down') start.current = at
            if (phase !== 'up') return onHold(at)
            // A simple tap on the paper lays it as well.
            const tapped = distance(start.current, at) < 0.3 && at[1] > 2.6
            onHold(null)
            if (tapped || distance(at, corner) < 1.3) onLay()
          }}
        />
      </group>
    </>
  )
}
