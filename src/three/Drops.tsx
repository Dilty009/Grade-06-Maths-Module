import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { smooth } from './sculpt'

export type Place = [number, number, number]
interface Props {
  shape: THREE.BufferGeometry
  material?: THREE.Material
  /** Where each copy lands. Keep the array the same between renders. */
  places: Place[]
  /** How many are there now. More drop in one after another. */
  count: number
  size?: number | Place
  /** Seconds in which all the new ones land. */
  within?: number
  /** How far they fall. */
  height?: number
  turn?: (i: number) => number
}
const spot = new THREE.Object3D()

/** Many copies of one thing that drop into their places. */
export default function Drops({ shape, material = smooth, places, count, size = 1, within = 1.2, height = 4, turn }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const ages = useRef<number[]>([])
  useLayoutEffect(() => {
    const list = ages.current
    const fresh = Math.max(0, count - list.length)
    for (let i = 0; i < fresh; i++) list.push(-(i / fresh) * Math.min(within, fresh * 0.14))
    list.length = count
  }, [count, within])
  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const [x, y, z] = typeof size === 'number' ? [size, size, size] : size
    for (let i = 0; i < count; i++) {
      const age = (ages.current[i] = still ? 1 : Math.min(1, (ages.current[i] ?? 0) + Math.min(delta, 0.05) * 1.8))
      const t = Math.max(age, 0)
      const up = t < 0.65 ? (1 - (t / 0.65) ** 2) * height : Math.sin(((t - 0.65) / 0.35) * Math.PI) * 0.06 * height
      spot.position.set(places[i][0], places[i][1] + up, places[i][2])
      spot.rotation.set(0, turn?.(i) ?? 0, 0)
      if (age > 0) spot.scale.set(x, y, z)
      else spot.scale.setScalar(0.0001)
      spot.updateMatrix()
      m.setMatrixAt(i, spot.matrix)
    }
    m.count = count
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[shape, material, Math.max(places.length, 1)]} frustumCulled={false} castShadow receiveShadow raycast={() => null} />
}
