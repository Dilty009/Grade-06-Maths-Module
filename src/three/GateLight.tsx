import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { DEPART } from './footpath'
import { paint } from './paint'
import type { Place } from './places'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

const glow = paint(256, 256, (g) => {
  const fade = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [at, strong] of [[0, 1], [0.18, 0.85], [0.45, 0.3], [1, 0]]) fade.addColorStop(at, `rgba(255,236,176,${strong})`)
  g.fillStyle = fade
  g.fillRect(0, 0, 256, 256)
})
/** Beams that go out to all sides, some wide and some narrow. */
const beams = paint(512, 512, (g) => {
  g.translate(256, 256)
  for (let i = 0; i < 18; i++) {
    const wide = [0.1, 0.045, 0.07][i % 3], long = [256, 190, 225][i % 3]
    const fade = g.createRadialGradient(0, 0, 0, 0, 0, long)
    for (const [at, strong] of [[0, 0.75], [0.35, 0.4], [1, 0]]) fade.addColorStop(at, `rgba(255,240,190,${strong})`)
    g.fillStyle = fade
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, long, (i / 18) * Math.PI * 2 - wide, (i / 18) * Math.PI * 2 + wide)
    g.fill()
  }
})
const pool = paint(128, 128, (g) => {
  const fade = g.createLinearGradient(0, 0, 0, 128)
  fade.addColorStop(0, 'rgba(255,244,200,.95)')
  fade.addColorStop(1, 'rgba(255,236,176,0)')
  g.fillStyle = fade
  g.fillRect(0, 0, 128, 128)
})
/** On the grass before the door, wider the further away. */
const floor = new THREE.BufferGeometry()
floor.setAttribute('position', new THREE.Float32BufferAttribute([-0.6, 0.03, 0, 0.6, 0.03, 0, -1.05, 0.03, 1.45, 1.05, 0.03, 1.45], 3))
floor.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2))
floor.setIndex([0, 2, 1, 1, 2, 3])

const spot = new THREE.Vector3()

/** The great light behind the doors of a gate, while a child who has won goes through. It comes with the opening doors and grows until the child is in it. */
export default function GateLight({ place }: { place: Place }) {
  const step = useWorld((s) => (s.voyage?.through && s.voyage.from === place.country ? s.voyage.step : null))
  return step === 'light' || step === 'shore' ? <Light beyond={step === 'shore'} /> : null
}
function Light({ beyond }: { /** Seen from the other side of the gate. */ beyond: boolean }) {
  const group = useRef<THREE.Group>(null)
  const parts = useRef<(THREE.Mesh | null)[]>([])
  const time = useRef(0)
  const wait = useRef(0)
  useFrame(({ clock, camera }, delta) => {
    const step = Math.min(delta, 0.05)
    time.current += step
    const t = time.current, [door, halo, rays, ground] = parts.current
    if (!door || !halo || !rays || !ground || !group.current) return
    const come = THREE.MathUtils.smoothstep(t, 0, 0.9), grow = THREE.MathUtils.smoothstep(t, DEPART.walk - DEPART.open, DEPART.shore - DEPART.open)
    const strong = still ? 0.6 : beyond ? 0.75 * (1 - THREE.MathUtils.smoothstep(t, 1, 2.6)) : come
    const show = (mesh: THREE.Mesh, opacity: number) => { (mesh.material as THREE.MeshBasicMaterial).opacity = opacity }
    show(door, strong)
    show(halo, strong * 0.95)
    show(rays, strong * 0.8)
    show(ground, strong * 0.9)
    halo.lookAt(camera.position)
    rays.lookAt(camera.position)
    rays.rotateZ(still ? 0 : clock.elapsedTime * 0.22)
    const size = beyond ? 0.75 : 0.7 + come * 0.3 + grow * 0.9
    halo.scale.setScalar(size * 3.6)
    rays.scale.setScalar(size * 6.4)
    wait.current -= step
    if (!still && strong > 0.4 && wait.current < 0) {
      wait.current = 0.13
      sparkle(group.current.localToWorld(spot.set((Math.random() - 0.5) * 0.9, 0.3 + Math.random(), beyond ? -0.3 : 0.3)), Math.random() < 0.5 ? '#fff3b0' : '#ffffff', 3, 1.3)
    }
  })
  const light = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0, side: THREE.DoubleSide }
  const keep = (i: number) => (mesh: THREE.Mesh | null) => { parts.current[i] = mesh }
  return (
    <group ref={group}>
      <mesh ref={keep(0)} position={[0, 0.73, -0.12]} raycast={() => null}><planeGeometry args={[1.22, 1.46]} /><meshBasicMaterial {...light} blending={THREE.NormalBlending} color="#fffbe6" /></mesh>
      <mesh ref={keep(1)} position={[0, 0.8, 0]} raycast={() => null} renderOrder={2}><planeGeometry /><meshBasicMaterial {...light} map={glow} /></mesh>
      <mesh ref={keep(2)} position={[0, 0.8, 0]} raycast={() => null} renderOrder={2}><planeGeometry /><meshBasicMaterial {...light} map={beams} /></mesh>
      <mesh ref={keep(3)} geometry={floor} rotation-y={beyond ? Math.PI : 0} raycast={() => null}><meshBasicMaterial {...light} map={pool} /></mesh>
    </group>
  )
}
