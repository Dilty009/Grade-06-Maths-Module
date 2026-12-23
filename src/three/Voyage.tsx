import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { hull, sail } from './Islands'
import type { Place } from './places'
import Child from './people/Child'
import { smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

/** Seconds from the old country to the new one. */
export const SAILING = 4.2

/** The child sails to the country that has just opened. */
export default function Voyage({ places }: { places: Place[] }) {
  const character = useCharacter((s) => s.character)
  const voyage = useWorld((s) => s.voyage)!
  const tall = useThree((s) => s.size.width < s.size.height * 1.05)
  const boat = useRef<THREE.Group>(null)
  const state = useMemo(() => ({ time: 0, wake: 0, at: new THREE.Vector3(), ahead: new THREE.Vector3() }), [])
  const path = useMemo(() => {
    const middle = (country: number) => {
      const mine = places.filter((p) => p.country === country)
      return [mine.reduce((s, p) => s + p.x, 0) / mine.length, mine.reduce((s, p) => s + p.z, 0) / mine.length]
    }
    const [ax, az] = middle(voyage.from)
    const first = places.find((p) => p.country === voyage.to)!
    const at = (x: number, z: number) => new THREE.Vector3(x, -1.02, z)
    // Round the outside of the islands, to the beach of the first one.
    const end = at(first.x + 0.4, first.z + first.radius + 1.1)
    return tall
      ? new THREE.CubicBezierCurve3(at(ax + 5.4, az + 2), at(ax + 7, az - 7), at(end.x + 4, end.z + 1.6), end)
      : new THREE.CubicBezierCurve3(at(ax + 1, az + 4.6), at(ax + 6, az + 6), at(end.x - 3, end.z + 5), end)
  }, [places, voyage.from, voyage.to, tall])
  useFrame(({ clock }, delta) => {
    const g = boat.current
    if (!g) return
    state.time += Math.min(delta, 0.05)
    const t = still ? 1 : Math.min(1, state.time / SAILING)
    const eased = t * t * (3 - 2 * t)
    path.getPoint(eased, state.at)
    path.getTangent(Math.min(eased, 0.995), state.ahead)
    g.position.copy(state.at)
    g.position.y += Math.sin(clock.elapsedTime * 5) * 0.05
    g.rotation.set(Math.sin(clock.elapsedTime * 3) * 0.05, Math.atan2(-state.ahead.z, state.ahead.x), Math.sin(clock.elapsedTime * 4) * 0.04)
    state.wake += delta
    if (state.wake > 0.14 && t < 1) {
      state.wake = 0
      sparkle(state.at.setY(-0.9), '#ffffff', 5, 1.4)
    }
  })
  return (
    <group ref={boat} scale={2.3}>
      <mesh geometry={hull} material={smooth} castShadow />
      <mesh geometry={sail}><meshLambertMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>
      {character && <Child character={character} glad={voyage} waving position={[0.34, 0.12, 0.06]} rotation={[0, Math.PI / 5, 0]} scale={0.42} />}
    </group>
  )
}
