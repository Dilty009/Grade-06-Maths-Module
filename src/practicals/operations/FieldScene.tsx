import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import TapHere from '../../three/TapHere'
import { ball, box, sculpt, smooth } from '../../three/sculpt'
import { tensOf, type Field } from './field'

const WIDTH = 7.1
const DEPTH = 6.5
const BACK = -2.4
const GAP = 0.36
/** Where the plank waits, in front of the piles, until it is taken. */
const WAITING = BACK + DEPTH + 0.5

/** The widest line of olives. Longer piles go on in the next line. */
const MOST = 46
const olive = new THREE.IcosahedronGeometry(0.5, 1).scale(1, 0.8, 0.78)
const plank = sculpt([
  { shape: box, colour: '#e08a2e', at: [0, 0.2, 0], size: [7.5, 0.34, 0.1] }, { shape: box, colour: '#ffc93c', at: [0, 0.39, 0], size: [7.5, 0.05, 0.13] },
  ...[-3.75, 3.75].map((x) => ({ shape: ball, colour: '#ffc93c', at: [x, 0.3, 0] as [number, number, number], size: 0.16 })),
])
const YOUNG = new THREE.Color('#a9c13f')
const TENS = new THREE.Color('#3fae55')
const REST = new THREE.Color('#a85fd0')
const CLOTH = [new THREE.Color('#f3e2bd'), new THREE.Color('#e2c997')]

interface Props {
  field: Field
  /** Piles before the plank, once it stands. */
  cut: number | null
  /** What is written on each part: the tens and the rest. */
  signs: [string, string] | null
  /** The part, or both, whose sum was just found. */
  solved: number
  onAim(cut: number | null): void
  onCut(cut: number): void
}

export default function FieldScene({ field, cut, signs, solved, onAim, onCut }: Props) {
  const { across, rows } = field
  const olives = useRef<THREE.InstancedMesh>(null)
  const beds = useRef<THREE.InstancedMesh>(null)
  const post = useRef<THREE.Group>(null)
  const [aim, setAim] = useState<number | null>(null)
  const lines = Math.ceil(across / MOST)
  const inLine = Math.ceil(across / lines)
  const dx = WIDTH / inLine
  const dz = DEPTH / rows
  const tensFirst = cut === tensOf(rows)
  const state = useMemo(() => ({
    time: 0, solvedAt: -9, solved: 0, gap: 0, busy: 6, cut: null as number | null, matrix: new THREE.Matrix4(), turn: new THREE.Quaternion(), at: new THREE.Vector3(), size: new THREE.Vector3(),
    colours: Array.from({ length: rows }, () => YOUNG.clone()),
  }), [rows])
  const isTens = (row: number) => cut !== null && (row < cut) === tensFirst
  const lineZ = (n: number) => BACK + n * dz

  useFrame((_, delta) => {
    const s = state
    const step = Math.min(delta, 0.05)
    s.time += step
    if (solved !== s.solved) {
      s.solved = solved
      s.solvedAt = s.time
      s.busy = s.time + 5
    }
    if (cut !== s.cut) {
      s.cut = cut
      s.busy = s.time + 5
    }
    if (post.current) {
      const n = cut ?? aim
      post.current.position.set(0, n !== null && cut === null ? 0.12 : 0, n === null ? WAITING : lineZ(n))
    }
    // There may be thousands of them, so they rest once nothing changes.
    if (s.time > s.busy) return
    s.gap += ((cut === null ? 0 : GAP) - s.gap) * (still ? 1 : 1 - Math.exp(-7 * step))
    for (let row = 0; row < rows; row++) {
      const z = lineZ(row + 0.5) + (cut === null ? 0 : row < cut ? -s.gap / 2 : s.gap / 2)
      s.colours[row].lerp(cut === null ? YOUNG : isTens(row) ? TENS : REST, 0.1)
      s.matrix.compose(s.at.set(0, 0.05, z), s.turn, s.size.set(WIDTH + 0.12, 0.12, dz * 0.96))
      beds.current?.setMatrixAt(row, s.matrix)
      beds.current?.setColorAt(row, CLOTH[row % 2])
      const dancing = !still && (solved === 3 || (solved === 1 && isTens(row)) || (solved === 2 && !isTens(row)))
      for (let i = 0; i < across; i++) {
        // They pop up in a wave when the table opens, and jump in a wave when their sum is right.
        const grown = still ? 1 : THREE.MathUtils.clamp((s.time - 0.4 - (row + i / lines) * 0.028) * 3.2, 0, 1)
        const pop = grown < 1 ? grown * (1.9 - 0.9 * grown) : 1
        const beat = (s.time - s.solvedAt - (i / lines + row) * 0.02) / 0.5
        const hop = dancing && beat > 0 && beat < 1 ? Math.sin(beat * Math.PI) * 0.7 : 0
        const size = Math.min(dx, (dz / lines) * 1.15) * 0.98 * pop
        s.matrix.compose(s.at.set(((i % inLine) - (inLine - 1) / 2) * dx, 0.11 + size * 0.38 + hop, z + (Math.floor(i / inLine) - (lines - 1) / 2) * (dz / lines) * 0.92), s.turn, s.size.set(size, size, size))
        const n = row * across + i
        olives.current?.setMatrixAt(n, s.matrix)
        olives.current?.setColorAt(n, s.colours[row])
      }
    }
    for (const mesh of [olives.current, beds.current]) {
      if (!mesh) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  const held = useRef(false)
  const pointed = (e: ThreeEvent<PointerEvent>) => e.point.z > BACK + DEPTH + 0.15 ? null : THREE.MathUtils.clamp(Math.round((e.point.z - BACK) / dz), 1, rows - 1)
  const point = (n: number | null) => {
    if (n === aim) return
    setAim(n)
    onAim(n)
  }
  const middle = (first: boolean) => (first ? lineZ(cut! / 2) - GAP / 2 : lineZ((cut! + rows) / 2) + GAP / 2)
  return (
    <>
      <instancedMesh ref={beds} args={[box, undefined, rows]} frustumCulled={false} receiveShadow raycast={() => null}><meshLambertMaterial /></instancedMesh>
      <instancedMesh ref={olives} args={[olive, undefined, across * rows]} frustumCulled={false} castShadow raycast={() => null}>
        <meshLambertMaterial />
      </instancedMesh>
      <group ref={post} position-z={WAITING}><mesh geometry={plank} material={smooth} castShadow raycast={() => null} /></group>
      {cut === null && (
        <mesh
          position={[0, 0.25, BACK + DEPTH / 2 + 0.45]} rotation-x={-Math.PI / 2}
          onPointerDown={(e) => {
            held.current = true
            point(pointed(e))
          }}
          onPointerMove={(e) => { if (held.current) point(pointed(e)) }}
          onPointerUp={() => {
            if (held.current && aim !== null) onCut(aim)
            held.current = false
            point(null)
          }}
          onPointerOut={() => {
            held.current = false
            point(null)
          }}
        >
          <planeGeometry args={[8, DEPTH + 1.5]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
      {cut === null && <TapHere at={[1.6, 0.5, WAITING]} to={[1.6, 0.5, BACK + DEPTH * 0.35]} sway />}
      {cut !== null && signs && signs.map((text, i) => {
        const first = (i === 0) === tensFirst
        return <Plate key={i} text={text} colour={i ? '#6f2f96' : '#17693a'} width={2.9} height={0.72} position={[0, 0.85, middle(first)]} rotation-x={-0.85} />
      })}
    </>
  )
}
