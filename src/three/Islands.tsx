import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { useCharacter } from '../character'
import { BOY, GIRL, type Character } from '../wardrobe'
import { LESSONS } from '../practicals/catalog'
import type { Shore } from './Air'
import { cloud } from './Air'
import Child from './people/Child'
import { bush, islandParts, palmParts, rock, TOYS } from './scenery'
import { ball, faceted, sculpt, smooth } from './sculpt'
import { fitting, labels, sky, useWorld } from './world'

export interface Place extends Shore { id: string; open: boolean }

/** Two islands across on a phone, four on a wide screen, always starting at the front. */
export function layOut(tall: boolean): Place[] {
  const across = tall ? 2 : 4
  return LESSONS.map((lesson, i) => {
    const row = Math.floor(i / across)
    const along = row % 2 ? across - 1 - (i % across) : i % across
    return {
      id: lesson.id, open: lesson.open, radius: i === 0 ? 2.15 : 1.6,
      x: (along - (across - 1) / 2) * (tall ? 5 : 5.6) + (row % 2 ? 0.35 : -0.35),
      z: -row * (tall ? 5.1 : 5.8) + (along % 2 ? -1.1 : 0.4),
    }
  })
}

function Island({ place, index }: { place: Place; index: number }) {
  const group = useRef<THREE.Group>(null)
  const toy = useRef<THREE.Mesh>(null)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  // The login and the choice of a character are always at the first island.
  const here = useWorld((s) => (s.shot === 'map' ? s.island === place.id : index === 0))
  const spot = useMemo(() => new THREE.Vector3(), [])
  const [land, thing] = useMemo(() => {
    // Islands that are not open yet look pale, as if seen through mist.
    const mist = place.open ? 0 : 0.42
    const r = place.radius
    return [
      sculpt([
        ...islandParts(r, index * 91 + 7), ...palmParts(-r * 0.62, -r * 0.45, 0.62 + (index % 3) * 0.08, index % 2 ? 0.14 : -0.14),
        ...bush(r * 0.66, -r * 0.5, 0.75), ...rock(r * 0.6, r * 0.5, 0.7), ...(index % 2 ? palmParts(r * 0.5, -r * 0.68, 0.5) : bush(-r * 0.7, r * 0.3, 0.6)),
      ], '#dff1f2', mist),
      sculpt(TOYS[place.id], '#dff1f2', mist * 0.8),
    ]
  }, [place, index])
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    if (group.current) group.current.position.y = Math.sin(t * 0.8 + index * 1.7) * 0.05
    if (toy.current) {
      toy.current.position.y = 0.02 + Math.abs(Math.sin(t * 1.3 + index)) * (place.open ? 0.12 : 0.04)
      toy.current.rotation.y = Math.sin(t * 0.6 + index) * 0.12
    }
    const label = labels.get(place.id)
    if (!label) return
    spot.set(place.x, -0.5, place.z + place.radius + 0.35).project(camera)
    label.style.transform = `translate(-50%, 0) translate(${((spot.x + 1) / 2) * size.width}px, ${((1 - spot.y) / 2) * size.height}px)`
  })
  return (
    <group
      position={[place.x, 0, place.z]}
      onClick={() => labels.get(place.id)?.querySelector('button')?.click()}
      onPointerOver={() => { if (place.open && labels.has(place.id)) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <group ref={group}>
        <mesh geometry={land} material={faceted} castShadow receiveShadow />
        <mesh ref={toy} geometry={thing} material={smooth} castShadow position-z={place.id === 'place-value' ? -0.35 : 0.1} />
        {here && <Children />}
      </group>
    </group>
  )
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

/** The child's own character, or both of them before one is chosen. */
function Children() {
  const shot = useWorld((s) => s.shot)
  const chosen = useWorld((s) => s.chosen)
  const trying = useWorld((s) => s.trying)
  const character = useCharacter((s) => s.character)
  if (shot === 'dress' && character) return <Fitting character={trying ?? character} />
  if (shot === 'map' && character) return <Child key={character.body} character={character} waving position={[0.45, 0, 0.95]} scale={0.74} />
  return (
    <>
      <Child character={GIRL} waving glad={chosen === 'girl'} position={[-0.42, 0, 1.05]} scale={0.74} rotation={[0, 0.12, 0]} />
      <Child character={BOY} waving glad={chosen === 'boy'} position={[0.62, 0, 1.05]} scale={0.74} rotation={[0, -0.12, 0]} />
    </>
  )
}

const hull = sculpt([
  { shape: ball, colour: '#ff7043', size: [0.62, 0.2, 0.24] }, { shape: ball, colour: '#ffd9a8', at: [0, 0.1, 0], size: [0.5, 0.12, 0.17] },
  { shape: ball, colour: '#8a5a33', at: [0, 0.6, 0], size: [0.025, 0.6, 0.025] },
])
const sail = new THREE.BufferGeometry()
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

/** The map: one island for each lesson, joined by a line of floats. */
export default function Islands({ places }: { places: Place[] }) {
  const floats = useMemo(() => sculpt(places.slice(1).flatMap((to, i) => {
    const from = places[i]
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
  const depth = Math.min(...places.map((p) => p.z))
  useFrame(({ clock }) => {
    clouds.current?.children.forEach((c, i) => {
      c.position.x = (((still ? 0 : clock.elapsedTime * 0.25) + i * 9.5) % 38) - 19
      c.visible = sky.night < 0.9
    })
  })
  return (
    <>
      {places.map((place, i) => <Island key={place.id} place={place} index={i} />)}
      <mesh geometry={floats} material={smooth} />
      <Boat centre={[0, depth - 4.2]} />
      <group ref={clouds}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={cloud} material={smooth} position={[0, 1.6 + (i % 2) * 0.6, depth - 5.5 - (i % 3) * 2.4]} scale={0.75 + (i % 2) * 0.35} />)}
      </group>
    </>
  )
}
