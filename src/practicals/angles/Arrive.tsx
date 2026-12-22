import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'

/** Pops up from the table with a little overshoot. */
export default function Arrive({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const age = useRef(0)
  useFrame((_, delta) => {
    age.current = Math.min(1, age.current + Math.min(delta, 0.05) * 1.8)
    const t = age.current - 1
    group.current?.scale.setScalar(still ? 1 : Math.max(0.001, 1 + 2.7 * t ** 3 + 1.7 * t ** 2))
  })
  return <group ref={group} scale={0.001}>{children}</group>
}
