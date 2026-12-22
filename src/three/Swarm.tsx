import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { spring } from './motion'
import { smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { handTip } from './world'

export interface Item {
  id: number
  /** Which of the shapes it is. */
  kind: number
  at: [number, number, number]
  size?: number
  /** Where it appears. Without this it is thrown from the child's hands. */
  from?: [number, number, number]
  /** Seconds before it appears, and before it sets off for a new place. */
  wait?: number
  pause?: number
  /** Shrinks away when it reaches its place. */
  leaving?: boolean
  restless?: boolean
  /** Appears in a burst of this colour. */
  spark?: string
}

interface Motion { at: THREE.Vector3; speed: THREE.Vector3; size: number; wait: number; born: boolean; gone: boolean; goal: string }

/** Many small things that fly about on the table. Each shape is one draw, whatever the number. */
export default function Swarm({ shapes, items, most }: { shapes: THREE.BufferGeometry[]; items: Item[]; most: number }) {
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])
  const motions = useMemo(() => new Map<number, Motion>(), [])
  const tools = useMemo(() => ({ target: new THREE.Vector3(), matrix: new THREE.Matrix4(), turn: new THREE.Quaternion(), scale: new THREE.Vector3() }), [])
  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05)
    const used = shapes.map(() => 0)
    for (const item of items) {
      const goal = item.at.join()
      let m = motions.get(item.id)
      if (!m) {
        m = { at: new THREE.Vector3(), speed: new THREE.Vector3(), size: 0, wait: item.wait ?? 0, born: false, gone: false, goal }
        motions.set(item.id, m)
      } else if (m.goal !== goal) {
        m.goal = goal
        m.wait = item.pause ?? 0
      }
      if (m.gone) continue
      m.wait -= step
      const waiting = m.wait > 0 && !still
      if (!m.born) {
        if (waiting) continue
        m.born = true
        if (item.from) {
          m.at.set(...item.from)
          m.speed.set((Math.random() - 0.5) * 5, 5, (Math.random() - 0.5) * 5)
          if (item.spark) sparkle(m.at, item.spark, 40, 3)
        } else {
          m.at.copy(handTip)
          m.speed.set((Math.random() - 0.5) * 6, 8, 4)
        }
      }
      if (!waiting) {
        tools.target.set(...item.at)
        // An arc over whatever lies between.
        const far = Math.hypot(m.at.x - item.at[0], m.at.z - item.at[2])
        if (far > 0.8 && !item.leaving) tools.target.y += Math.min(far * 0.35, 1.2)
        if (item.restless && !still) tools.target.y += Math.abs(Math.sin(clock.elapsedTime * 7 + item.id)) * 0.1
        spring(m.at, m.speed, tools.target, delta, item.leaving ? 90 : 130, 15)
        if (!item.leaving && m.at.y < item.at[1] - 0.02) {
          m.at.y = item.at[1] - 0.02
          m.speed.y = Math.abs(m.speed.y) * 0.3
        }
      }
      const shrinking = item.leaving && !waiting && (still || m.at.distanceToSquared(tools.target) < 0.35)
      m.size = THREE.MathUtils.lerp(m.size, shrinking ? 0 : item.size ?? 1, still ? 1 : 1 - Math.exp(-13 * step))
      if (shrinking && m.size < 0.03) {
        m.gone = true
        continue
      }
      const mesh = meshes.current[item.kind]
      if (!mesh || used[item.kind] >= most) continue
      tools.matrix.compose(m.at, tools.turn, tools.scale.setScalar(m.size))
      mesh.setMatrixAt(used[item.kind]++, tools.matrix)
    }
    meshes.current.forEach((mesh, kind) => {
      if (!mesh) return
      mesh.count = used[kind] ?? 0
      mesh.instanceMatrix.needsUpdate = true
    })
  })
  return shapes.map((shape, kind) => (
    <instancedMesh key={kind} ref={(mesh) => { meshes.current[kind] = mesh }} args={[shape, smooth, most]} count={0} frustumCulled={false} castShadow raycast={() => null} />
  ))
}
