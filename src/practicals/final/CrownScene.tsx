import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { championParts, jewelAt, JEWELS } from '../../three/people/clothes'
import { metal } from '../../three/people/Ceremony'
import { ball, orb, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import type { Opening } from '../angles/angle'
import { Exhibit, type Lamp } from './GateScene'
import { GRAND_ASKED } from './pool'

const BIG = 2.4, BACK = -1.55, LOW = 0.45 - 0.34 * BIG
const crown = sculpt(championParts(false))
const sockets = sculpt(Array.from({ length: GRAND_ASKED }, (_, i): Part => ({ shape: ball, colour: '#7a4a06', at: jewelAt(i, 0.408), size: 0.062 })))
const cushion = sculpt([
  { shape: rod, colour: '#e9e2d2', at: [0, 0.05, 0], size: [1.75, 0.1, 1.5] }, { shape: orb, colour: '#8a1f4a', at: [0, 0.25, 0], size: [1.62, 0.26, 1.36] },
  ...[-1, 1].flatMap((x) => [-1, 1].map((z): Part => ({ shape: ball, colour: '#ffc93c', at: [x * 1.24, 0.25, z * 1.0], size: 0.13 }))),
])
const cut = new THREE.IcosahedronGeometry(1, 1)
const jewels = JEWELS.map((colour) => new THREE.MeshPhongMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.45, shininess: 90, specular: '#ffffff', flatShading: true }))
const spot = new THREE.Vector3()

/** The crown of the World of Maths on its cushion. It turns so that the place of the next jewel is in front. */
export default function CrownScene({ lamps, board, angle, open }: { lamps: Lamp[]; board?: string; angle?: Opening; open: boolean; closed: boolean }) {
  const whole = useRef<THREE.Group>(null)
  const stones = useRef<(THREE.Mesh | null)[]>([])
  const state = useRef({ turn: 0, rise: 0, wait: 0 })
  const count = lamps.length
  useEffect(() => {
    if (lamps.at(-1) === 'lit') sparkle(spot.set(0, 0.75, BACK + 1.3), JEWELS[Math.floor((lamps.length - 1) / 4)], 24, 2.2)
  }, [lamps])
  useFrame(({ clock }, delta) => {
    const g = whole.current
    if (!g) return
    const step = Math.min(delta, 0.05), s = state.current
    const ease = (speed: number) => (still ? 1 : 1 - Math.exp(-speed * step))
    s.rise += ((open ? 1 : 0) - s.rise) * ease(1.6)
    const next = Math.min(count, GRAND_ASKED - 1)
    if (open) s.turn += step * 4.5 * s.rise
    else s.turn += (-(next / GRAND_ASKED) * Math.PI * 2 - s.turn) * ease(2.2)
    g.position.y = LOW + s.rise * 1.15 + (still ? 0 : Math.sin(clock.elapsedTime * 1.4) * 0.02)
    g.rotation.y = s.turn
    if (open && !still) {
      s.wait -= step
      if (s.wait < 0) {
        s.wait = 0.3
        sparkle(spot.set((Math.random() - 0.5) * 2.4, 1.4 + Math.random() * 1.6, BACK + 0.9), ['#ffd447', '#ffffff', ...JEWELS][Math.floor(Math.random() * 5)], 16, 2.4)
      }
    }
    stones.current.forEach((stone, i) => {
      if (!stone) return
      const size = lamps[i] === 'lit' ? 0.066 : 0
      stone.scale.setScalar(Math.max(0.0001, stone.scale.x + (size - stone.scale.x) * ease(7)))
      stone.visible = stone.scale.x > 0.002
    })
  })
  return (
    <>
      <group position={[0, 0, BACK]}>
        <mesh geometry={cushion} material={smooth} castShadow receiveShadow />
        <group ref={whole} scale={BIG}>
          <group position-z={0.05}>
            <mesh geometry={crown} material={metal} castShadow /><mesh geometry={sockets} material={smooth} />
            {Array.from({ length: GRAND_ASKED }, (_, i) => <mesh key={i} ref={(m) => { stones.current[i] = m }} geometry={cut} material={jewels[Math.floor(i / 4)]} position={jewelAt(i, 0.42)} scale={0.0001} />)}
          </group>
        </group>
      </group>
      <Exhibit board={board} angle={angle} />
    </>
  )
}
