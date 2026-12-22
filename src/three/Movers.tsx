import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import type { Place } from './Drops'
import { smooth } from './sculpt'

const spot = new THREE.Object3D()
const paint = new THREE.Color()

/** Things that arrive one after another and then hop to new places whenever `places` changes. */
export default function Movers({ shape, places, size, tint }: { shape: THREE.BufferGeometry; places: Place[]; size: number; tint?: (i: number) => string | undefined }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const things = useRef<{ from: Place; age: number; at: Place }[]>([])
  const big = useRef(size)
  const count = places.length
  useLayoutEffect(() => {
    const list = things.current
    const spread = Math.min(0.9, count * 0.03)
    places.forEach((p, i) => {
      const old = list[i]
      const from: Place = old ? [...old.at] : [p[0] * 0.6, 4.5, -2.6]
      const same = old && Math.hypot(from[0] - p[0], from[2] - p[2]) < 0.01
      list[i] = { from, at: from, age: same ? 1 : -(i / count) * spread }
    })
    list.length = count
    places.forEach((_, i) => mesh.current?.setColorAt(i, paint.set(tint?.(i) ?? '#ffffff')))
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [places, tint, count])
  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const step = Math.min(delta, 0.05)
    big.current += (size - big.current) * (still ? 1 : 1 - Math.exp(-8 * step))
    things.current.forEach((t, i) => {
      t.age = still ? 1 : Math.min(1, t.age + step * 1.9)
      const k = THREE.MathUtils.smoothstep(t.age, 0, 1)
      const [x, y, z] = places[i]
      t.at = [t.from[0] + (x - t.from[0]) * k, t.from[1] + (y - t.from[1]) * k + Math.sin(k * Math.PI) * 0.7, t.from[2] + (z - t.from[2]) * k]
      spot.position.set(...t.at)
      spot.scale.setScalar(big.current)
      spot.updateMatrix()
      m.setMatrixAt(i, spot.matrix)
    })
    m.count = count
    m.instanceMatrix.needsUpdate = true
  })
  const room = Math.ceil(count / 64) * 64
  return <instancedMesh key={room} ref={mesh} args={[shape, smooth, room]} frustumCulled={false} castShadow receiveShadow raycast={() => null} />
}
