/** Magic squares, pages 3 to 6. Cells are counted along the rows, from 0. */
export interface Board {
  /** The part under which it is saved. */
  id: string
  size: 3 | 4 | 5
  target: number
  /** The numbers to use, each once. */
  stones: number[]
  given: (number | null)[]
  page: string
}
const upTo = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const blank = (n: number) => Array<null>(n).fill(null)
const four = (id: string, rows: number[][]): Board => ({ id, size: 4, target: 34, stones: upTo(1, 16), given: rows.flat().map((n) => n || null), page: '5' })

export const SMALL: Board[] = [
  { id: '1', size: 3, target: 15, stones: upTo(1, 9), given: [null, null, null, null, 5, null, null, null, null], page: '2-3' },
  { id: '2', size: 3, target: 42, stones: upTo(10, 18), given: blank(9), page: '4' },
]
export const LARGE: Board[] = [
  four('2', [[13, 0, 0, 12], [2, 0, 0, 7], [0, 0, 4, 0], [0, 0, 15, 1]]), four('3', [[0, 3, 0, 5], [15, 6, 9, 0], [0, 0, 0, 0], [0, 0, 2, 0]]),
  four('4', [[3, 16, 0, 10], [0, 9, 0, 0], [12, 0, 14, 0], [0, 2, 0, 0]]), four('5', [[10, 3, 0, 0], [15, 0, 0, 0], [0, 12, 0, 14], [0, 13, 0, 0]]),
  four('6', [[2, 0, 9, 0], [0, 0, 0, 0], [0, 0, 15, 0], [0, 14, 4, 5]]), four('7', [[0, 0, 0, 12], [8, 11, 0, 13], [0, 0, 0, 0], [15, 0, 9, 0]]),
  { id: '8', size: 5, target: 65, stones: upTo(1, 25), given: blank(25), page: '6' },
]
/** The finished square of page 4, in which more squares of 34 hide. */
export const HIDING = [7, 12, 1, 14, 2, 13, 8, 11, 16, 3, 10, 5, 9, 6, 15, 4]

export interface Line { kind: 'row' | 'column' | 'down' | 'up' | 'block'; /** Which row, column or block. */ index: number; cells: number[] }
const linesOf = new Map<number, Line[]>()
/** Every line that needs the target: rows, columns, both diagonals, and in a square of 16 the four blocks. */
export function lines(size: number): Line[] {
  let all = linesOf.get(size)
  if (all) return all
  const n = upTo(0, size - 1)
  all = [
    ...n.map((r): Line => ({ kind: 'row', index: r, cells: n.map((c) => r * size + c) })), ...n.map((c): Line => ({ kind: 'column', index: c, cells: n.map((r) => r * size + c) })),
    { kind: 'down', index: 0, cells: n.map((i) => i * size + i) }, { kind: 'up', index: 0, cells: n.map((i) => (size - 1 - i) * size + i) },
    ...(size === 4 ? [0, 2, 8, 10].map((at, index): Line => ({ kind: 'block', index, cells: [at, at + 1, at + 4, at + 5] })) : []),
  ]
  linesOf.set(size, all)
  return all
}
export type Filled = (number | null)[]
export const sumOf = (cells: number[], filled: Filled) => cells.reduce((sum, c) => sum + (filled[c] ?? 0), 0)
export const isFull = (cells: number[], filled: Filled) => cells.every((c) => filled[c] !== null)
export const lineDone = (line: Line, filled: Filled, target: number) => isFull(line.cells, filled) && sumOf(line.cells, filled) === target
export const isSolved = ({ size, target }: Board, filled: Filled) => lines(size).every((l) => lineDone(l, filled, target))

/** A square turned and mirrored in all eight ways. */
function turned(square: number[], size: number) {
  const turn = (s: number[]) => s.map((_, i) => s[(size - 1 - (i % size)) * size + Math.floor(i / size)])
  const mirror = (s: number[]) => s.map((_, i) => s[Math.floor(i / size) * size + (size - 1 - (i % size))])
  const all = [square]
  for (let i = 0; i < 3; i++) all.push(turn(all[i]))
  return [...all, ...all.map(mirror)]
}
/** The staircase way for squares with an odd side: 1 in the middle of the top row, then always up and to the right. */
function staircase(size: number) {
  const square = Array<number>(size * size).fill(0)
  let [r, c] = [0, (size - 1) / 2]
  for (let n = 1; n <= size * size; n++) {
    square[r * size + c] = n
    const [up, right] = [(r + size - 1) % size, (c + 1) % size]
    if (square[up * size + right]) r = (r + 1) % size
    else [r, c] = [up, right]
  }
  return square
}
function search({ size, target, stones, given }: Board): number[] {
  const filled: Filled = [...given]
  const all = lines(size)
  const through = given.map((_, i) => all.filter((l) => l.cells.includes(i)))
  const fits = (cell: number) => through[cell].every((l) => { const sum = sumOf(l.cells, filled); return isFull(l.cells, filled) ? sum === target : sum < target })
  const fill = (): boolean => {
    let best = -1, most = -1
    filled.forEach((n, i) => {
      if (n !== null) return
      const known = Math.max(...through[i].map((l) => l.cells.filter((c) => filled[c] !== null).length))
      if (known > most) [best, most] = [i, known]
    })
    if (best < 0) return true
    for (const stone of stones) {
      if (filled.includes(stone)) continue
      filled[best] = stone
      if (fits(best) && fill()) return true
      filled[best] = null
    }
    return false
  }
  fill()
  return filled as number[]
}
const found = new Map<Board, number[][]>()
/** Finished squares to lead a child to. The squares of 34 have one each; for the others there are more ways than these. */
export function solutions(board: Board) {
  let all = found.get(board)
  if (!all) {
    const from = board.stones[0] - 1
    all = board.size === 4 ? [search(board)] : turned(staircase(board.size).map((n) => n + from), board.size).filter((s) => board.given.every((g, i) => g === null || g === s[i]))
    found.set(board, all)
  }
  return all
}

export type Hint =
  /** One number is missing in this line, and the child can work it out. */
  | { kind: 'think'; line: Line; have: number; cell: number }
  | { kind: 'place'; cell: number; stone: number }
export function hintFor(board: Board, filled: Filled, thought: boolean): Hint | null {
  const score = (s: number[]) => s.filter((n, i) => filled[i] === n).length
  const goal = solutions(board).reduce((a, b) => (score(b) > score(a) ? b : a))
  const good = (cell: number) => filled[cell] === goal[cell]
  if (!thought) {
    for (const line of lines(board.size)) {
      const open = line.cells.filter((c) => filled[c] === null)
      if (open.length === 1 && line.cells.every((c) => c === open[0] || good(c))) return { kind: 'think', line, have: sumOf(line.cells, filled), cell: open[0] }
    }
  }
  const empty = goal.map((_, i) => i).filter((i) => filled[i] === null)
  // First where most is known, so that the child can go on alone. With no room left, a wrong stone is changed.
  const known = (cell: number) => Math.max(...lines(board.size).filter((l) => l.cells.includes(cell)).map((l) => l.cells.filter(good).length))
  const cell = empty.sort((a, b) => known(b) - known(a))[0] ?? goal.findIndex((_, i) => !good(i))
  return cell === undefined || cell < 0 ? null : { kind: 'place', cell, stone: goal[cell] }
}
/** Puts a stone on a cell. It leaves the place where it was; a stone already there goes back, or changes places with it. */
export function put(filled: Filled, stone: number, cell: number | null): Filled {
  const next = [...filled]
  const from = next.indexOf(stone)
  if (from >= 0) next[from] = cell === null ? null : next[cell]
  if (cell !== null) next[cell] = stone
  return next
}

export type Find = 'found' | 'again' | 'coloured' | 'loose' | 'not'
/** Four chosen cells of the finished square: do they make a block, and is its sum 34? */
export function judge(cells: number[], before: string[]): Find {
  const [a, b, c, d] = [...cells].sort((x, y) => x - y)
  if (cells.reduce((sum, i) => sum + HIDING[i], 0) !== 34) return 'not'
  if (!(b === a + 1 && c === a + 4 && d === a + 5 && a % 4 < 3)) return 'loose'
  if ([0, 2, 8, 10].includes(a)) return 'coloured'
  return before.includes(String(a)) ? 'again' : 'found'
}
