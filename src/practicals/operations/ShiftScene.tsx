import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import DigitTile from '../../three/DigitTile'
import Plate from '../../three/Plate'
import { box, rod, sculpt, smooth } from '../../three/sculpt'
import { spaced } from '../place-value/zones'
import { PLACES_SHOWN } from './shift'

export interface Tile { id: number; digit: number; place: number; nought: boolean }

const PITCH = 7.6 / PLACES_SHOWN
const LANE_Z = -0.7
const COLOURS = ['#2563c9', '#2563c9', '#2563c9', '#d8343c', '#d8343c', '#d8343c', '#1f9350']
const laneX = (place: number) => ((PLACES_SHOWN - 1) / 2 - place) * PITCH

const belt = sculpt([
  { shape: box, colour: '#4a5661', at: [0, 0.05, LANE_Z], size: [7.8, 0.14, 1.5] },
  ...Array.from({ length: PLACES_SHOWN }, (_, place) => ({ shape: box, colour: '#fff7e2', at: [laneX(place), 0.125, LANE_Z] as [number, number, number], size: [PITCH - 0.1, 0.02, 1.3] as [number, number, number] })),
  ...[-0.85, 0.85].map((z) => ({ shape: rod, colour: '#ffc93c', at: [0, 0.12, LANE_Z + z] as [number, number, number], turn: [0, 0, Math.PI / 2] as [number, number, number], size: [0.11, 7.8, 0.11] as [number, number, number] })),
])
const cap = new THREE.CylinderGeometry(0.95, 1.05, 0.4, 40)
const base = new THREE.CylinderGeometry(1.2, 1.25, 0.16, 40)

/** A big round button that goes down when it is pressed. */
function Push({ x, text, colour, locked, onPress }: { x: number; text: string; colour: string; locked: boolean; onPress(): void }) {
  const group = useRef<THREE.Group>(null)
  const down = useRef(0)
  useFrame(({ clock }, delta) => {
    down.current = Math.max(0, down.current - Math.min(delta, 0.05) * 4)
    if (group.current) group.current.position.y = 0.3 - Math.sin(down.current * Math.PI) * 0.24 + (still || locked ? 0 : Math.sin(clock.elapsedTime * 3 + x) * 0.02)
  })
  return (
    <group
      position={[x, 0, 2.9]}
      onClick={(e) => {
        if (e.delta > 12 || locked) return
        down.current = 1
        onPress()
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <mesh geometry={base} position-y={0.08} castShadow receiveShadow><meshLambertMaterial color="#4a5661" /></mesh>
      <group ref={group}>
        <mesh geometry={cap} castShadow><meshLambertMaterial color={colour} /></mesh>
        <Plate text={text} colour={colour} width={1.3} height={0.72} position={[0, 0.21, 0]} rotation-x={-Math.PI / 2} />
      </group>
    </group>
  )
}

export default function ShiftScene({ tiles, locked, onTurn }: { tiles: Tile[]; locked: boolean; onTurn(op: '×' | '÷'): void }) {
  return (
    <>
      <mesh geometry={belt} material={smooth} castShadow receiveShadow />
      {COLOURS.map((colour, place) => (
        <Plate key={place} text={spaced(10 ** place)} colour={colour} width={PITCH - 0.08} height={0.42} position={[laneX(place), 0.2, -2.05]} rotation-x={-0.95} />
      ))}
      {tiles.map((tile) => (
        <DigitTile
          key={tile.id} digit={tile.digit} colour={tile.nought ? '#ee8a12' : COLOURS[Math.max(tile.place, 0)]} size={PITCH * 0.86}
          from={[laneX(tile.place), 4 + tile.place * 0.4, LANE_Z]}
          at={tile.place < 0 ? [laneX(-1) + 0.6, -4, LANE_Z + 0.6] : [laneX(tile.place), 0.27, LANE_Z]}
        />
      ))}
      <Push x={-1.75} text="×10" colour="#2f9e5b" locked={locked} onPress={() => onTurn('×')} />
      <Push x={1.75} text="÷10" colour="#d9412f" locked={locked} onPress={() => onTurn('÷')} />
    </>
  )
}
