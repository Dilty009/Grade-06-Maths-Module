import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onMoment } from '../../fx/bus'
import { still } from '../../lib/motion'
import { spring, useDrag } from '../../three/motion'
import TapHere from '../../three/TapHere'
import { paint, write } from '../../three/paint'
import { PLACES, type Place, type Slots } from './logic'
import { PLACE_COLOUR } from './text'

export interface Card {
  place: Place
  digit: number
}

const COLUMN: Record<Place, number> = { hundreds: -2.35, tens: 0, ones: 2.35 }
const SLOT_Z = 0.75
const BLOCKS_Z = -1.55
const CARD = { width: 1.15, height: 0.14, depth: 1.4 }
const UNIT = 0.19

const digitTexture = (digit: number, colour: string) =>
  paint(230, 280, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 230, 280)
    g.strokeStyle = 'rgba(255,255,255,.75)'
    g.lineWidth = 7
    g.beginPath()
    g.roundRect(17, 17, 196, 246, 22)
    g.stroke()
    g.fillStyle = '#fff'
    write(g, String(digit), 115, 140, 200)
  })

/** Grid lines so a plate reads as 10 × 10 cubes and a rod as 10 cubes. */
const CELL = 26
const gridTexture = (colour: string, columns: number, rows: number) =>
  paint(columns * CELL, rows * CELL, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, columns * CELL, rows * CELL)
    g.strokeStyle = 'rgba(255,255,255,.72)'
    g.lineWidth = 2.5
    for (let x = 0; x < columns; x++) for (let y = 0; y < rows; y++) g.strokeRect(x * CELL, y * CELL, CELL, CELL)
  })

interface CardProps {
  card: Card
  order: number
  home: THREE.Vector3
  placed: boolean
  hinted: boolean
  onPlace(card: Card, over: Place | null): void
}

const cardGeometry = new RoundedBoxGeometry(CARD.width, CARD.height, CARD.depth, 3, 0.06)
const faceGeometry = new THREE.PlaneGeometry(CARD.width - 0.08, CARD.depth - 0.08)

function CardMesh({ card, order, home, placed, hinted, onPlace }: CardProps) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(() => digitTexture(card.digit, PLACE_COLOUR[card.place]), [card])
  useEffect(() => () => texture.dispose(), [texture])

  const handlers = useDrag(group, {
    order, colour: PLACE_COLOUR[card.place], seated: placed,
    rest: (target) => {
      if (placed) target.set(COLUMN[card.place], 0.16, SLOT_Z)
      else target.copy(home)
      if (hinted && !placed) target.y += 0.35
    },
    // A tap sends the card to its own place. A drag must reach the right place itself.
    onTap: () => onPlace(card, card.place),
    onDrop: (x, z) => {
      const over = Math.abs(z - SLOT_Z) < 1.25 ? PLACES.find((p) => Math.abs(x - COLUMN[p]) < 1.15) : undefined
      onPlace(card, over ?? null)
    },
  })

  return (
    <group ref={group}>
      <mesh
        geometry={cardGeometry} castShadow
        {...handlers}
      >
        <meshStandardMaterial color={PLACE_COLOUR[card.place]} roughness={0.55} />
      </mesh>
      <mesh geometry={faceGeometry} rotation-x={-Math.PI / 2} position-y={CARD.height / 2 + 0.004} raycast={() => null}>
        <meshStandardMaterial map={texture} roughness={0.6} />
      </mesh>
    </group>
  )
}

const plateGeometry = new THREE.BoxGeometry(UNIT * 10, UNIT * 0.94, UNIT * 10)
const rodGeometry = new THREE.BoxGeometry(UNIT, UNIT, UNIT * 10)
const cubeGeometry = new THREE.BoxGeometry(UNIT, UNIT, UNIT)

function blockPosition(place: Place, i: number): [number, number, number] {
  if (place === 'hundreds') return [0, UNIT / 2 + i * UNIT, 0]
  if (place === 'tens') return [(i - 4) * (UNIT + 0.045), UNIT / 2, 0]
  return [((i % 3) - 1) * 0.42, UNIT / 2, (Math.floor(i / 3) - 1) * 0.42]
}

/** Falls from the sky and bounces when it is needed, and shrinks away when it is not. */
function Block({ place, index, shown, materials }: { place: Place; index: number; shown: boolean; materials: THREE.Material[] }) {
  const mesh = useRef<THREE.Mesh>(null)
  const target = useMemo(() => new THREE.Vector3(...blockPosition(place, index)), [place, index])
  const state = useRef({ shown: false, wait: 0, size: 0, hop: -1, speed: new THREE.Vector3() })
  useEffect(() => onMoment((m) => {
    if (m.kind === 'cheer' && m.size < 3) state.current.hop = 0.25 + index * 0.045
  }), [index])
  useFrame((_, delta) => {
    const m = mesh.current
    const s = state.current
    if (!m) return
    const step = Math.min(delta, 0.05)
    if (shown !== s.shown) {
      s.shown = shown
      s.wait = still ? 0 : index * 0.055
      if (shown) {
        m.position.set(target.x, target.y + 3.4, target.z)
        s.speed.set(0, 0, 0)
      }
    }
    if (s.wait > 0) {
      s.wait -= step
      return
    }
    s.size = still ? Number(shown) : THREE.MathUtils.lerp(s.size, shown ? 1 : 0, 1 - Math.exp(-(shown ? 20 : 14) * step))
    m.visible = s.size > 0.02
    if (!m.visible) return
    m.scale.setScalar(s.size)
    if (s.hop > 0) {
      s.hop -= step
      if (s.hop <= 0 && !still) s.speed.y = 4.2
    }
    if (still || !shown) return spring(m.position, s.speed, target, step)
    s.speed.y -= 26 * step
    m.position.y += s.speed.y * step
    if (m.position.y < target.y) {
      m.position.y = target.y
      s.speed.y = s.speed.y < -1.2 ? -s.speed.y * 0.34 : 0
    }
  })
  const geometry = place === 'hundreds' ? plateGeometry : place === 'tens' ? rodGeometry : cubeGeometry
  return <mesh ref={mesh} geometry={geometry} material={materials} castShadow receiveShadow visible={false} />
}

function Blocks({ place, count }: { place: Place; count: number }) {
  const materials = useMemo(() => {
    const make = (columns: number, rows: number) =>
      new THREE.MeshStandardMaterial({ map: gridTexture(PLACE_COLOUR[place], columns, rows), roughness: 0.6 })
    const long = place === 'ones' ? 1 : 10
    const wide = place === 'hundreds' ? 10 : 1
    // Box faces in order: right, left, top, bottom, front, back.
    const side = make(long, 1)
    const top = make(wide, long)
    const front = make(wide, 1)
    return [side, side, top, top, front, front]
  }, [place])
  return (
    <group position={[COLUMN[place], 0.02, BLOCKS_Z]}>
      {Array.from({ length: 9 }, (_, i) => <Block key={i} place={place} index={i} shown={i < count} materials={materials} />)}
    </group>
  )
}

function Slot({ place, empty }: { place: Place; empty: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    // An empty place breathes, to ask for a card.
    group.current?.scale.setScalar(empty && !still ? 1.03 + Math.sin(clock.elapsedTime * 3 + COLUMN[place]) * 0.035 : 1)
  })
  return (
    <group ref={group} position={[COLUMN[place], 0, SLOT_Z]}>
      <mesh position-y={0.02} receiveShadow>
        <boxGeometry args={[CARD.width + 0.34, 0.06, CARD.depth + 0.34]} />
        <meshStandardMaterial color={PLACE_COLOUR[place]} roughness={0.8} />
      </mesh>
      <mesh position-y={0.055} receiveShadow>
        <boxGeometry args={[CARD.width + 0.12, 0.02, CARD.depth + 0.12]} />
        <meshStandardMaterial color="#fff7e2" roughness={0.9} />
      </mesh>
    </group>
  )
}

interface SceneProps {
  cards: Card[]
  slots: Slots
  hint: Slots | null
  onPlace(card: Card, over: Place | null): void
}

export default function Scene({ cards, slots, hint, onPlace }: SceneProps) {
  const homes = useMemo(() => {
    const firstRow = Math.ceil(cards.length / 2)
    return cards.map((_, i) => {
      const row = i < firstRow ? 0 : 1
      const inRow = row ? cards.length - firstRow : firstRow
      const column = row ? i - firstRow : i
      return new THREE.Vector3((column - (inRow - 1) / 2) * 1.5, 0.09, 2.55 + row * 1.52)
    })
  }, [cards])

  const next = cards.findIndex((c) => slots[c.place] === null)
  return (
    <>
      {next >= 0 && <TapHere key={next} at={[homes[next].x, 0.4, homes[next].z + 0.2]} to={[COLUMN[cards[next].place], 0.4, SLOT_Z + 0.2]} />}
      {PLACES.map((place) => <Slot key={place} place={place} empty={slots[place] === null} />)}
      {PLACES.map((place) => <Blocks key={place} place={place} count={slots[place] ?? 0} />)}
      {cards.map((card, i) => (
        <CardMesh
          key={`${card.place}${card.digit}`} card={card} order={i} home={homes[i]} onPlace={onPlace}
          placed={slots[card.place] === card.digit} hinted={hint?.[card.place] === card.digit}
        />
      ))}
    </>
  )
}
