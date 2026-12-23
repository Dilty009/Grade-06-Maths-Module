/**
 * Squares down to zero, pages 15 and 16. Four numbers stand at the corners of the smallest square. The difference of two
 * neighbours goes to the corner between them on the next square, until all four are 0.
 */
export type Row = (number | null)[]
export interface Start { /** The part under which it is saved. */ id: string; numbers: number[]; /** Corners of the second square that the book has filled in. */ given: number[]; page: string }
const set = (id: string, numbers: number[], page = '16', given: number[] = []): Start => ({ id, numbers, given, page })
/** Clockwise from the top. */
export const STARTS: Start[] = [
  set('1', [74, 28, 17, 36], '15', [0, 3]), set('2', [95, 12, 87, 19], '15'),
  set('3', [57, 75, 30, 12]), set('4', [27, 35, 83, 64]), set('5', [35, 52, 89, 18]), set('6', [97, 12, 85, 35]), set('7', [75, 57, 30, 12]),
]
/** The part in which the child thinks of four numbers. */
export const OWN = '8'
/** Page 16 asks for more squares than this. */
export const MANY = 5

const EMPTY: Row = [null, null, null, null]
export const isFull = (row: Row) => row.every((n) => n !== null)
export const isZero = (row: Row) => row.every((n) => n === 0)
/** The two neighbours whose difference belongs to a corner of the next square, the larger one first. */
export const pairAt = (row: Row, corner: number) => [row[corner]!, row[(corner + 1) % 4]!].sort((a, b) => b - a)
const differences = (row: Row) => row.map((_, i) => { const [a, b] = pairAt(row, i); return a - b })
/** All squares from four numbers to the zeros. */
export function squares(numbers: number[]): number[][] {
  const all = [numbers]
  while (!isZero(all.at(-1)!)) all.push(differences(all.at(-1)!))
  return all
}
export const begin = ({ numbers, given }: Start): Row[] => [numbers, differences(numbers).map((n, i) => (given.includes(i) ? n : null))]
export const isDone = (rows: Row[]) => isZero(rows.at(-1)!)
/** Fills a corner of the last square, and every other corner that lies between the same two numbers. A full square gets the next one around it. */
export function fill(rows: Row[], corner: number): Row[] {
  const from = rows.at(-2)!, pair = pairAt(from, corner).join()
  const last = rows.at(-1)!.map((n, i) => (pairAt(from, i).join() === pair ? pairAt(from, i)[0] - pairAt(from, i)[1] : n))
  const all = [...rows.slice(0, -1), last]
  return isFull(last) && !isZero(last) ? [...all, EMPTY] : all
}
