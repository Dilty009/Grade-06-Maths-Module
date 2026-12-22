import { L } from '../../lang'
import * as THREE from 'three'
import NameTag from '../../three/NameTag'
import Plate from '../../three/Plate'
import { useMemo } from 'react'
import { ball, sculpt } from '../../three/sculpt'
import Movers from '../../three/Movers'
import type { Place } from '../../three/Drops'
import type { Show } from './levels'

type Venn = Extract<Show, { kind: 'venn' }>
const ring = new THREE.TorusGeometry(2.1, 0.07, 10, 72)
const floor = new THREE.CircleGeometry(2.1, 60)
const token = sculpt([{ shape: ball, colour: '#fff3c9', at: [0, 0.16, 0], size: [0.42, 0.16, 0.42] }])
const SPOTS: Record<'left' | 'both' | 'right' | 'out', [number, number][]> = {
  left: [[-2.2, 0], [-2.2, 1.1]], both: [[0, -0.7], [0, 0.1], [0, 0.9], [0, 1.7]], right: [[1.9, -0.7], [2.5, 0.2], [1.9, 1], [2.5, 1.7], [1.7, 0.2]], out: [[-3.2, 3.6], [3.2, 3.6]],
}

/** Two overlapping circles. Each number goes where it belongs. */
export default function VennScene({ show: { number, gone, before }, closed }: { show: Venn; closed: boolean }) {
  const all = useMemo(() => {
    const used = { left: 0, both: 0, right: 0, out: 0 }
    const set = (gone ? [...before, { number, gone }] : before).map((b) => ({ number: b.number, at: SPOTS[b.gone][used[b.gone]++] }))
    return gone ? set : [...set, { number, at: [0, 3.9] as [number, number] }]
  }, [number, gone, before])
  const places = useMemo(() => all.map(({ at: [x, z] }): Place => [x, 0.06, z]), [all])
  if (closed) return null
  return (
    <>
      {[-1.25, 1.25].map((x) => (
        <group key={x} position={[x, 0, 0.5]} rotation-x={-Math.PI / 2}>
          <mesh geometry={ring} raycast={() => null}><meshLambertMaterial color={x < 0 ? '#2fae62' : '#2f73d0'} /></mesh>
          <mesh geometry={floor} position-z={x < 0 ? 0.02 : 0.03} raycast={() => null}><meshBasicMaterial color={x < 0 ? '#7ee0a3' : '#8cc0ff'} transparent opacity={0.45} depthWrite={false} /></mesh>
        </group>
      ))}
      <Movers shape={token} places={places} size={1} />
      {all.map(({ number: n, at: [x, z] }) => <Plate key={n} text={String(n)} colour="#fff3c9" ink="#12343b" width={0.56} height={0.44} position={[x, 0.42, z]} rotation-x={-1} />)}
      <NameTag lines={[L('5හි ගුණාකාර', 'Multiples of 5')]} colour="#1f7f45" ink="#fff" width={2.9} height={0.66} position={[-2, 0.5, -2.3]} rotation-x={-0.8} />
      <NameTag lines={[L('30හි සාධක', 'Factors of 30')]} colour="#2459a8" ink="#fff" width={2.9} height={0.66} position={[2, 0.5, -2.3]} rotation-x={-0.8} />
    </>
  )
}
