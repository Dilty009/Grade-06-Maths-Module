import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { COUNTRIES } from '../countries'
import { still } from '../lib/motion'
import { cloud } from './Air'
import { stick } from './Islands'
import type { Place } from './places'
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

/** A padlock in the air. When it opens it jumps up, turns over and falls into the sea. */
function Padlock({ at, scale, open, shaking, seen, onClick }: { at: [number, number, number]; scale: number; open: boolean; shaking: boolean; seen: boolean; onClick(): void }) {
  const lock = useRef<THREE.Group>(null)
  const bow = useRef<THREE.Mesh>(null)
  // From 0 to 1. What is open from the start never had a lock.
  const broken = useRef(open ? 1 : 0)
  const [x, y, z] = at
  useFrame(({ clock }, delta) => {
    const before = broken.current
    const b = broken.current = open ? (still ? 1 : Math.min(1, before + Math.min(delta, 0.05) / 1.5)) : 0
    if (before === 0 && b > 0 && seen) for (const [colour, speed] of [['#ffd447', 5], ['#ffffff', 3.4], ['#ff8a5c', 6.4]] as const) sparkle(new THREE.Vector3(x, y, z), colour, 26, speed * Math.sqrt(scale / 1.75))
    const g = lock.current
    if (!g || !bow.current) return
    g.visible = b < 1 && seen
    const t = still ? 0 : clock.elapsedTime
    const shake = shaking && !still ? Math.sin(t * 46) * 0.2 : 0
    g.position.set(x, y + Math.sin(t * 1.4 + x) * 0.1 * scale + b * 3.4 - b * b * 9, z)
    g.rotation.set(-0.5 + b * 5, Math.sin(t * 0.7 + x) * 0.35, shake + b * 2.6)
    g.scale.setScalar(scale * (shake ? 1.12 : 1) * (1 - b * 0.4))
    bow.current.position.set(Math.min(1, b * 5) * 0.5, 0.45 + Math.min(1, b * 5) * 0.45, 0)
    bow.current.rotation.z = -Math.min(1, b * 5) * 0.8
  })
  return (
    <group ref={lock} onClick={onClick}>
      <mesh geometry={body} material={smooth} castShadow />
      <mesh ref={bow} geometry={shackle} material={smooth} position-y={0.45} />
    </group>
  )
}

/** The lock of one island, in a country that is open. */
export function IsleLock({ place }: { place: Place }) {
  const open = useWorld((s) => s.isles.includes(place.id))
  const seen = useWorld((s) => s.shot === 'map' && !s.chest && s.country === place.country && s.open[place.country])
  const shaking = useWorld((s) => s.hop?.to === place.id && s.hop.step === 'lock')
  return <Padlock at={[place.x, place.gate ? 2.2 : 1.7, place.z + 0.5]} scale={0.7} open={open} shaking={shaking} seen={seen} onClick={() => labels.get(place.id)?.querySelector('button')?.click()} />
}

/** What hangs over a country: clouds and a padlock while it is locked. It also carries the name button on the map of the world. */
export default function CountryMark({ index, places }: { index: number; places: Place[] }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const open = useWorld((s) => s.open[index])
  const seen = useWorld((s) => s.shot === 'world' || (s.shot === 'map' && !s.chest))
  const shaking = useWorld((s) => s.voyage?.to === index && s.voyage.step === 'lock')
  const mist = useRef<THREE.Group>(null)
  const spot = useMemo(() => new THREE.Vector3(), [])
  // How far the clouds have gone, from 0 to 1.
  const broken = useRef(open ? 1 : 0)
  const { x, z, front, puffs } = useMemo(() => {
    const mine = places.filter((p) => p.country === index)
    const mean = (axis: 'x' | 'z') => mine.reduce((sum, p) => sum + p[axis], 0) / mine.length
    return {
      x: mean('x'), z: mean('z'), front: Math.max(...mine.map((p) => p.z + p.radius)),
      puffs: mine.flatMap((p, i) => [[p.x - 1.2, 0.5 + (i % 2) * 0.3, p.z + 1.1, 0.85], [p.x + 1.3, 0.9, p.z - 0.3, 0.7]]),
    }
  }, [places, index])
  // The palace stands between the countries, and its name needs room too.
  const crowded = useWorld((s) => s.palace === 'yes')
  const [right, down] = !crowded ? [0, 0] : size.width < size.height * 1.05 ? [[0, 0], [3.2, 1.2], [1.4, -3.6]][index] : [[0, 0], [0, -3.4], [0, 0]][index]
  useFrame(({ clock }, delta) => {
    broken.current = open ? (still ? 1 : Math.min(1, broken.current + Math.min(delta, 0.05) / 1.5)) : 0
    const b = broken.current
    const t = still ? 0 : clock.elapsedTime
    if (mist.current) {
      // Close to the turtle they would drift through the picture.
      mist.current.visible = b < 1 && useWorld.getState().shot !== 'shell'
      mist.current.children.forEach((c, i) => {
        const [px, py, pz, s] = puffs[i]
        const away = b * 7
        c.position.set(px + Math.sin(t * 0.4 + i) * 0.25 + Math.sign(px - x) * away, py + away * 0.3, pz)
        c.scale.setScalar(s * (1 - b))
      })
    }
    const label = labels.get(COUNTRIES[index].id)
    if (label) stick(label, spot.set(x + right, -0.5, front + 0.5 + down), camera, size)
  })
  return (
    <>
      <Padlock at={[x, 3, z]} scale={1.75} open={open} shaking={shaking} seen={seen} onClick={() => labels.get(COUNTRIES[index].id)?.querySelector('button')?.click()} />
      <group ref={mist}>{puffs.map((_, i) => <mesh key={i} geometry={cloud} material={smooth} raycast={() => null} />)}</group>
    </>
  )
}
