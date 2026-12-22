import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import Plate from '../three/Plate'
import { ball, rod, sculpt, smooth } from '../three/sculpt'

export interface Bulbs {
  kind: 'bulbs'
  columns: number
  count: number
  /** Which bulbs are on. */
  lit: boolean[]
  /** Colour of each row, or one for all. */
  colours: string[]
  /** Written in front of each bulb, or above each column where there are only that many. */
  labels: (string | undefined)[]
}
const base = sculpt([{ shape: rod, colour: '#4a5561', at: [0, 0.12, 0], size: [0.2, 0.24, 0.2] }])
const shine = new THREE.MeshBasicMaterial()
const spot = new THREE.Object3D()
const [paint, dark] = [new THREE.Color(), new THREE.Color('#8b98a3')]

/** Rows of light bulbs with numbers. */
export default function BulbScene({ show: { columns, count, lit, colours, labels }, closed }: { show: Bulbs; closed: boolean }) {
  const [feet, globes] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const glow = useRef<number[]>([])
  const rows = Math.ceil(count / columns)
  const gap = Math.min(7.2 / columns, 5.6 / rows, 1.5)
  const deep = Math.min(5.6 / rows, Math.max(gap * 1.35, Math.min(0.9, 3.8 / rows)))
  const each = labels.length > columns || rows === 1
  const places = useMemo(() => Array.from({ length: count }, (_, i): [number, number] => {
    const row = Math.floor(i / columns)
    const inRow = row === rows - 1 && each ? count - row * columns : columns
    return [((i % columns) - (inRow - 1) / 2) * gap, 0.6 + (row - (rows - 1) / 2) * deep]
  }), [count, columns, rows, gap, deep, each])
  useFrame(({ clock }, delta) => {
    if (!feet.current || !globes.current) return
    places.forEach(([x, z], i) => {
      const old = glow.current[i] ?? 0
      const on = (glow.current[i] = old + ((lit[i] ? 1 : 0) - old) * (still ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.05))))
      const size = gap * (0.26 + on * (columns > 12 ? 0.2 : 0.07) * (1 + Math.sin(clock.elapsedTime * 5 + i) * 0.35))
      spot.position.set(x, 0, z - (each ? deep * 0.12 : 0))
      spot.scale.setScalar(gap)
      spot.updateMatrix()
      feet.current!.setMatrixAt(i, spot.matrix)
      spot.position.y = gap * 0.42
      spot.scale.setScalar(size)
      spot.updateMatrix()
      globes.current!.setMatrixAt(i, spot.matrix)
      paint.set(colours[Math.floor(i / columns) % colours.length])
      globes.current!.setColorAt(i, paint.lerp(dark, 1 - on))
    })
    feet.current.instanceMatrix.needsUpdate = true
    globes.current.instanceMatrix.needsUpdate = true
    if (globes.current.instanceColor) globes.current.instanceColor.needsUpdate = true
  })
  if (closed) return null
  return (
    <>
      <instancedMesh ref={feet} args={[base, smooth, count]} frustumCulled={false} raycast={() => null} />
      <instancedMesh ref={globes} args={[ball, shine, count]} frustumCulled={false} castShadow raycast={() => null} />
      {labels.map((text, i) => {
        if (text === undefined) return null
        const [x, z] = places[i]
        return <Plate key={i} text={text} colour="#fffaf0" ink="#12343b" width={gap * (each ? 0.86 : text.length > 1 ? 1 : 0.8)} height={Math.min(gap * (each ? 0.4 : 0.8), 0.5)} position={[x, 0.12, z + (each ? deep * 0.33 : -deep * 0.72)]} rotation-x={-0.9} />
      })}
    </>
  )
}
