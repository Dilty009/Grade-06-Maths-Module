import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { glide, useDrag } from '../../three/motion'
import { World } from '../../three/World'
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

function digitTexture(digit: number, colour: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 230
  canvas.height = 280
  const g = canvas.getContext('2d')!
  g.fillStyle = colour
  g.fillRect(0, 0, 230, 280)
  g.strokeStyle = 'rgba(255,255,255,.75)'
  g.lineWidth = 7
  g.beginPath()
  g.roundRect(17, 17, 196, 246, 22)
  g.stroke()
  g.fillStyle = '#fff'
  g.font = '700 200px "Gemunu Libre", "Trebuchet MS", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const box = g.measureText(String(digit))
  g.fillText(String(digit), 115, 140 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Grid lines so a plate reads as 10 × 10 cubes and a rod as 10 cubes. */
function gridTexture(colour: string, columns: number, rows: number) {
  const cell = 26
  const canvas = document.createElement('canvas')
  canvas.width = columns * cell
  canvas.height = rows * cell
  const g = canvas.getContext('2d')!
  g.fillStyle = colour
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.strokeStyle = 'rgba(255,255,255,.72)'
  g.lineWidth = 2.5
  for (let x = 0; x < columns; x++) for (let y = 0; y < rows; y++) g.strokeRect(x * cell, y * cell, cell, cell)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

interface CardProps {
  card: Card
  home: THREE.Vector3
  placed: boolean
  hinted: boolean
  onPlace(card: Card, over: Place | null): void
}

const cardGeometry = new RoundedBoxGeometry(CARD.width, CARD.height, CARD.depth, 3, 0.06)
const faceGeometry = new THREE.PlaneGeometry(CARD.width - 0.08, CARD.depth - 0.08)

function CardMesh({ card, home, placed, hinted, onPlace }: CardProps) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(() => digitTexture(card.digit, PLACE_COLOUR[card.place]), [card])
  useEffect(() => () => texture.dispose(), [texture])

  const handlers = useDrag(
    group,
    (target) => {
      if (placed) target.set(COLUMN[card.place], 0.16, SLOT_Z)
      else target.copy(home)
      if (hinted && !placed) target.y += 0.35
    },
    // A tap sends the card to its own place. A drag must reach the right place itself.
    () => onPlace(card, card.place),
    (x, z) => {
      const over = Math.abs(z - SLOT_Z) < 1.25 ? PLACES.find((p) => Math.abs(x - COLUMN[p]) < 1.15) : undefined
      onPlace(card, over ?? null)
    },
  )

  return (
    <group ref={group} position={home}>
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

function Block({ place, index, materials }: { place: Place; index: number; materials: THREE.Material[] }) {
  const mesh = useRef<THREE.Mesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  const target = useMemo(() => new THREE.Vector3(...blockPosition(place, index)), [place, index])
  useFrame((_, delta) => {
    if (mesh.current) glide(mesh.current, target, delta, invalidate)
  })
  const geometry = place === 'hundreds' ? plateGeometry : place === 'tens' ? rodGeometry : cubeGeometry
  return (
    <mesh
      ref={mesh} geometry={geometry} material={materials} castShadow receiveShadow
      position={[target.x, target.y + 1.6 + index * 0.35, target.z]}
    />
  )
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
      {Array.from({ length: count }, (_, i) => <Block key={i} place={place} index={i} materials={materials} />)}
    </group>
  )
}

function Slot({ place }: { place: Place }) {
  return (
    <group position={[COLUMN[place], 0, SLOT_Z]}>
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

  return (
    <World>
      {PLACES.map((place) => <Slot key={place} place={place} />)}
      {PLACES.map((place) => <Blocks key={place} place={place} count={slots[place] ?? 0} />)}
      {cards.map((card, i) => (
        <CardMesh
          key={`${card.place}${card.digit}`} card={card} home={homes[i]} onPlace={onPlace}
          placed={slots[card.place] === card.digit} hinted={hint?.[card.place] === card.digit}
        />
      ))}
    </World>
  )
}
