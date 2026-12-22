import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import DigitTile from '../../three/DigitTile'
import Plate from '../../three/Plate'
import { box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import Arrive from '../angles/Arrive'

const slot = new RoundedBoxGeometry(0.72, 0.08, 0.86, 3, 0.04)
const empty = new THREE.MeshLambertMaterial({ color: '#fff3dc' })
const COLOURS = ['#c2304f', '#2f73d0', '#2f9e4f']

/** A page of a wall calendar: a red band, two rings and rows of days. */
const calendar = sculpt([
  { shape: box, colour: '#fffdf6', at: [0, 0.1, 0.35], size: [4.6, 0.2, 4.1] }, { shape: box, colour: '#d8343c', at: [0, 0.13, -1.35], size: [4.6, 0.22, 0.85] },
  ...[-1.2, 1.2].map((x): Part => ({ shape: rod, colour: '#55606b', at: [x, 0.3, -1.6], size: [0.12, 0.3, 0.12] })),
  ...Array.from({ length: 35 }, (_, i): Part => ({ shape: box, colour: i % 7 === 6 ? '#f7a8a0' : '#cfe6ee', at: [((i % 7) - 3) * 0.6, 0.205, -0.45 + Math.floor(i / 7) * 0.62], size: [0.48, 0.02, 0.48] })),
])

/** A calendar, and below it the date in standard form, tile by tile. */
export default function DateScene({ tiles, shown, day, closed }: { tiles: string; shown: string; day: number | null; closed: boolean }) {
  const places = useMemo(() => {
    const marks = [...tiles].map((c) => (/\d/.test(c) ? 0.74 : 0.42))
    const wide = marks.reduce((a, b) => a + b, 0)
    let x = -wide / 2
    let group = 0
    return [...tiles].map((char, i) => {
      x += marks[i]
      if (/\D/.test(char)) group++
      return { char, x: x - marks[i] / 2, colour: COLOURS[group % 3], digit: /\d/.test(char) }
    })
  }, [tiles])
  if (closed) return null
  const spot = day === null ? null : day - 1
  return (
    <>
      <Arrive><mesh geometry={calendar} material={smooth} castShadow receiveShadow raycast={() => null} /></Arrive>
      {spot !== null && <Plate text={String(day)} colour="#ffc93c" ink="#12343b" width={0.54} height={0.54} position={[((spot % 7) - 3) * 0.6, 0.23, -0.45 + Math.floor(spot / 7) * 0.62]} rotation-x={-Math.PI / 2} />}
      {places.map(({ char, x, colour, digit }, i) => (digit ? (
        <group key={i}>
          <mesh geometry={slot} material={empty} position={[x, 0.04, 3.75]} receiveShadow raycast={() => null} />
          {i < shown.length && <DigitTile digit={Number(char)} colour={colour} from={[0, 2, -2.6]} at={[x, 0.18, 3.75]} size={0.68} />}
        </group>
      ) : <Plate key={i} text={char} colour="#ebbc7e" ink="#12343b" width={0.4} height={0.7} position={[x, 0.03, 3.75]} rotation-x={-Math.PI / 2} />))}
    </>
  )
}
