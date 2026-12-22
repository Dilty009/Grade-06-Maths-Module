import type { Place } from '../three/Drops'
import type { Thing } from '../three/things'

export interface Heap {
  kind: 'heap'
  thing: Thing
  n: number
  /** Laid in this many rows, or put on this many plates. Neither is a loose heap. */
  rows?: number
  plates?: number
  /** Or in columns of these lengths, in rows of 1, 2, 3… like a triangle, or as pipes piled up on a bottom row of this many. */
  columns?: number[]
  triangle?: number
  pile?: number
  sign?: string
}
const [WIDE, DEEP, MID] = [7, 5, 0.4]
/** Seeds of a sunflower: any number fills a round space evenly. */
const swirl = (i: number, gap: number): [number, number] => [Math.cos(i * 2.4) * Math.sqrt(i + 0.3) * gap, Math.sin(i * 2.4) * Math.sqrt(i + 0.3) * gap]

export function layout({ n, rows, plates, columns, triangle, pile }: Heap) {
  const discs: { at: Place; size: number; rest: boolean }[] = []
  if (columns) {
    const gap = Math.min(WIDE / columns.length, DEEP / Math.max(...columns), 0.95)
    const front = MID + (Math.max(...columns) * gap) / 2
    return { places: columns.flatMap((count, c) => Array.from({ length: count }, (_, i): Place => [(c - (columns.length - 1) / 2) * gap, 0.02, front - (i + 0.5) * gap])), size: gap * 0.9, discs, rest: 0 }
  }
  if (triangle || pile) {
    const wide = (triangle ?? pile)!
    const gap = Math.min(DEEP / wide, 1)
    const places = Array.from({ length: wide }, (_, r) => Array.from({ length: r + 1 }, (_, i): Place => {
      const x = (i - r / 2) * gap
      return pile ? [x, (wide - 1 - r) * gap * 0.84, 1.6] : [x, 0.02, MID + (r - (wide - 1) / 2) * gap]
    })).flat()
    // Pipes come bottom row first.
    return { places: pile ? places.reverse() : places, size: gap * (pile ? 1.05 : 0.9), discs, rest: 0 }
  }
  if (rows) {
    const across = Math.floor(n / rows)
    const rest = n - across * rows
    const deep = rows + (rest ? 1.4 : 0)
    const gap = Math.min(WIDE / Math.max(across, rest, 1), DEEP / deep, 1.15)
    const top = MID - ((deep - 1) * gap) / 2
    // Many short rows are turned, so that they fill the width of the table.
    if (rows > across && rows > 6) {
      const wide = rest ? across + 1.4 : across
      const step = Math.min(WIDE / rows, DEEP / wide, 1.15)
      const back = MID - ((wide - 1) * step) / 2
      const places = Array.from({ length: n }, (_, i): Place => [((i < across * rows ? i % rows : i - across * rows + (rows - rest) / 2) - (rows - 1) / 2) * step, 0.02, back + (i < across * rows ? Math.floor(i / rows) : across + 0.4) * step])
      return { places, size: step * 0.92, discs, rest }
    }
    const places = Array.from({ length: n }, (_, i): Place => {
      if (i >= across * rows) return [(i - across * rows - (rest - 1) / 2) * gap, 0.02, top + (rows + 0.4) * gap]
      return [((i % across) - (across - 1) / 2) * gap, 0.02, top + Math.floor(i / across) * gap]
    })
    return { places, size: gap * 0.92, discs, rest }
  }
  if (plates) {
    const each = Math.floor(n / plates)
    const rest = n - each * plates
    const spots = plates + (rest ? 1 : 0)
    let across = 1
    while (Math.ceil(spots / across) * (WIDE / across) > DEEP + 0.6 && across < spots) across++
    const down = Math.ceil(spots / across)
    const cell = Math.min(WIDE / across, (DEEP + 0.6) / down, 2.6)
    const centre = (k: number): [number, number] => {
      const row = Math.floor(k / across)
      const inRow = row === down - 1 ? spots - row * across : across
      return [((k % across) - (inRow - 1) / 2) * cell, MID + (row - (down - 1) / 2) * cell]
    }
    const gap = Math.min((cell * 0.4) / Math.sqrt(Math.max(each, rest) + 0.5), cell * 0.3)
    for (let k = 0; k < spots; k++) discs.push({ at: [centre(k)[0], 0.04, centre(k)[1]], size: cell * 0.47, rest: k === plates })
    const places = Array.from({ length: n }, (_, i): Place => {
      const k = i < each * plates ? i % plates : plates
      const inside = k < plates ? Math.floor(i / plates) : i - each * plates
      const [x, z] = centre(k)
      const alone = (k < plates ? each : rest) === 1
      const [dx, dz] = alone ? [0, 0] : swirl(inside, gap)
      return [x + dx, 0.09, z + dz]
    })
    return { places, size: Math.min(gap * 1.65, cell * 0.5), discs, rest }
  }
  const gap = Math.min(0.62, 2.5 / Math.sqrt(n))
  return { places: Array.from({ length: n }, (_, i): Place => { const [x, z] = swirl(i, gap); return [x * 1.2, 0.02, MID + z] }), size: gap * 1.6, discs, rest: 0 }
}
