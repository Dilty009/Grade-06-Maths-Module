import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import DigitTile from '../../three/DigitTile'
import { paint, write } from '../../three/paint'
import Swarm, { type Item } from '../../three/Swarm'
import { handTip } from '../../three/world'
import { GOODS, MONEY } from './goods'
import { CARRIED, countIn, type Farm, type Piece } from './harvest'
import { COLUMN_COLOUR } from './text'

const WIDTH = 7.5
const ROW = 0.58
const TRAY = { from: -2.05, to: 3.2 }
const ANSWER_Z = 4.05
const MOST = 48

function plan(columns: number) {
  const pitch = WIDTH / columns
  const gap = Math.min(0.58, (pitch - 0.14) / 3)
  return {
    pitch, size: Math.min(gap / 0.48, 1.2),
    x: (place: number) => ((columns - 1) / 2 - place) * pitch,
    home(piece: Piece): [number, number, number] {
      const carried = piece.slot === CARRIED
      const row = carried ? -1 : Math.floor(piece.slot / 3)
      return [this.x(piece.place) + (carried ? 0 : (piece.slot % 3) - 1) * gap, 0.08, -1.05 + row * ROW + (row > 2 ? 0.25 : 0)]
    },
  }
}
type Plan = ReturnType<typeof plan>

function itemsOf(farm: Farm, layout: Plan): Item[] {
  const full = farm.job.sign === '+' && countIn(farm, farm.column) > 9
  const middle = (tray: number): [number, number, number] => [layout.x(tray), 1.2, 0.4]
  return farm.pieces.map((piece) => ({
    id: piece.id, kind: piece.place, size: layout.size,
    at: piece.state === 'here' ? layout.home(piece) : piece.state === 'packed' ? middle(piece.tray!) : [handTip.x, handTip.y, handTip.z],
    leaving: piece.state !== 'here',
    // Ten or more are restless until they are packed.
    restless: full && piece.state === 'here' && piece.place === farm.column,
    ...(piece.tray === undefined ? { wait: 0.3 + piece.id * 0.022 } : { from: middle(piece.tray), wait: 0.42 }),
    spark: piece.slot === CARRIED || piece.slot === 9 ? COLUMN_COLOUR[piece.place] : undefined,
  }))
}

function Tray({ place, layout, active, onTouch }: { place: number; layout: Plan; active: boolean; onTouch(): void }) {
  const group = useRef<THREE.Group>(null)
  const arrow = useRef<THREE.Mesh>(null)
  const inside = useRef<THREE.MeshLambertMaterial>(null)
  const wide = layout.pitch - 0.1
  const colour = COLUMN_COLOUR[place]
  const label = useMemo(() => paint(300, 100, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 300, 100)
    g.fillStyle = '#fff'
    write(g, String(10 ** place).replace(/(\d)(?=(\d{3})+$)/g, '$1 '), 150, 50, place > 4 ? 74 : 84)
  }), [place, colour])
  useEffect(() => () => label.dispose(), [label])
  const shape = useMemo(() => new RoundedBoxGeometry(wide, 0.08, TRAY.to - TRAY.from, 2, 0.04), [wide])
  useEffect(() => () => shape.dispose(), [shape])
  const lit = useMemo(() => ({ on: new THREE.Color('#fff0b3'), off: new THREE.Color('#fff9ea') }), [])
  useFrame(({ clock }) => {
    inside.current?.color.lerp(active ? lit.on : lit.off, 0.15)
    if (arrow.current) arrow.current.position.z = TRAY.to + 0.55 + (still ? 0 : Math.abs(Math.sin(clock.elapsedTime * 4)) * 0.25)
  })
  return (
    <group
      ref={group} position={[layout.x(place), 0, 0]}
      onClick={(e) => { if (e.delta < 9) onTouch() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <mesh geometry={shape} position={[0, 0.02, (TRAY.from + TRAY.to) / 2]} receiveShadow castShadow><meshLambertMaterial color={colour} /></mesh>
      <mesh position={[0, 0.062, (TRAY.from + TRAY.to) / 2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[wide - 0.1, TRAY.to - TRAY.from - 0.1]} /><meshLambertMaterial ref={inside} color="#fff9ea" />
      </mesh>
      <mesh position={[0, 0.24, TRAY.from - 0.22]} rotation-x={-0.95}>
        <planeGeometry args={[Math.min(wide, 1.35), Math.min(wide, 1.35) / 3]} /><meshLambertMaterial map={label} />
      </mesh>
      {active && <mesh ref={arrow} position={[0, 0.3, TRAY.to + 0.55]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.26, 0.5, 4]} /><meshBasicMaterial color="#ff8a1f" /></mesh>}
    </group>
  )
}

export default function HarvestScene({ farm, onTouch }: { farm: Farm; onTouch(place: number): void }) {
  const layout = useMemo(() => plan(farm.columns), [farm.columns])
  const items = useMemo(() => itemsOf(farm, layout), [farm, layout])
  return (
    <>
      {Array.from({ length: farm.columns }, (_, place) => (
        <Tray key={place} place={place} layout={layout} active={place === farm.column} onTouch={() => onTouch(place)} />
      ))}
      <Swarm shapes={farm.job.money ? MONEY : GOODS} items={items} most={MOST} />
      {farm.digits.map((digit, place) => (
        <DigitTile
          key={place} digit={digit} colour={COLUMN_COLOUR[place]} size={Math.min(0.95, layout.pitch * 0.8)}
          from={[layout.x(place), 3.4, ANSWER_Z]} at={[layout.x(place), 0.14, ANSWER_Z]}
        />
      ))}
    </>
  )
}
