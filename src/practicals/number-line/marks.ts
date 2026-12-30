import { box, type Part } from '../../three/sculpt'
import { below } from './line'

/** A flat line on the table that seems to run straight down from a mark at `x`, from one depth to another. */
export function drop(x: number, z: number, from: number, to: number, y: number, wide: number, colour: string): Part {
  const [a, b] = [below(x, from), below(x, to)]
  return { shape: box, colour, at: [(a + b) / 2, y, z + (from + to) / 2], turn: [0, Math.atan2(b - a, to - from), 0], size: [wide, 0.02, Math.hypot(b - a, to - from)] }
}
