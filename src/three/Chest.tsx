import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { chestMusic, fadeMusic, play, SHAKE, SHAKING } from '../lib/sound'
import { treasureIn } from '../wardrobe'
import type { Place } from './places'
import { treasureParts } from './people/clothes'
import { ball, box, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

const WOOD = '#a4602c', DARK = '#7d4520', GOLD = '#ffc93c'
const base = sculpt([
  { shape: box, colour: WOOD, at: [0, 0.27, 0], size: [1.1, 0.5, 0.7] }, { shape: box, colour: '#4a2814', at: [0, 0.525, 0], size: [0.98, 0.02, 0.58] },
  ...[-0.48, 0, 0.48].map((x): Part => ({ shape: box, colour: GOLD, at: [x, 0.27, 0], size: [0.1, 0.53, 0.73] })), { shape: box, colour: DARK, at: [0, 0.04, 0], size: [1.14, 0.08, 0.74] },
  { shape: ball, colour: GOLD, at: [0, 0.44, 0.36], size: [0.12, 0.13, 0.05] }, { shape: ball, colour: '#5b3a12', at: [0, 0.43, 0.405], size: [0.03, 0.045, 0.015] },
])
// The lid turns about its back edge.
const half = new THREE.CylinderGeometry(0.35, 0.35, 1.1, 22, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2)
const lid = sculpt([
  { shape: half, colour: WOOD, at: [0, 0, 0.35] }, ...[-0.48, 0, 0.48].map((x): Part => ({ shape: half, colour: GOLD, at: [x, 0, 0.35], size: [0.09, 1.05, 1.05] })), { shape: box, colour: DARK, at: [0, 0.01, 0.35], size: [1.13, 0.05, 0.73] },
])
const rays = Array.from({ length: 9 }, (_, i) => i)
const spot = new THREE.Vector3()

/** A treasure chest that falls on a finished island. When it opens, the treasure rises out of it. */
export default function Chest({ places }: { places: Place[] }) {
  const { isle, open } = useWorld((s) => s.chest)!
  const place = places.find((p) => p.id === isle)!
  const root = useRef<THREE.Group>(null)
  const top = useRef<THREE.Mesh>(null)
  const prize = useRef<THREE.Group>(null)
  const light = useRef<THREE.Group>(null)
  const state = useRef({ fall: still ? 1 : 0, open: 0, seen: false, landed: still, settled: still, /** Seconds it has stood there closed. */ waited: 0, shakes: 0 })
  const at = useMemo(() => new THREE.Vector3(place.x - 0.55, 0, place.z + 1.0), [place])
  const thing = useMemo(() => {
    const treasure = treasureIn(isle)!
    const shape = sculpt(treasureParts(treasure.slot, treasure.item.id))
    // What is made for an upright forearm lies on its back, so it is stood up.
    if (treasure.slot === 'hold') shape.rotateX(-Math.PI / 2)
    // A bag looks best from the side that shows.
    if (treasure.slot === 'back') shape.rotateY(Math.PI)
    shape.computeBoundingSphere()
    const { center, radius } = shape.boundingSphere!
    return { shape: shape.translate(-center.x, -center.y, -center.z), scale: 0.62 / radius }
  }, [isle])
  useEffect(() => () => thing.shape.dispose(), [thing])
  // The child has taken the treasure, or left the map.
  useEffect(() => () => fadeMusic(), [])
  useFrame(({ clock }, delta) => {
    const s = state.current
    const step = Math.min(delta, 0.05)
    const t = still ? 0 : clock.elapsedTime
    if (!s.seen) {
      s.seen = true
      if (still) play('horn')
      else chestMusic.fall()
    }
    s.fall = Math.min(1, s.fall + step / 0.9)
    s.open += ((open ? 1 : 0) - s.open) * (still ? 1 : 1 - Math.exp(-4.5 * step))
    const landed = s.fall >= 0.62
    if (landed && !s.landed) {
      s.landed = true
      sparkle(spot.copy(at), '#ffe9a6', 22, 3)
      chestMusic.land()
    }
    if (s.fall >= 1 && !s.settled) {
      s.settled = true
      if (!open) chestMusic.settle()
    }
    // The first shake comes a moment after it has settled.
    if (s.fall >= 1 && !open && !still) {
      s.waited += delta
      const shakes = Math.floor((s.waited + SHAKE - 0.4) / SHAKE)
      if (shakes > s.shakes) chestMusic.shake(shakes - 1)
      s.shakes = shakes
    }
    if (root.current) {
      // Falls, then bounces once.
      const u = s.fall
      root.current.position.set(at.x, u < 0.62 ? 5 * (1 - (u / 0.62) ** 2) : Math.sin(((u - 0.62) / 0.38) * Math.PI) * 0.35, at.z)
      root.current.rotation.z = !open && s.shakes > 0 && (s.waited - 0.4) % SHAKE < SHAKING ? Math.sin(t * 38) * 0.05 : 0
    }
    if (top.current) top.current.rotation.x = -s.open * 1.9
    if (prize.current) {
      prize.current.visible = s.open > 0.12
      prize.current.position.y = 0.4 + s.open * 1.15 + Math.sin(t * 2) * 0.05
      prize.current.scale.setScalar(Math.max(0.01, s.open) * thing.scale)
      prize.current.rotation.y = Math.sin(t * 0.9) * 0.7
    }
    if (light.current) {
      light.current.visible = s.open > 0.05
      light.current.scale.setScalar(s.open)
      light.current.rotation.z = t * 0.35
    }
  })
  return (
    <group ref={root} position={[at.x, still ? 0 : 5, at.z]}>
      <mesh geometry={base} material={smooth} castShadow />
      <mesh ref={top} geometry={lid} material={smooth} position={[0, 0.53, -0.35]} castShadow />
      <group ref={light} position={[0, 1.5, -0.45]} visible={false}>
        {rays.map((i) => (
          <mesh key={i} rotation-z={(i / rays.length) * Math.PI * 2}><circleGeometry args={[1.5, 3, Math.PI / 2 - 0.16, 0.32]} /><meshBasicMaterial color="#ffe98a" transparent opacity={0.5} depthWrite={false} /></mesh>
        ))}
      </group>
      <group ref={prize} visible={false}><mesh geometry={thing.shape} material={smooth} /></group>
    </group>
  )
}
