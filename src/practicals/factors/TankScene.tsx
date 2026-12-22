import { useMemo } from 'react'
import Drops, { type Place } from '../../three/Drops'
import Plate from '../../three/Plate'
import { box, rod, sculpt, type Part } from '../../three/sculpt'

const tank = sculpt([
  { shape: rod, colour: '#2b3037', at: [0, 0.75, 0], size: [0.72, 1.5, 0.72] }, ...[0.25, 0.6, 0.95, 1.3].map((y): Part => ({ shape: rod, colour: '#444c56', at: [0, y, 0], size: [0.76, 0.1, 0.76] })),
  { shape: rod, colour: '#2b3037', at: [0, 1.56, 0], size: [0.5, 0.14, 0.5] }, { shape: rod, colour: '#59636f', at: [0, 1.68, 0], size: [0.24, 0.12, 0.24] }, { shape: box, colour: '#2fa8d8', at: [0, 0.75, 0.73], size: [0.5, 0.36, 0.06] },
])

/** One tank, and then as many as it is filled in a day. */
export default function TankScene({ litres, times, closed }: { litres: number; times: number | null; closed: boolean }) {
  const size = 1.7 * Math.cbrt(litres / 1000)
  const places = useMemo(() => {
    const count = 1000 / litres
    const across = Math.min(4, count)
    const gap = Math.min(7 / across, size * 1.8)
    return Array.from({ length: count }, (_, i): Place => [((i % across) - (across - 1) / 2) * gap, 0, (count > 4 ? -0.6 : 0.4) + Math.floor(i / across) * gap])
  }, [litres, size])
  if (closed) return null
  return (
    <>
      <Drops shape={tank} places={places} count={times ?? 1} size={size} />
      <Plate text={times ? `${litres} × ${times} = 1000` : `${litres} l`} colour="#26406b" width={times ? 3.9 : 1.9} height={0.8} position={[0, 0.35, 4]} rotation-x={-0.8} />
    </>
  )
}
