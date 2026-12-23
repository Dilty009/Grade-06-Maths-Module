import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { STANDING } from './Islands'
import type { Place } from './places'
import Child from './people/Child'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

/** Seconds from one island to the next. */
export const HOPPING = 2.6
const spot = new THREE.Vector3()

/** The child hops over the floats to the island that has just opened. */
export default function Hop({ places }: { places: Place[] }) {
  const character = useCharacter((s) => s.character)
  const hop = useWorld((s) => s.hop)!
  const child = useRef<THREE.Group>(null)
  const state = useRef({ time: 0, landed: 0 })
  const way = useMemo(() => {
    const [from, to] = [hop.from, hop.to].map((id) => places.find((p) => p.id === id)!)
    const length = Math.hypot(to.x - from.x, to.z - from.z)
    return { from, to, length, hops: Math.max(3, Math.round(length / 0.95)), turn: Math.atan2(to.x - from.x, to.z - from.z) }
  }, [places, hop.from, hop.to])
  useFrame((_, delta) => {
    if (!child.current) return
    const { from, to, length, hops, turn } = way
    state.current.time += Math.min(delta, 0.05)
    const t = still ? 1 : Math.min(1, state.current.time / HOPPING)
    // Down to the floats between the two islands, and up again.
    const gone = t * length
    const low = THREE.MathUtils.smoothstep(gone, from.radius - 0.4, from.radius + 0.5) * THREE.MathUtils.smoothstep(length - gone, to.radius - 0.4, to.radius + 0.5)
    child.current.position.set(from.x + (to.x - from.x) * t + STANDING[0], -0.95 * low + Math.abs(Math.sin(t * hops * Math.PI)) * 0.75, from.z + (to.z - from.z) * t + STANDING[2])
    child.current.rotation.y = t < 1 ? turn : 0
    const landed = Math.floor(t * hops)
    if (landed > state.current.landed && t < 1) sparkle(spot.copy(child.current.position).setY(-0.95 * low), low > 0.5 ? '#ffffff' : '#ffd447', 9, 1.6)
    state.current.landed = landed
  })
  return <group ref={child} position={[way.from.x + STANDING[0], 0, way.from.z + STANDING[2]]}>{character && <Child character={character} scale={0.74} />}</group>
}
