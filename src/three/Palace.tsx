import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter, type Character } from '../character'
import { still } from '../lib/motion'
import { ascend, emerge } from '../lib/sound'
import { marks } from './Crest'
import { stick } from './Islands'
import { Halo, useLamps } from './lamps'
import Child from './people/Child'
import { signs, type Place } from './places'
import { ball, box, rod, sculpt, smooth, type Part } from './sculpt'
import { islandParts } from './scenery'
import { sparkle } from './Sparkles'
import { labels, onCarpet, useWorld } from './world'

const WHITE = '#fff8ea', STONE = '#eadfca', GOLD = '#ffc12e', TEAL = '#0d5c63', PINK = '#e0479a', VIOLET = '#7a4fd0', WINDOW = '#ffd76a'
/** Seconds in which the bridges are laid, and in which the palace rises. */
export const LAYING = 2.8, RISING = 3.2

/** The keep stands at the back, so that there is room for a stage in front. */
export const KEEP = -0.75
/** Where the child stands: on the red carpet. */
const CARPET = 1
const roof = new THREE.ConeGeometry(1, 1, 20), pipe = new THREE.CylinderGeometry(1, 1, 1, 24), dome = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)
const tower = (x: number, z: number, r: number, high: number, colour: string): Part[] => [
  { shape: pipe, colour: WHITE, at: [x, high / 2, z], size: [r, high, r] }, { shape: pipe, colour: GOLD, at: [x, high, z], size: [r * 1.16, 0.09, r * 1.16] },
  { shape: roof, colour, at: [x, high + r * 1.35, z], size: [r * 1.22, r * 2.6, r * 1.22] }, { shape: ball, colour: GOLD, at: [x, high + r * 2.75, z], size: 0.07 },
  ...[0.45, 0.75].map((h): Part => ({ shape: box, colour: WINDOW, at: [x, high * h, z + r * 0.97], size: [r * 0.42, 0.24, 0.05] })),
]
const palace = sculpt([
  { shape: pipe, colour: WHITE, at: [0, 0.95, KEEP], size: [0.92, 1.9, 0.8] }, { shape: pipe, colour: GOLD, at: [0, 1.92, KEEP], size: [1.02, 0.11, 0.9] },
  { shape: pipe, colour: WHITE, at: [0, 2.15, KEEP], size: [0.62, 0.42, 0.56] }, { shape: dome, colour: GOLD, at: [0, 2.34, KEEP], size: [0.72, 0.74, 0.66] }, { shape: rod, colour: GOLD, at: [0, 3.2, KEEP], size: [0.03, 0.4, 0.03] }, { shape: ball, colour: '#fff3b0', at: [0, 3.42, KEEP], size: 0.1 },
  ...tower(-1.32, KEEP + 0.25, 0.32, 1.35, PINK), ...tower(1.32, KEEP + 0.25, 0.32, 1.35, PINK), ...tower(-0.82, KEEP - 0.6, 0.34, 2.2, VIOLET), ...tower(0.82, KEEP - 0.6, 0.34, 2.2, VIOLET),
  { shape: box, colour: STONE, at: [0, 0.5, KEEP + 0.12], size: [2.4, 1, 0.42] }, ...Array.from({ length: 7 }, (_, i): Part => ({ shape: box, colour: WHITE, at: [-1.05 + i * 0.35, 1.07, KEEP + 0.12], size: [0.2, 0.16, 0.42] })),
  // The door, and the sign of the class above it.
  { shape: box, colour: GOLD, at: [0, 0.48, KEEP + 0.8], size: [0.74, 0.96, 0.08] }, { shape: pipe, colour: GOLD, at: [0, 0.96, KEEP + 0.8], turn: [Math.PI / 2, 0, 0], size: [0.37, 0.08, 0.37] },
  { shape: box, colour: '#5b2a6b', at: [0, 0.46, KEEP + 0.83], size: [0.56, 0.92, 0.06] }, { shape: pipe, colour: '#5b2a6b', at: [0, 0.92, KEEP + 0.83], turn: [Math.PI / 2, 0, 0], size: [0.28, 0.06, 0.28] },
  { shape: pipe, colour: GOLD, at: [0, 1.6, KEEP + 0.81], turn: [Math.PI / 2, 0, 0], size: [0.3, 0.05, 0.3] }, { shape: pipe, colour: TEAL, at: [0, 1.6, KEEP + 0.83], turn: [Math.PI / 2, 0, 0], size: [0.26, 0.05, 0.26] },
  ...marks('#ffffff', 0.38, [0, 1.6, KEEP + 0.86]).slice(0, 1),
])
/** White marble with a golden edge, and a red carpet to the stage. */
const base = (radius: number) => sculpt([
  ...islandParts(radius, 1234, { sand: '#ffe9b0', side: '#f2b52c', grass: '#fdf3dc' }),
  { shape: box, colour: '#d8344a', at: [0, 0.015, 0.75], size: [0.85, 0.03, 1.5] },
])

/** Planks of the golden bridges: from each country in a bow to the middle of the world. */
function layPlanks(places: Place[], spot: Place) {
  const far = (p: Place) => Math.hypot(p.x - spot.x, p.z - spot.z) - p.radius
  return [0, 1, 2].flatMap((country) => {
    const from = places.filter((p) => p.country === country).reduce((best, p) => (far(p) < far(best) ? p : best))
    // It never lands right before the palace, where it would hide the stage: then it comes to the side.
    const [nx, nz] = [from.x - spot.x, from.z - spot.z].map((d) => d / Math.hypot(from.x - spot.x, from.z - spot.z))
    const [ex, ez] = nz > 0.72 ? [Math.sign(nx) * 0.76, 0.65] : [nx, nz]
    const [dx, dz] = [spot.x + ex * (spot.radius - 0.15) - from.x, spot.z + ez * (spot.radius - 0.15) - from.z]
    const whole = Math.hypot(dx, dz), start = from.radius - 0.15, length = whole - start
    const count = Math.round(length / 0.42), high = Math.min(1.5, length * 0.2)
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count, d = (start + t * length) / whole
      return { at: new THREE.Vector3(from.x + dx * d, 0.02 + 4 * high * t * (1 - t), from.z + dz * d), turn: new THREE.Euler(-Math.atan((4 * high * (1 - 2 * t)) / length), Math.atan2(dx, dz), 0, 'YXZ'), when: t * (LAYING - 0.5) }
    })
  })
}
const plank = sculpt([
  { shape: box, colour: GOLD, size: [1.05, 0.09, 0.36] }, { shape: box, colour: '#ffe08a', at: [0, 0.05, 0], size: [0.8, 0.03, 0.3] },
  ...[-0.5, 0.5].flatMap((x): Part[] => [{ shape: rod, colour: '#e79f0c', at: [x, 0.17, 0], size: [0.035, 0.34, 0.035] }, { shape: ball, colour: '#fff6cf', at: [x, 0.38, 0], size: 0.075 }]),
])
const spare = new THREE.Object3D()

/** The child on the red carpet. Who has just come walks up to its place, looks at the palace, and turns round to wave. */
function Guest({ character }: { character: Character }) {
  const visiting = useWorld((s) => s.visiting)
  const group = useRef<THREE.Group>(null)
  const walking = useRef(false)
  const time = useRef(visiting && !still ? 0 : 99)
  useEffect(() => { if (visiting && !still) time.current = 0 }, [visiting])
  useFrame((_, delta) => {
    if (!group.current) return
    const t = time.current += Math.min(delta, 0.05)
    const way = THREE.MathUtils.clamp((t - 0.3) / 1.5, 0, 1)
    walking.current = way > 0 && way < 1
    group.current.position.set(0, 0.03, THREE.MathUtils.lerp(2, CARPET, way))
    group.current.rotation.y = Math.PI * (1 - THREE.MathUtils.smoothstep(t, 2.1, 2.6))
  })
  return <group ref={group}><Child key={character.body} character={character} waving walking={walking} scale={0.85} /></group>
}

/** What joins the three countries: bridges of gold, and where they meet first a round square with a star, then the palace of the grand challenge. */
export default function Palace({ places, spot }: { places: Place[]; spot: Place }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const bridge = useWorld((s) => s.bridge)
  const grown = useWorld((s) => s.palace)
  const champion = useWorld(onCarpet)
  const character = useCharacter((s) => s.character)
  const lit = useWorld((s) => s.lit !== null)
  const planks = useMemo(() => layPlanks(places, spot), [places, spot])
  const ground = useMemo(() => base(spot.radius), [spot.radius])
  const { level, chunky, round } = useLamps(lit ? true : null)
  const all = useRef<THREE.InstancedMesh>(null)
  const floor = useRef<THREE.Group>(null)
  const house = useRef<THREE.Group>(null)
  const star = useRef<THREE.Group>(null)
  const time = useRef({ bridge: bridge === 'yes' ? 99 : 0, palace: grown === 'yes' ? 99 : 0, wait: 0 })
  const at = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05), t = still ? 0 : clock.elapsedTime, now = time.current
    const before = now.bridge
    now.bridge = bridge === 'yes' || still ? 99 : now.bridge + step
    if (all.current && (before < LAYING + 1 || now.bridge < LAYING + 1 || !all.current.userData.laid)) {
      planks.forEach(({ at: p, turn, when }, i) => {
        const k = THREE.MathUtils.clamp((now.bridge - when) / 0.4, 0, 1)
        spare.position.copy(p).y += (1 - k) * 2.4
        spare.rotation.copy(turn)
        spare.scale.setScalar(Math.max(0.0001, k * (1 + Math.sin(k * Math.PI) * 0.35)))
        spare.updateMatrix()
        all.current!.setMatrixAt(i, spare.matrix)
      })
      all.current.instanceMatrix.needsUpdate = true
      all.current.userData.laid = true
    }
    if (bridge === 'coming' && before === 0 && now.bridge > 0 && !still) emerge()
    const up = THREE.MathUtils.smoothstep(now.bridge, LAYING - 1.1, LAYING)
    if (floor.current) floor.current.position.y = -1.9 * (1 - up)
    if (before < LAYING && now.bridge >= LAYING && now.bridge < 99) {
      for (const [c, speed] of [['#ffd447', 6], ['#ffffff', 4]] as const) sparkle(at.set(spot.x, 0.5, spot.z), c, 40, speed)
    }
    const risen = now.palace
    now.palace = grown === 'yes' || (still && grown !== 'no') ? 99 : grown === 'coming' ? now.palace + step : 0
    if (grown === 'coming' && risen === 0 && now.palace > 0 && !still) ascend()
    const rise = THREE.MathUtils.smoothstep(now.palace, 0, RISING)
    if (house.current) {
      house.current.visible = grown !== 'no'
      house.current.position.set(rise < 1 && !still ? Math.sin(t * 50) * 0.025 : 0, -5 * (1 - rise), 0)
      house.current.scale.set(1, 1, 1)
    }
    if (grown === 'coming' && rise < 1 && !still) {
      now.wait -= step
      if (now.wait < 0) {
        now.wait = 0.12
        const a = Math.random() * Math.PI * 2
        sparkle(at.set(spot.x + Math.cos(a) * 1.6, 0.1, spot.z + KEEP + Math.sin(a) * 1.1), Math.random() < 0.5 ? '#ffd447' : '#ffffff', 9, 1.8)
      }
    }
    if (star.current) {
      star.current.visible = up > 0.9 && rise < 0.6
      star.current.position.y = 1.35 + Math.sin(t * 2) * 0.12
      star.current.rotation.y = t * 1.6
      star.current.scale.setScalar((0.5 + Math.sin(t * 4) * 0.03) * (1 - rise))
    }
    const label = labels.get('palace')
    if (label) stick(label, at, camera, size, signs(size.width < size.height * 1.05).palace)
  })
  const press = () => labels.get('palace')?.querySelector('button')?.click()
  return (
    <>
      <instancedMesh key={planks.length} ref={all} args={[plank, round, planks.length]} frustumCulled={false} raycast={() => null} castShadow />
      <group position={[spot.x, 0, spot.z]} onClick={press}>
        <group ref={floor}><mesh geometry={ground} material={chunky} receiveShadow castShadow />{champion && character && <Guest character={character} />}</group>
        <group ref={house}><mesh geometry={palace} material={round} castShadow receiveShadow /></group>
        <group ref={star}><mesh geometry={starShape} material={smooth} /></group>
        <Halo level={level} radius={spot.radius} />
      </group>
    </>
  )
}
const starShape = (() => {
  const outline = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const [a, r] = [(i / 10) * Math.PI * 2 + Math.PI / 2, i % 2 ? 0.45 : 1]
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return sculpt([{ shape: new THREE.ExtrudeGeometry(outline, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15), colour: '#ffd447' }])
})()
