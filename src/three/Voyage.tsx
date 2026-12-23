import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { follow } from './Crossing'
import { approach, ashore, DEPART, seaway, STANDING } from './footpath'
import { hull, sail } from './Islands'
import type { Place } from './places'
import Child from './people/Child'
import { smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

/** Seconds from the old country to the new one, and for the jump to the beach. */
export const SAILING = 5.6, ASHORE = 0.75
/** The boat is as large as fits the child when it is seen from close by, and larger on the map of the world. */
const NEAR = 1.75, FAR = 2.3
const SEAT = new THREE.Vector3(0.34, 0.12, 0.06), INSIDE = 0.42, OUTSIDE = 0.74
const ramp = THREE.MathUtils.smoothstep

/** The child goes through the open gate into the light, comes out at the boat of the class and sails to the country that has just opened. */
export default function Voyage({ places }: { places: Place[] }) {
  const character = useCharacter((s) => s.character)
  const voyage = useWorld((s) => s.voyage)!
  const { from, to, step, through } = voyage
  const tall = useThree((s) => s.size.width < s.size.height * 1.05)
  const boat = useRef<THREE.Group>(null)
  const walker = useRef<THREE.Group>(null)
  const rider = useRef<THREE.Group>(null)
  const walking = useRef(false)
  const state = useMemo(() => ({ time: 0, sail: 0, size: through ? NEAR : FAR, wake: 0, jumped: false, at: new THREE.Vector3(), ahead: new THREE.Vector3(), seat: new THREE.Vector3(), spot: new THREE.Vector3() }), [through])
  const first = places.find((p) => p.country === to)!
  const path = useMemo(() => {
    if (to === from + 1) return seaway(places, from, tall)
    // The teacher has opened a country further away: round the outside of the islands.
    const middle = (country: number) => {
      const mine = places.filter((p) => p.country === country)
      return [mine.reduce((s, p) => s + p.x, 0) / mine.length, mine.reduce((s, p) => s + p.z, 0) / mine.length]
    }
    const [ax, az] = middle(from)
    const at = (x: number, z: number) => new THREE.Vector3(x, -1.02, z)
    const end = at(first.x + 0.4, first.z + first.radius + 1.1)
    return tall
      ? new THREE.CubicBezierCurve3(at(ax + 5.4, az + 2), at(ax + 7, az - 7), at(end.x + 4, end.z + 1.6), end)
      : new THREE.CubicBezierCurve3(at(ax + 1, az + 4.6), at(ax + 6, az + 6), at(end.x - 3, end.z + 5), end)
  }, [places, from, to, tall, first])
  const [way, beach] = useMemo(() => {
    const gate = places.find((p) => p.country === from && p.gate)!
    return [approach(gate), ashore(gate)]
  }, [places, from])
  /** Before the map of the world comes. */
  const leaving = step === 'gate' || step === 'light' || step === 'shore'
  useEffect(() => {
    if (step === 'sail') state.sail = 0
    // On the other side of the gate the clock starts again.
    if (step === 'shore') state.time = 0
  }, [step, state])

  useFrame(({ clock }, delta) => {
    const g = boat.current, w = walker.current
    if (!g || !w || !rider.current) return
    const d = Math.min(delta, 0.05), s = state, wave = still ? 0 : clock.elapsedTime
    s.time += d
    if (step === 'sail') s.sail += d
    const t = step !== 'sail' ? 0 : still ? 1 : Math.min(1, s.sail / SAILING)
    const eased = t * t * (3 - 2 * t)
    path.getPointAt(eased, s.at)
    path.getTangentAt(Math.min(eased, 0.995), s.ahead)
    s.size += ((leaving ? NEAR : FAR) - s.size) * (still ? 1 : 1 - Math.exp(-3 * d))
    const heading = Math.atan2(-s.ahead.z, s.ahead.x)
    const dip = ramp(s.time, DEPART.aboard, DEPART.aboard + 0.15) * Math.exp(-4 * Math.max(0, s.time - DEPART.aboard)) * 0.22
    g.position.copy(s.at)
    g.position.y += Math.sin(wave * 5) * 0.05 - (step === 'shore' ? dip : 0)
    g.rotation.set(Math.sin(wave * 3) * 0.05, heading, Math.sin(wave * 4) * 0.04)
    g.scale.setScalar(s.size)
    s.wake += delta
    if (s.wake > 0.14 && step === 'sail' && t < 1) {
      s.wake = 0
      sparkle(s.spot.copy(g.position).setY(-0.9), '#ffffff', 5, 1.4)
    }
    // Where the child sits in the boat, seen from outside.
    s.seat.copy(SEAT).multiplyScalar(s.size).applyEuler(g.rotation).add(g.position)

    const boarding = leaving && !still && (step !== 'shore' || s.time < DEPART.aboard)
    const landing = step === 'sail' && (still || s.sail > SAILING)
    w.visible = boarding || landing
    rider.current.visible = !w.visible && (!leaving || step === 'shore' || still)
    walking.current = false
    if (boarding) {
      const beyond = step === 'shore'
      const part = beyond ? (s.time - 0.3) / (DEPART.jump - 0.35) : (s.time - DEPART.walk) / (DEPART.shore - DEPART.walk)
      const gone = THREE.MathUtils.clamp(part, 0, 1)
      const leap = beyond ? THREE.MathUtils.clamp((s.time - DEPART.jump) / (DEPART.aboard - DEPART.jump), 0, 1) : 0
      walking.current = gone > 0 && gone < 1
      follow(w, beyond ? beach : way, Math.min(gone, 0.999), beyond || gone > 0 ? delta : 0)
      if (leap > 0) {
        w.position.lerp(s.seat, leap).y += Math.sin(leap * Math.PI) * 0.8
        if (!s.jumped) {
          s.jumped = true
          play('leap')
        }
      }
      w.scale.setScalar(1)
    } else if (landing) {
      const leap = still ? 1 : THREE.MathUtils.clamp((s.sail - SAILING) / (ASHORE - 0.1), 0, 1)
      s.spot.set(first.x + STANDING[0], 0, first.z + STANDING[2])
      w.position.lerpVectors(s.seat, s.spot, leap).y += Math.sin(leap * Math.PI) * 0.9
      w.rotation.y = 0
      w.scale.setScalar(THREE.MathUtils.lerp((s.size * INSIDE) / OUTSIDE, 1, leap))
    }
  })
  return (
    <>
      <group ref={boat} scale={state.size}>
        <mesh geometry={hull} material={smooth} castShadow />
        <mesh geometry={sail}><meshLambertMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>
        <group ref={rider}>{character && <Child character={character} glad={step === 'sail' && voyage} waving position={SEAT.toArray()} rotation={[0, Math.PI / 5, 0]} scale={INSIDE} />}</group>
      </group>
      <group ref={walker} visible={false}>{character && <Child character={character} walking={walking} scale={OUTSIDE} />}</group>
    </>
  )
}
