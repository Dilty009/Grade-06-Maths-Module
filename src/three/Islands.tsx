import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { useCharacter } from '../character'
import { BOY, GIRL, type Character } from '../wardrobe'
import { COUNTRIES } from '../countries'
import { cloud } from './Air'
import Chest from './Chest'
import Crest, { Balloon, marks } from './Crest'
import CountryMark, { IsleLock } from './CountryMark'
import Child from './people/Child'
import Hop from './Hop'
import { ACTS, gala } from './parade'
import type { Place, Sign } from './places'
import Voyage from './Voyage'
import { bush, islandParts, LANDS, rock, TOYS, TREES } from './scenery'
import { Halo, useLamps } from './lamps'
import { ball, sculpt, smooth } from './sculpt'
import { fitting, labels, onCarpet, sky, useWorld, view } from './world'

function Island({ place, index }: { place: Place; index: number }) {
  const group = useRef<THREE.Group>(null)
  const toy = useRef<THREE.Mesh>(null)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const open = useWorld((s) => s.open[place.country] && s.isles.includes(place.id))
  // The login and the choice of a character are always at the first island. At sea the child is on the boat.
  const here = useWorld((s) => (s.shot === 'map' || s.shot === 'world' || s.shot === 'shell' || s.shot === 'palace' ? s.island === place.id && !onCarpet(s) && s.voyage?.step !== 'sail' && s.hop?.step !== 'walk' : s.shot !== 'gala' && index === 0))
  const { level, chunky, round } = useLamps(useWorld((s) => s.lit && s.lit.includes(place.id)))
  const spot = useMemo(() => new THREE.Vector3(), [])
  const [land, thing] = useMemo(() => {
    // Islands that are not open yet look pale, as if seen through mist.
    const mist = open ? 0 : 0.5
    const r = place.radius
    const tree = TREES[place.country]
    return [
      sculpt([
        ...islandParts(r, index * 91 + 7, LANDS[place.country]), ...tree(-r * 0.62, -r * 0.45, 0.62 + (index % 3) * 0.08),
        ...bush(r * 0.66, -r * 0.5, 0.75), ...rock(r * 0.6, r * 0.5, 0.7), ...(index % 2 && !place.gate ? tree(r * 0.5, -r * 0.68, 0.5) : bush(-r * 0.7, r * 0.3, 0.6)),
      ], '#dff1f2', mist),
      sculpt(TOYS[place.gate ? 'gate' : place.id], '#dff1f2', mist * 0.8),
    ]
  }, [place, index, open])
  useEffect(() => () => { land.dispose(); thing.dispose() }, [land, thing])
  const whole = useRef<THREE.Group>(null)
  const sunk = useRef(0)
  useFrame(({ clock }, delta) => {
    const t = still ? 0 : clock.elapsedTime
    // On a narrow map this island lies between the camera and the stage of the celebration, and dives for a while.
    const inWay = gala.running && gala.time > ACTS.arrive && place.id === 'number-line' && size.width < size.height * 1.05
    sunk.current += ((inWay ? 1 : 0) - sunk.current) * (still ? 1 : 1 - Math.exp(-2.6 * Math.min(delta, 0.05)))
    if (whole.current) whole.current.position.y = -6 * sunk.current
    if (group.current) group.current.position.y = Math.sin(t * 0.8 + index * 1.7) * 0.05
    if (toy.current && !place.gate) {
      toy.current.position.y = 0.02 + Math.abs(Math.sin(t * 1.3 + index)) * (open ? 0.12 : 0.04)
      toy.current.rotation.y = Math.sin(t * 0.6 + index) * 0.12
    }
    const label = labels.get(place.id)
    if (label) stick(label, spot.set(place.x, -0.5, place.z + place.radius + 0.35), camera, size)
  })
  // From far away a touch means the whole country.
  const button = () => (labels.get(place.id) ?? labels.get(COUNTRIES[place.country].id))?.querySelector('button')
  return (
    <group
      ref={whole} position={[place.x, 0, place.z]}
      onClick={() => button()?.click()}
      onPointerOver={() => { if (button()) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <group ref={group}>
        <mesh geometry={land} material={chunky} castShadow receiveShadow />
        <mesh ref={toy} geometry={thing} material={round} castShadow position-z={index === 0 || place.gate ? -0.35 : 0.1} />
        {here && <Children />}
      </group>
      <Halo level={level} radius={place.radius} />
    </group>
  )
}

const goal = new THREE.Vector3()
/** Moves a name button to its place in the picture: below `at`, or as its sign says, with an arrow. */
export function stick(label: HTMLElement, at: THREE.Vector3, camera: THREE.Camera, size: { width: number; height: number }, sign?: Sign) {
  if (sign) at.set(sign.at[0], -1, sign.at[1])
  at.project(camera)
  const wide = label.offsetWidth, high = label.offsetHeight
  // Kept on the screen while the camera flies past.
  const half = wide / 2 + 6
  const aside = sign?.side === 'left' ? -wide / 2 : sign?.side === 'right' ? wide / 2 : 0
  const x = THREE.MathUtils.clamp(((at.x + 1) / 2) * size.width + aside, half, Math.max(half, size.width - half))
  const y = Math.min(((1 - at.y) / 2) * size.height - (aside ? high / 2 : 0), view.y + view.height - high - 8)
  label.style.transform = `translate(-50%, 0) translate(${x}px, ${y}px)`
  const arrow = label.querySelector('.pointer path')
  if (!sign || !arrow) return
  const target = goal.set(sign.to[0], -0.4, sign.to[1]).project(camera)
  // From the middle of the button, whose corner is where the drawing starts.
  const dx = ((target.x + 1) / 2) * size.width - x, dy = ((1 - target.y) / 2) * size.height - (y + high / 2)
  const far = Math.hypot(dx, dy)
  // Starts at the edge of the button.
  const out = Math.min(1, Math.min((wide / 2 + 3) / Math.abs(dx || 1), (high / 2 + 5) / Math.abs(dy || 1)))
  if (far * (1 - out) < 10) return arrow.setAttribute('d', '')
  const [cx, cy] = [wide / 2, high / 2]
  const from = [cx + dx * out, cy + dy * out], to = [cx + dx, cy + dy]
  const bow = far * (1 - out) * 0.22 * (dx < 0 ? 1 : -1)
  const bend = [(from[0] + to[0]) / 2 - (dy / far) * bow, (from[1] + to[1]) / 2 + (dx / far) * bow]
  const angle = Math.atan2(to[1] - bend[1], to[0] - bend[0])
  const tip = (turn: number) => `${to[0] - Math.cos(angle + turn) * 12} ${to[1] - Math.sin(angle + turn) * 12}`
  arrow.setAttribute('d', `M${from.join(' ')} Q${bend.join(' ')} ${to.join(' ')} M${tip(0.55)} L${to.join(' ')} L${tip(-0.55)}`)
}

/** The child's character while clothes are tried on. It can be turned round. */
function Fitting({ character }: { character: Character }) {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += (fitting.turn - group.current.rotation.y) * (still ? 1 : 1 - Math.exp(-7 * Math.min(delta, 0.05)))
  })
  // The place where the figure stands is made of the same character every time, so it jumps only for new clothes.
  return <group ref={group} position={[0.1, 0, 1.05]}><Child character={character} glad={fitting.changes && character} scale={0.74} /></group>
}

/** Where on an island the child stands. */
export const STANDING: [number, number, number] = [0.45, 0, 0.95]

/** The child's own character, or both of them before one is chosen. */
function Children() {
  const shot = useWorld((s) => s.shot)
  const chosen = useWorld((s) => s.chosen)
  const trying = useWorld((s) => s.trying)
  const character = useCharacter((s) => s.character)
  if (shot === 'dress' && character) return <Fitting character={trying ?? character} />
  if ((shot === 'map' || shot === 'world' || shot === 'shell' || shot === 'palace') && character) return <Child key={character.body} character={character} waving position={STANDING} scale={0.74} />
  return (
    <>
      <Child character={GIRL} waving glad={chosen === 'girl'} position={[-0.42, 0, 1.05]} scale={0.74} rotation={[0, 0.12, 0]} />
      <Child character={BOY} waving glad={chosen === 'boy'} position={[0.62, 0, 1.05]} scale={0.74} rotation={[0, -0.12, 0]} />
    </>
  )
}

export const hull = sculpt([
  { shape: ball, colour: '#ff7043', size: [0.62, 0.2, 0.24] }, { shape: ball, colour: '#ffd9a8', at: [0, 0.1, 0], size: [0.5, 0.12, 0.17] },
  { shape: ball, colour: '#8a5a33', at: [0, 0.6, 0], size: [0.025, 0.6, 0.025] },
  // On the sail.
  ...marks('#0d5c63', 0.34, [0.2, 0.53, 0.012]),
])
export const sail = new THREE.BufferGeometry()
sail.setAttribute('position', new THREE.Float32BufferAttribute([0.04, 0.2, 0, 0.62, 0.25, 0, 0.04, 1.2, 0, -0.04, 0.25, 0, -0.42, 0.25, 0, -0.04, 1, 0], 3))
sail.computeVertexNormals()

function Boat({ centre }: { centre: [number, number] }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = (still ? 0 : clock.elapsedTime) * 0.12 + 0.6
    group.current?.position.set(centre[0] + Math.cos(t) * 6.5, -1.05 + Math.sin(t * 14) * 0.03, centre[1] + Math.sin(t) * 1.1)
    if (group.current) group.current.rotation.set(Math.sin(t * 11) * 0.06, Math.sin(t) > 0 ? Math.PI : 0, 0)
  })
  return (
    <group ref={group} scale={0.9}>
      <mesh geometry={hull} material={smooth} castShadow />
      <mesh geometry={sail}><meshLambertMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

/** The map: a group of islands for each country, joined by a line of floats. */
export default function Islands({ places }: { places: Place[] }) {
  const floats = useMemo(() => sculpt(places.flatMap((to, i) => {
    const from = places[i - 1]
    if (from?.country !== to.country) return []
    const way = new THREE.Vector2(to.x - from.x, to.z - from.z)
    const length = way.length()
    const start = from.radius + 0.75
    const count = Math.max(1, Math.floor((length - start - to.radius - 0.6) / 0.5) + 1)
    return Array.from({ length: count }, (_, k) => {
      const d = (start + k * 0.5) / length
      return { shape: ball, colour: k % 2 ? '#ffffff' : '#ff8a5c', at: [from.x + way.x * d, -1.08, from.z + way.y * d] as [number, number, number], size: 0.11 }
    })
  })), [places])
  const clouds = useRef<THREE.Group>(null)
  const tall = useThree((s) => s.size.width < s.size.height * 1.05)
  const depth = Math.min(...places.map((p) => p.z))
  const chest = useWorld((s) => s.chest?.isle)
  const walking = useWorld((s) => s.hop?.step === 'walk')
  const shot = useWorld((s) => s.shot)
  // The balloon stays out of the way of the boat.
  const travelling = useWorld((s) => s.voyage !== null)
  const [first] = places
  const sailing = useWorld((s) => s.voyage?.step === 'sail')
  useFrame(({ clock }) => {
    clouds.current?.children.forEach((c, i) => {
      c.position.x = (((still ? 0 : clock.elapsedTime * 0.25) + i * 9.5) % 38) - 19
      c.visible = sky.night < 0.9
    })
  })
  return (
    <>
      {places.map((place, i) => <Island key={place.id} place={place} index={i} />)}
      {COUNTRIES.map((c, i) => <CountryMark key={c.id} index={i} places={places} />)}
      <mesh geometry={floats} material={smooth} />
      {shot === 'login' && <Crest position={[first.x, 2.5, first.z - 1.5]} scale={1} />}
      {shot === 'world' && !travelling && <Balloon position={tall ? [6.4, 2.4, -32] : [-15, 3, -8.5]} scale={1.9} />}
      <Boat centre={[0, depth - 7]} />
      {places.map((place) => <IsleLock key={place.id} place={place} />)}
      {chest && <Chest key={chest} places={places} />}
      {walking && <Hop places={places} />}
      {sailing && <Voyage places={places} />}
      <group ref={clouds}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={cloud} material={smooth} position={[0, 1.6 + (i % 2) * 0.6, depth - 5.5 - (i % 3) * 2.4]} scale={0.75 + (i % 2) * 0.35} />)}
      </group>
    </>
  )
}
