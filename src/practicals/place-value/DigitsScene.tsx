import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useDrag } from '../../three/motion'
import TapHere from '../../three/TapHere'
import { paint, write } from '../../three/paint'
import { DIGITS } from './missions'

const PITCH = 1.44
const STEP_Z = -0.7
const TILE = { size: 1.12, height: 0.34 }
const TILE_COLOUR = ['#c2417c', '#2f9e5b', '#d9702f', '#2f73d0', '#7a4fb5']
const STEP_COLOUR = ['#d79e14', '#7a4fb5', '#2f9e5b', '#d9412f', '#2f73d0']

/** Bigger places stand on higher steps. */
const stepHeight = (place: number) => 0.12 + place * 0.13
const slotX = (slot: number, length: number) => (slot - (length - 1) / 2) * PITCH

const tileGeometry = new RoundedBoxGeometry(TILE.size, TILE.height, TILE.size, 3, 0.09)
const faceGeometry = new THREE.PlaneGeometry(TILE.size * 0.86, TILE.size * 0.86)

interface TileProps {
  tile: number
  home: THREE.Vector3
  length: number
  seated: boolean
  onTap(): void
  onDrop(slot: number | null): void
}

function Tile({ tile, home, length, seated, onTap, onDrop }: TileProps) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(
    () => paint(200, 200, (g) => {
      g.fillStyle = TILE_COLOUR[tile]
      g.fillRect(0, 0, 200, 200)
      g.fillStyle = '#fff'
      write(g, String(DIGITS[tile]), 100, 100, 190)
    }),
    [tile],
  )
  useEffect(() => () => texture.dispose(), [texture])
  const handlers = useDrag(group, {
    order: tile, colour: TILE_COLOUR[tile], seated,
    rest: (target) => void target.copy(home),
    onTap,
    onDrop: (x, z) => {
      const slot = Math.round(x / PITCH + (length - 1) / 2)
      onDrop(Math.abs(z - STEP_Z) < 1.5 && slot >= 0 && slot < length ? slot : null)
    },
  })
  return (
    <group ref={group}>
      <mesh geometry={tileGeometry} castShadow {...handlers}>
        <meshStandardMaterial color={TILE_COLOUR[tile]} roughness={0.5} />
      </mesh>
      <mesh geometry={faceGeometry} rotation-x={-Math.PI / 2} position-y={TILE.height / 2 + 0.005} raycast={() => null}>
        <meshStandardMaterial map={texture} roughness={0.5} />
      </mesh>
    </group>
  )
}

function Step({ slot, length }: { slot: number; length: number }) {
  const place = length - 1 - slot
  const height = stepHeight(place)
  const colour = STEP_COLOUR[4 - place]
  const label = useMemo(
    () => paint(260, 90, (g) => {
      g.fillStyle = colour
      g.fillRect(0, 0, 260, 90)
      g.fillStyle = '#fff'
      write(g, String(10 ** place).replace(/(\d)(?=(\d{3})+$)/g, '$1 '), 130, 45, 76)
    }),
    [place, colour],
  )
  useEffect(() => () => label.dispose(), [label])
  return (
    <group position={[slotX(slot, length), 0, STEP_Z]}>
      <mesh position-y={height / 2} castShadow receiveShadow>
        <boxGeometry args={[PITCH - 0.06, height, 2.1]} />
        <meshStandardMaterial color={colour} roughness={0.8} />
      </mesh>
      <mesh position={[0, height + 0.005, -0.24]} receiveShadow>
        <boxGeometry args={[TILE.size + 0.12, 0.012, TILE.size + 0.12]} />
        <meshStandardMaterial color="#fff7e2" roughness={0.9} />
      </mesh>
      <mesh position={[0, height + 0.008, 0.76]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.24, 0.43]} />
        <meshStandardMaterial map={label} roughness={0.8} />
      </mesh>
    </group>
  )
}

interface SceneProps {
  /** The tile in each slot, by its position in DIGITS. */
  slots: (number | null)[]
  /** The digit and the step that the hand shows. */
  show: { tile: number; slot: number } | null
  onTap(tile: number): void
  onMove(tile: number, slot: number | null): void
}

export default function DigitsScene({ slots, show, onTap, onMove }: SceneProps) {
  const length = slots.length
  const homes = useMemo(
    () => DIGITS.map((_, tile) => {
      const slot = slots.indexOf(tile)
      return slot < 0
        ? new THREE.Vector3((tile - (DIGITS.length - 1) / 2) * PITCH, TILE.height / 2 + 0.01, 2.35)
        : new THREE.Vector3(slotX(slot, length), stepHeight(length - 1 - slot) + TILE.height / 2 + 0.015, STEP_Z - 0.24)
    }),
    [slots, length],
  )
  return (
    <>
      {show && <TapHere key={show.tile} at={[homes[show.tile].x, 0.5, homes[show.tile].z + 0.15]} to={[slotX(show.slot, length), 0.8, STEP_Z]} />}
      {slots.map((_, slot) => <Step key={slot} slot={slot} length={length} />)}
      {DIGITS.map((digit, tile) => (
        <Tile
          key={digit} tile={tile} home={homes[tile]} length={length} seated={slots.includes(tile)}
          onTap={() => onTap(tile)} onDrop={(slot) => onMove(tile, slot)}
        />
      ))}
    </>
  )
}
