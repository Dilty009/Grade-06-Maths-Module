import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { COUNTRIES } from '../countries'
import { still } from '../lib/motion'
import { cloud } from './Air'
import { stick, type Place } from './Islands'
import { ball, box, rod, sculpt, smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { labels, useWorld } from './world'

const GOLD = '#ffc12e'
const body = sculpt([
  { shape: box, colour: GOLD, size: [1.5, 1.15, 0.5] }, { shape: box, colour: '#e99a12', at: [0, -0.48, 0], size: [1.56, 0.2, 0.56] }, { shape: box, colour: '#ffdb73', at: [0, 0.47, 0], size: [1.56, 0.2, 0.56] },
  { shape: rod, colour: '#5b3a12', at: [0, 0.1, 0.27], turn: [Math.PI / 2, 0, 0], size: [0.19, 0.06, 0.19] }, { shape: box, colour: '#5b3a12', at: [0, -0.14, 0.27], size: [0.13, 0.36, 0.06] },
  ...[-0.64, 0.64].flatMap((x) => [-0.4, 0.4].map((y) => ({ shape: ball, colour: '#fff1c4', at: [x, y, 0.26] as [number, number, number], size: 0.06 }))),
])
const shackle = sculpt([
  { shape: new THREE.TorusGeometry(0.48, 0.12, 10, 26, Math.PI), colour: '#c9d3da', at: [0, 0.35, 0] },
  ...[-0.48, 0.48].map((x) => ({ shape: rod, colour: '#c9d3da', at: [x, 0.15, 0] as [number, number, number], size: [0.12, 0.45, 0.12] as [number, number, number] })),
])

/** What hangs over a country: clouds and a padlock while it is locked. It also carries the name button on the map of the world. */
export default function CountryMark({ index, places }: { index: number; places: Place[] }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const lock = useRef<THREE.Group>(null)
  const bow = useRef<THREE.Mesh>(null)
  const mist = useRef<THREE.Group>(null)
  const spot = useMemo(() => new THREE.Vector3(), [])
  // How far the lock is broken, from 0 to 1. A country that is open from the start never had one.
  const broken = useRef(useWorld.getState().open[index] ? 1 : 0)
  const { x, z, front, puffs } = useMemo(() => {
    const mine = places.filter((p) => p.country === index)
    const mean = (axis: 'x' | 'z') => mine.reduce((sum, p) => sum + p[axis], 0) / mine.length
    return {
      x: mean('x'), z: mean('z'), front: Math.max(...mine.map((p) => p.z + p.radius)),
      puffs: mine.flatMap((p, i) => [[p.x - 1.2, 0.5 + (i % 2) * 0.3, p.z + 1.1, 0.85], [p.x + 1.3, 0.9, p.z - 0.3, 0.7]]),
    }
  }, [places, index])
  useFrame(({ clock }, delta) => {
    const { open, voyage, shot } = useWorld.getState()
    const step = Math.min(delta, 0.05)
    const before = broken.current
    broken.current = open[index] ? (still ? 1 : Math.min(1, before + step / 1.5)) : 0
    const b = broken.current
    if (before === 0 && b > 0) for (const [colour, speed] of [['#ffd447', 5], ['#ffffff', 3.4], ['#ff8a5c', 6.4]] as const) sparkle(spot.set(x, 3, z), colour, 26, speed)
    const t = still ? 0 : clock.elapsedTime
    if (lock.current) {
      const g = lock.current
      g.visible = b < 1 && (shot === 'world' || shot === 'map')
      const shake = voyage?.to === index && voyage.step === 'lock' && !still ? Math.sin(t * 46) * 0.2 : 0
      // It jumps up, turns over and falls into the sea.
      g.position.set(x, 3 + Math.sin(t * 1.4 + index) * 0.18 + b * 3.4 - b * b * 9, z)
      g.rotation.set(-0.5 + b * 5, Math.sin(t * 0.7 + index) * 0.35, shake + b * 2.6)
      g.scale.setScalar(1.75 * (shake ? 1.12 : 1) * (1 - b * 0.4))
    }
    if (bow.current) {
      bow.current.position.set(Math.min(1, b * 5) * 0.5, 0.45 + Math.min(1, b * 5) * 0.45, 0)
      bow.current.rotation.z = -Math.min(1, b * 5) * 0.8
    }
    if (mist.current) {
      mist.current.visible = b < 1
      mist.current.children.forEach((c, i) => {
        const [px, py, pz, s] = puffs[i]
        const away = b * 7
        c.position.set(px + Math.sin(t * 0.4 + i) * 0.25 + Math.sign(px - x) * away, py + away * 0.3, pz)
        c.scale.setScalar(s * (1 - b))
      })
    }
    const label = labels.get(COUNTRIES[index].id)
    if (label) stick(label, spot.set(x, -0.5, front + 0.5), camera, size)
  })
  return (
    <>
      <group ref={lock} onClick={() => labels.get(COUNTRIES[index].id)?.querySelector('button')?.click()}>
        <mesh geometry={body} material={smooth} castShadow />
        <mesh ref={bow} geometry={shackle} material={smooth} position-y={0.45} />
      </group>
      <group ref={mist}>{puffs.map((_, i) => <mesh key={i} geometry={cloud} material={smooth} raycast={() => null} />)}</group>
    </>
  )
}
