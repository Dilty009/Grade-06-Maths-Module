import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { onMoment } from '../../fx/bus'
import { still } from '../../lib/motion'
import { sculpt, smooth } from '../sculpt'
import { ceremony } from './ceremony'
import { friendOf } from './clothes'

/** A small animal that goes everywhere with the child. It hops now and then, and a lot when something goes well. */
export default function Friend({ kind, glad, playing }: { kind: string; glad?: unknown; playing?: boolean }) {
  const shape = useMemo(() => sculpt(friendOf(kind)), [kind])
  useEffect(() => () => shape.dispose(), [shape])
  const animal = useRef<THREE.Group>(null)
  const joy = useRef(0)
  useEffect(() => { if (glad) joy.current = 1.6 }, [glad])
  useEffect(() => (playing ? onMoment((m) => { if (m.kind === 'cheer') joy.current = 1.8 }) : undefined), [playing])
  useFrame(({ clock }, delta) => {
    const g = animal.current
    if (!g) return
    joy.current = Math.max(0, joy.current - Math.min(delta, 0.05))
    const t = still ? 0 : clock.elapsedTime
    const hop = joy.current > 0 ? Math.abs(Math.sin(t * 8)) : Math.max(0, Math.sin(t * 2.6)) ** 2 * (t % 5 < 2.4 ? 0.7 : 0)
    g.visible = !(playing && ceremony.running)
    g.position.y = (playing ? 1.02 : 0) + hop * 0.3
    g.scale.set(1.05 - hop * 0.08, 0.95 + hop * 0.12, 1.05 - hop * 0.08)
    g.rotation.y = 0.25 + Math.sin(t * 0.9) * 0.3
  })
  return <group position={playing ? [-0.95, 0, 0.1] : [-0.72, 0, 0.3]}><group ref={animal}><mesh geometry={shape} material={smooth} castShadow scale={0.95} /></group></group>
}
