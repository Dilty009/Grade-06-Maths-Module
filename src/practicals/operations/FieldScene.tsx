import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { ball, box, rod, sculpt, smooth } from '../../three/sculpt'
import { tensOf, type Field } from './field'

const WIDTH = 7.1
const DEPTH = 6.5
const BACK = -2.4
const GAP = 0.36

const leaf = new THREE.IcosahedronGeometry(1, 0)
/** A cabbage in greys, coloured by the part of the field it stands in. */
const cabbage = sculpt([
  { shape: leaf, colour: '#d5d5d5', at: [0, 0.16, 0], size: [0.46, 0.26, 0.46] },
  { shape: leaf, colour: '#ffffff', at: [0, 0.34, 0], turn: [0.4, 0.6, 0], size: 0.27 },
])
const fence = sculpt([
  { shape: box, colour: '#fff3dc', at: [0, 0.34, 0], size: [7.5, 0.09, 0.07] }, { shape: box, colour: '#fff3dc', at: [0, 0.54, 0], size: [7.5, 0.09, 0.07] },
  ...Array.from({ length: 9 }, (_, i) => ({ shape: rod, colour: '#c98b4a', at: [-3.6 + i * 0.9, 0.36, 0] as [number, number, number], size: [0.06, 0.72, 0.06] as [number, number, number] })),
  ...[-3.75, 3.75].map((x) => ({ shape: ball, colour: '#ffc93c', at: [x, 0.5, 0] as [number, number, number], size: 0.14 })),
])
const YOUNG = new THREE.Color('#7ccf5b')
const TENS = new THREE.Color('#3fae55')
const REST = new THREE.Color('#a85fd0')
const SOIL = [new THREE.Color('#8a5a33'), new THREE.Color('#9b6a40')]

interface Props {
  field: Field
  /** Rows before the fence, once it stands. */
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
  const plants = useRef<THREE.InstancedMesh>(null)
  const beds = useRef<THREE.InstancedMesh>(null)
  const post = useRef<THREE.Group>(null)
  const [aim, setAim] = useState<number | null>(null)
  const dx = WIDTH / across
  const dz = DEPTH / rows
  const tensFirst = cut === tensOf(rows)
  const state = useMemo(() => ({
    time: 0, solvedAt: -9, solved: 0, gap: 0, matrix: new THREE.Matrix4(), turn: new THREE.Quaternion(), at: new THREE.Vector3(), size: new THREE.Vector3(),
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
    }
    s.gap += ((cut === null ? 0 : GAP) - s.gap) * (still ? 1 : 1 - Math.exp(-7 * step))
    for (let row = 0; row < rows; row++) {
      const z = lineZ(row + 0.5) + (cut === null ? 0 : row < cut ? -s.gap / 2 : s.gap / 2)
      s.colours[row].lerp(cut === null ? YOUNG : isTens(row) ? TENS : REST, 0.1)
      s.matrix.compose(s.at.set(0, 0.05, z), s.turn, s.size.set(WIDTH + 0.12, 0.12, dz * 0.96))
      beds.current?.setMatrixAt(row, s.matrix)
      beds.current?.setColorAt(row, SOIL[row % 2])
      const dancing = !still && (solved === 3 || (solved === 1 && isTens(row)) || (solved === 2 && !isTens(row)))
      for (let i = 0; i < across; i++) {
        // The plants grow in a wave when the field opens, and jump in a wave when their sum is right.
        const grown = still ? 1 : THREE.MathUtils.clamp((s.time - 0.4 - (row + i) * 0.028) * 3.2, 0, 1)
        const pop = grown < 1 ? grown * (1.9 - 0.9 * grown) : 1
        const beat = (s.time - s.solvedAt - (i + row) * 0.02) / 0.5
        const hop = dancing && beat > 0 && beat < 1 ? Math.sin(beat * Math.PI) * 0.7 : 0
        const size = Math.min(dx, dz * 1.15) * pop
        s.matrix.compose(s.at.set((i - (across - 1) / 2) * dx, 0.1 + hop, z), s.turn, s.size.set(size, size, size))
        const n = row * across + i
        plants.current?.setMatrixAt(n, s.matrix)
        plants.current?.setColorAt(n, s.colours[row])
      }
    }
    for (const mesh of [plants.current, beds.current]) {
      if (!mesh) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    if (post.current) {
      const n = cut ?? aim
      post.current.visible = n !== null
      if (n !== null) post.current.position.set(0, cut === null ? 0.12 : 0, lineZ(n))
    }
  })

  const pointed = (e: ThreeEvent<PointerEvent>) => THREE.MathUtils.clamp(Math.round((e.point.z - BACK) / dz), 1, rows - 1)
  const point = (n: number | null) => {
    if (n === aim) return
    setAim(n)
    onAim(n)
  }
  const middle = (first: boolean) => (first ? lineZ(cut! / 2) - GAP / 2 : lineZ((cut! + rows) / 2) + GAP / 2)
  return (
    <>
      <instancedMesh ref={beds} args={[box, undefined, rows]} frustumCulled={false} receiveShadow raycast={() => null}><meshLambertMaterial /></instancedMesh>
      <instancedMesh ref={plants} args={[cabbage, undefined, across * rows]} frustumCulled={false} castShadow raycast={() => null}>
        <meshLambertMaterial vertexColors flatShading />
      </instancedMesh>
      <group ref={post} visible={false}><mesh geometry={fence} material={smooth} castShadow raycast={() => null} /></group>
      {cut === null && (
        <mesh
          position={[0, 0.25, BACK + DEPTH / 2]} rotation-x={-Math.PI / 2}
          onPointerDown={(e) => point(pointed(e))}
          onPointerMove={(e) => { if (aim !== null) point(pointed(e)) }}
          onPointerUp={() => {
            if (aim !== null) onCut(aim)
            point(null)
          }}
          onPointerOut={() => point(null)}
        >
          <planeGeometry args={[8, DEPTH + 0.6]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
      {cut !== null && signs && signs.map((text, i) => {
        const first = (i === 0) === tensFirst
        return <Plate key={i} text={text} colour={i ? '#6f2f96' : '#17693a'} width={2.9} height={0.72} position={[0, 0.85, middle(first)]} rotation-x={-0.85} />
      })}
    </>
  )
}
