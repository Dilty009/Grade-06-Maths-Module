import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../../character'
import { BOY, GIRL } from '../../wardrobe'
import { still } from '../../lib/motion'
import Figure, { type Pose } from '../../three/people/Figure'
import NameTag from '../../three/NameTag'
import Plate from '../../three/Plate'
import { box, cone, orb, pebble, sculpt, smooth, type Part } from '../../three/sculpt'
import { useWorld } from '../../three/world'
import { PLACES } from './numbers'

const roof = new THREE.ConeGeometry(1, 1, 4)
const xOf = (metres: number) => (metres / 20 - 0.5) * 5.6
const house = (x: number, wall: string, tiles: string): Part[] => [
  { shape: box, colour: wall, at: [x, 0.65, -1.15], size: [1.5, 1.2, 1.1] }, { shape: roof, colour: tiles, at: [x, 1.6, -1.15], turn: [0, Math.PI / 4, 0], size: [1.4, 0.8, 1.15] },
  { shape: box, colour: '#6b4226', at: [x, 0.45, -0.58], size: [0.4, 0.8, 0.05] },
  ...[-0.5, 0.5].map((d): Part => ({ shape: box, colour: '#bfe6ff', at: [x + d, 0.8, -0.58], size: [0.3, 0.32, 0.05] })),
]
const street = sculpt([
  { shape: box, colour: '#8ed081', at: [0, 0.03, 0.9], size: [7.6, 0.06, 7.4] }, { shape: box, colour: '#d9c39a', at: [0, 0.07, 0.75], size: [7.6, 0.06, 1.7] },
  ...house(xOf(0), '#ffe3a8', '#e2503a'), ...house(xOf(10), '#cfeee0', '#2f9e74'), ...house(xOf(20), '#d8e4ff', '#3f63c0'),
  ...Array.from({ length: 21 }, (_, m): Part => ({ shape: box, colour: m % 10 ? '#fffaf0' : '#e2332b', at: [xOf(m), 0.12, 1.72], size: [m % 10 ? 0.05 : 0.1, 0.06, m % 5 ? 0.25 : 0.42] })),
  ...[-2, 1.2, 2].map((x): Part => ({ shape: cone, colour: '#3e9e4c', at: [x * 0.7, 0.6, -2.1], size: [0.4, 1.1, 0.4] })), { shape: pebble, colour: '#a7a6a0', at: [3.4, 0.15, 3.4], size: 0.25 },
])
const cloud = sculpt([[-0.8, 0, 0.5], [0, 0.2, 0.72], [0.8, 0, 0.55], [0.3, -0.1, 0.6]].map(([x, y, r]): Part => ({ shape: orb, colour: '#8795a8', at: [x, y, 0], size: [r, r * 0.7, r] })))
const DROPS = 260
const streak = new THREE.BoxGeometry(0.018, 0.32, 0.018)
const water = new THREE.MeshBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.8 })
const spot = new THREE.Object3D()

/** A friend walks along the school road until it rains, and runs to a building. */
export default function RainScene({ walked, goal, closed }: { walked: number; goal: number | null; closed: boolean }) {
  const mover = useRef<THREE.Group>(null)
  const rain = useRef<THREE.InstancedMesh>(null)
  const sky = useRef<THREE.Group>(null)
  const state = useRef({ at: still ? walked : 0, z: 0.75, wet: 0, time: 0, moving: 0 })
  const friend = useCharacter((s) => s.character?.body) === 'girl' ? BOY : GIRL
  const seeds = useMemo(() => Array.from({ length: DROPS }, (_, i) => ({ x: ((i * 0.618) % 1) * 8 - 4, z: ((i * 0.377) % 1) * 7 - 2.6, y: (i * 0.731) % 1 })), [])
  useEffect(() => () => useWorld.setState({ dusk: null }), [])
  useFrame((_, delta) => {
    const s = state.current
    const step = Math.min(delta, 0.05)
    s.time += step
    const target = goal ?? walked
    const pace = (goal === null ? 7 : 11) * step
    const gap = target - s.at
    s.at += still ? gap : THREE.MathUtils.clamp(gap, -pace, pace)
    // Once at the door, step inside.
    const inside = goal !== null && Math.abs(target - s.at) < 0.4
    s.z += ((inside ? -0.35 : 0.75) - s.z) * (1 - Math.exp(-6 * step))
    s.moving = Math.abs(gap) > 0.05 ? Math.sign(gap) * (goal === null ? 1 : 2) : 0
    const arrived = goal !== null || Math.abs(walked - s.at) < 0.1
    s.wet += ((arrived && !closed ? 1 : 0) - s.wet) * (1 - Math.exp(-3 * step))
    useWorld.setState({ dusk: closed ? null : s.wet * 0.45 })
    if (mover.current) {
      mover.current.position.set(xOf(s.at), 0.1, s.z)
      const turn = s.moving ? Math.sign(s.moving) * 1.3 : 0
      mover.current.rotation.y += (turn - mover.current.rotation.y) * (1 - Math.exp(-10 * step))
    }
    if (sky.current) sky.current.position.y = 3.3 + (1 - s.wet) * 4
    seeds.forEach(({ x, y, z }, i) => {
      spot.position.set(x, 3.6 * (1 - ((y + s.time * 1.7) % 1)), z)
      spot.scale.setScalar(s.wet > 0.15 ? 1 : 0.0001)
      spot.updateMatrix()
      rain.current?.setMatrixAt(i, spot.matrix)
    })
    if (rain.current) rain.current.instanceMatrix.needsUpdate = true
  })
  const act = (pose: Pose, time: number) => {
    const { moving, wet } = state.current
    if (!moving) {
      if (goal !== null) {
        pose.laugh = true
        pose.forward = [2.4, 2.4]
      } else if (wet > 0.2) pose.forward = [2.2, 2.2]
      return
    }
    const swing = Math.sin(time * (Math.abs(moving) > 1 ? 17 : 10))
    pose.leg = [swing * 0.8, -swing * 0.8]
    pose.forward = [-swing * 0.8, swing * 0.8]
    pose.height = Math.abs(swing) * 0.05
    pose.pace = 30
  }
  if (closed) return null
  return (
    <>
      <mesh geometry={street} material={smooth} castShadow receiveShadow raycast={() => null} />
      <group ref={sky}>{[-2.4, 0, 2.4].map((x, i) => <mesh key={x} geometry={cloud} material={smooth} position={[x, i % 2 ? 0.2 : 0, -2.6]} raycast={() => null} />)}</group>
      <instancedMesh ref={rain} args={[streak, water, DROPS]} frustumCulled={false} raycast={() => null} />
      <group ref={mover} position={[xOf(0), 0.1, 0.75]}><Figure who={friend} act={act} scale={0.7} /></group>
      {PLACES.map((name, i) => <NameTag key={name} front lines={name.split(' ')} width={2.1} height={name.includes(' ') ? 1.2 : 0.75} position={[xOf(i * 10), 2.1, -1.1]} rotation-x={-0.7} />)}
      {[0, 10, 20].map((m) => <Plate key={m} text={`${m} m`} colour="#c2304f" width={1.15} height={0.6} position={[Math.max(-3.1, Math.min(3.1, xOf(m))), 0.3, 2.6]} rotation-x={-0.8} />)}
      <Plate text={`${walked} m`} colour="#ffc93c" ink="#12343b" width={1.15} height={0.6} position={[xOf(walked), 0.3, 3.5]} rotation-x={-0.8} />
    </>
  )
}
