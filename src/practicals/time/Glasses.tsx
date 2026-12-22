import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { rod, sculpt, smooth } from '../../three/sculpt'
import type { Spot } from '../angles/angle'

const lathe = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 12)
const frame = sculpt([
  { shape: rod, colour: '#26406b', at: [0, 0.07, 0], size: [0.46, 0.14, 0.46] }, { shape: rod, colour: '#26406b', at: [0, 1.53, 0], size: [0.46, 0.14, 0.46] },
  ...[0, 1, 2].map((i) => ({ shape: new THREE.CylinderGeometry(0.045, 0.045, 1.4, 5), colour: '#3f63a0', at: [Math.cos(i * 2.094 + 0.5) * 0.38, 0.8, Math.sin(i * 2.094 + 0.5) * 0.38] as [number, number, number] })),
])
const bulb = lathe([[0.001, 0.15], [0.3, 0.22], [0.33, 0.45], [0.05, 0.8], [0.33, 1.15], [0.3, 1.38], [0.001, 1.45]])
const sand = lathe([[0.001, 0.16], [0.28, 0.22], [0.31, 0.45], [0.12, 0.72], [0.001, 0.76]])
const glassy = new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.32, depthWrite: false })
const golden = new THREE.MeshLambertMaterial({ color: '#ffb52e' })
const spot = new THREE.Object3D()

export interface Area { x: number; z: number; width: number; depth: number }
/** Where each glass stands: in rows from the back, as large as fits. */
export function placesIn({ x, z, width, depth }: Area, count: number) {
  let columns = 1
  // Glasses look taller than wide, so rows are further apart than columns.
  while (Math.ceil(count / columns) * 1.25 * (width / columns) > depth && columns < count) columns++
  const rows = Math.ceil(count / columns)
  const gap = Math.min(width / columns, 1.5)
  const spots = Array.from({ length: count }, (_, i): Spot => {
    const row = Math.floor(i / columns)
    const inRow = row === rows - 1 ? count - row * columns : columns
    return [x + ((i % columns) - (inRow - 1) / 2) * gap, z + (row - (rows - 1) / 2) * gap * 1.25 + gap * 0.2]
  })
  return { spots, size: gap * 0.92 }
}

/** Hourglasses that drop in one after another. `level` is how full the last one is. */
export default function Glasses({ count, area, level = 1 }: { count: number; area: Area; level?: number }) {
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])
  const { spots, size } = useMemo(() => placesIn(area, Math.max(count, 1)), [area, count])
  const ages = useRef<number[]>([])
  const room = Math.max(8, Math.ceil(count / 64) * 64)
  useLayoutEffect(() => {
    const list = ages.current
    const fresh = Math.max(0, count - list.length)
    // However many there are, all have landed after about a second.
    for (let i = 0; i < fresh; i++) list.push(-(i / fresh) * Math.min(1.1, fresh * 0.12))
    list.length = count
  }, [count])
  useFrame((_, delta) => {
    const [a, b, c] = meshes.current
    if (!a || !b || !c) return
    const step = Math.min(delta, 0.05)
    for (let i = 0; i < count; i++) {
      const age = (ages.current[i] = still ? 1 : Math.min(1, (ages.current[i] ?? 0) + step * 1.7))
      const t = Math.max(age, 0)
      const y = t < 0.6 ? (1 - (t / 0.6) ** 2) * 5 : Math.sin(((t - 0.6) / 0.4) * Math.PI) * 0.3
      spot.position.set(spots[i][0], y, spots[i][1])
      spot.scale.setScalar(age > 0 ? size : 0.0001)
      spot.updateMatrix()
      a.setMatrixAt(i, spot.matrix)
      b.setMatrixAt(i, spot.matrix)
      if (i === count - 1 && level < 1) {
        spot.scale.y *= Math.max(level, 0.04)
        spot.position.y += 0.16 * size * (1 - level)
        spot.updateMatrix()
      }
      c.setMatrixAt(i, spot.matrix)
    }
    for (const mesh of [a, b, c]) {
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group key={room}>
      {([[frame, smooth], [bulb, glassy], [sand, golden]] as const).map(([shape, material], i) => (
        <instancedMesh key={i} ref={(m) => { meshes.current[i] = m }} args={[shape, material, room]} frustumCulled={false} castShadow={!i} raycast={() => null} />
      ))}
    </group>
  )
}
