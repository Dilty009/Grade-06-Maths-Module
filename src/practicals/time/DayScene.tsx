import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import TapHere from '../../three/TapHere'
import Plate from '../../three/Plate'
import { ball, box, cone, pebble, sculpt, smooth, type Part } from '../../three/sculpt'
import { useWorld } from '../../three/world'
import Board from '../angles/Board'

const REACH = 3.3
const DAY = 86400
const field = sculpt([
  { shape: new THREE.CylinderGeometry(3.7, 3.7, 0.12, 60), colour: '#8ed081', at: [0, 0.06, 1], size: [1, 1, 0.96] },
  { shape: ball, colour: '#6cbf6a', at: [-1.9, 0.05, -0.4], size: [1.5, 0.7, 0.9] }, { shape: ball, colour: '#7ccb74', at: [1.6, 0.05, -0.7], size: [1.9, 0.9, 0.9] },
  { shape: box, colour: '#fff3dc', at: [-0.2, 0.55, 1.1], size: [1.5, 0.9, 1.1] }, { shape: new THREE.ConeGeometry(1, 1, 4), colour: '#c2502f', at: [-0.2, 1.35, 1.1], turn: [0, Math.PI / 4, 0], size: [1.35, 0.75, 1.1] },
  { shape: box, colour: '#7a4a25', at: [-0.2, 0.42, 1.67], size: [0.34, 0.62, 0.04] },
  ...[1.9, 2.5, -2.4].flatMap((x, i): Part[] => [{ shape: box, colour: '#7a4a25', at: [x, 0.4, 1.7 + i * 0.35], size: [0.14, 0.7, 0.14] }, { shape: pebble, colour: '#3e9e4c', at: [x, 1, 1.7 + i * 0.35], size: 0.5 }]),
  ...Array.from({ length: 9 }, (_, i): Part => ({ shape: ball, colour: i % 2 ? '#ff8ad8' : '#ffd447', at: [-2.6 + i * 0.64, 0.16, 3.3 + (i % 3) * 0.3], size: 0.09 })),
])
const window_ = new THREE.MeshLambertMaterial({ color: '#bfe6ff', emissive: '#ffb52e', emissiveIntensity: 0 })
const star = new THREE.MeshBasicMaterial({ color: '#fff6c9', transparent: true, opacity: 0 })
const STARS = Array.from({ length: 16 }, (_, i): [number, number, number] => [((i * 47) % 78) / 10 - 3.9, 2 + ((i * 29) % 20) / 10, -1.6 - ((i * 13) % 10) / 10])
const sunShape = sculpt([
  { shape: ball, colour: '#ffc52e', size: 0.46 }, ...Array.from({ length: 10 }, (_, i): Part => ({ shape: cone, colour: '#ff9f1f', at: [Math.cos(i * 0.628) * 0.63, Math.sin(i * 0.628) * 0.63, 0], turn: [0, 0, i * 0.628 - Math.PI / 2], size: [0.1, 0.26, 0.1] })),
])
const glow = new THREE.MeshBasicMaterial({ vertexColors: true })
const moonShape = new THREE.SphereGeometry(0.4, 24, 16)

/** Bright from a little after sunrise to a little before sunset. */
const darkness = (time: number) => 1 - THREE.MathUtils.smoothstep(Math.sin((time / DAY - 0.25) * Math.PI * 2), -0.12, 0.35)
/** Light falls through the window in the evening. */
const pane = new THREE.BoxGeometry(0.34, 0.3, 0.04)

/** The sun and the moon go round a little house, and the whole island grows light or dark with them. */
export default function DayScene({ time, screen, closed, onTurn }: { time: number; screen: string; closed: boolean; onTurn?: (time: number) => void }) {
  const sun = useRef<THREE.Mesh>(null)
  const moon = useRef<THREE.Mesh>(null)
  const now = useRef(time)
  const stars = useMemo(() => STARS, [])
  useFrame((_, delta) => {
    now.current += (time - now.current) * (still ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.05)))
    const turn = (now.current / DAY - 0.25) * Math.PI * 2
    sun.current?.position.set(-Math.cos(turn) * REACH, 0.35 + Math.sin(turn) * 1.75, -1.1)
    moon.current?.position.set(Math.cos(turn) * REACH, 0.35 - Math.sin(turn) * 1.75, -1.1)
    if (sun.current) sun.current.visible = Math.sin(turn) > -0.25
    if (moon.current) moon.current.visible = Math.sin(turn) < 0.25
    const dark = darkness(now.current)
    window_.emissiveIntensity = dark
    star.opacity = dark
    if (useWorld.getState().dusk !== dark) useWorld.setState({ dusk: dark })
  })
  if (closed) return null
  return (
    <>
      <mesh geometry={field} material={smooth} castShadow receiveShadow raycast={() => null} />
      {[-0.65, 0.25].map((x) => <mesh key={x} geometry={pane} material={window_} position={[x, 0.68, 1.67]} raycast={() => null} />)}
      <mesh ref={sun} geometry={sunShape} material={glow} raycast={() => null} />
      <mesh ref={moon} geometry={moonShape} raycast={() => null}><meshBasicMaterial color="#f3f0dc" /></mesh>
      {stars.map((s, i) => <mesh key={i} geometry={pebble} material={star} position={s} scale={0.04 + (i % 3) * 0.015} raycast={() => null} />)}
      <Plate text={screen} colour="#c9e6c4" ink="#17331f" width={2.6} height={0.85} position={[0, 0.5, 4.2]} rotation-x={-0.8} />
      {onTurn && <TapHere at={[THREE.MathUtils.clamp((time / DAY) * 7.2 - 3.6, -3.2, 3.2), 0.3, 2.6]} to={[time < DAY / 2 ? 3 : -3, 0.3, 2.6]} sway />}
      <Board onTouch={onTurn && ((phase, [x]) => { if (phase !== 'up') onTurn(THREE.MathUtils.clamp((x + 3.6) / 7.2, 0, 1) * DAY) })} />
    </>
  )
}
