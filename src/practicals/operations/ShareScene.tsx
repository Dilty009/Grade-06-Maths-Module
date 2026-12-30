import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import TapHere from '../../three/TapHere'
import Swarm, { type Item } from '../../three/Swarm'
import { CROPS } from './goods'
import { pileOf, quotient, type Share, type Sharing } from './share'
import { COLUMN_COLOUR } from './text'

const PILE: [number, number, number] = [0, 1.1, -1.1]
const RIMS = ['#d8343c', '#2f73d0', '#2f9e5b', '#ee8a12', '#8a4fb5', '#1f9cc4', '#c2257f', '#8a6d1f', '#4a5661', '#d9702f', '#3f7f2f', '#5a5fd0']

function plan(sharing: Sharing) {
  const { friends } = sharing
  const across = friends > 12 ? 5 : friends > 6 ? 6 : friends
  const down = Math.ceil(friends / across)
  const wide = 7.6 / across
  const deep = [2.6, 1.75, 1.3][down - 1]
  const front = [2.9, 1.75, 1.0][down - 1]
  const columns = Math.max(3, Math.min(5, Math.floor((wide - 0.2) / 0.38)))
  // As many seats as the digits of the answer need.
  const most = [...String(quotient(sharing))].reduce((sum, d) => sum + Number(d), 0)
  const rows = Math.max(2, Math.ceil(most / columns))
  return {
    wide: wide - 0.14, deep: deep - 0.14, size: Math.min(0.78, ((deep - 0.3) / rows) / 0.4),
    basket: (friend: number): [number, number] => [((friend % across) - (across - 1) / 2) * wide, front + Math.floor(friend / across) * deep],
    seat(friend: number, slot: number): [number, number, number] {
      const [x, z] = this.basket(friend)
      return [x + ((slot % columns) - (columns - 1) / 2) * ((wide - 0.34) / columns), 0.1, z + (Math.floor(slot / columns) - (rows - 1) / 2) * ((deep - 0.4) / rows)]
    },
  }
}
type Plan = ReturnType<typeof plan>

function itemsOf(share: Share, layout: Plan): Item[] {
  const size = pileOf(share).length
  const across = size > 48 ? 22 : size > 24 ? 12 : size > 10 ? 10 : Math.max(size, 1)
  const wide = Math.min(0.62, 7 / across)
  return share.lots.map((lot) => {
    const row = Math.floor(lot.slot / across)
    const inPile: [number, number, number] = lot.place === share.place || share.place < 0
      ? [((lot.slot % across) - (across - 1) / 2) * wide, 0.08, -1.75 + row * 0.55]
      // The next places wait at the back, on the right.
      : [3.5 - (lot.slot % 9) * 0.32, 0.08, -2.55 + (share.place - lot.place - 1) * 0.02]
    return {
      id: lot.id, kind: lot.place,
      size: lot.state === 'given' ? layout.size : lot.place === share.place || share.place < 0 ? Math.min(1.15, wide / 0.4) : 0.7,
      at: lot.state === 'given' ? layout.seat(lot.friend!, lot.slot) : lot.state === 'opened' ? PILE : inPile,
      leaving: lot.state === 'opened',
      ...(lot.fresh ? { from: PILE, wait: 0.4, spark: lot.slot === 0 ? COLUMN_COLOUR[lot.place] : undefined } : { wait: 0.3 + lot.id * 0.05 }),
      // Dealt out one by one, friend after friend.
      pause: lot.state === 'given' ? lot.friend! * 0.07 + (lot.slot % 4) * 0.12 : 0,
    }
  })
}

/** A cloth with a woven rim, one for each friend. */
function Basket({ at, wide, deep, colour }: { at: [number, number]; wide: number; deep: number; colour: string }) {
  const shape = useMemo(() => sculpt([
    { shape: box, colour: '#f6dfb0', at: [0, 0.03, 0], size: [wide, 0.06, deep] },
    ...[-1, 1].flatMap((s): Part[] => [
      { shape: rod, colour, at: [0, 0.1, (s * deep) / 2], turn: [0, 0, Math.PI / 2], size: [0.07, wide, 0.07] },
      { shape: rod, colour, at: [(s * wide) / 2, 0.1, 0], turn: [Math.PI / 2, 0, 0], size: [0.07, deep, 0.07] },
      { shape: ball, colour, at: [(s * wide) / 2, 0.1, deep / 2], size: 0.1 }, { shape: ball, colour, at: [(s * wide) / 2, 0.1, -deep / 2], size: 0.1 },
    ]),
  ]), [wide, deep, colour])
  return <mesh geometry={shape} material={smooth} position={[at[0], 0, at[1]]} castShadow receiveShadow />
}

/** `ready` marks the pile when it is the thing to press. */
export default function ShareScene({ share, ready, onOpen }: { share: Share; ready: boolean; onOpen(): void }) {
  const { sharing } = share
  const layout = useMemo(() => plan(sharing), [sharing])
  const items = useMemo(() => itemsOf(share, layout), [share, layout])
  const glow = useRef<THREE.MeshLambertMaterial>(null)
  useFrame(({ clock }) => {
    if (!glow.current) return
    const beat = ready && !still ? 0.5 + Math.sin(clock.elapsedTime * 5) * 0.5 : ready ? 1 : 0
    glow.current.color.set('#fff6df').lerp(new THREE.Color('#ffc93c'), beat)
  })
  return (
    <>
      <mesh
        position={[0, 0.03, -1.05]} receiveShadow
        onClick={(e) => { if (e.delta < 9) onOpen() }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <boxGeometry args={[7.6, 0.06, 2.35]} /><meshLambertMaterial ref={glow} color="#fff6df" />
      </mesh>
      {Array.from({ length: sharing.friends }, (_, i) => <Basket key={i} at={layout.basket(i)} wide={layout.wide} deep={layout.deep} colour={RIMS[i % RIMS.length]} />)}
      {ready && <TapHere at={[0, 0.5, -1.1]} />}
      <Swarm shapes={CROPS[sharing.crop]} items={items} most={100} />
    </>
  )
}
