/** Two old ways to multiply, pages 19 to 26. */
export interface Product { /** The part under which it is saved. */ id: string; a: number; b: number; page: string; /** An example of the book, in which every step is asked. */ guided: boolean }
const list = (rows: [a: number, b: number, page: string, guided?: boolean][]): Product[] => rows.map(([a, b, page, guided = false], i) => ({ id: String(i + 1), a, b, page, guided }))
export const nameOf = ({ a, b }: Product) => `${a} × ${b}`
export const digitsOf = (n: number) => [...String(n)].map(Number)

/** The Japanese way: every digit is a bundle of sticks, and the crossings are counted. */
export const STICKS = list([[43, 21, '19-20', true], [324, 32, '21', true], [301, 23, '22', true], [34, 23, '23'], [42, 35, '23'], [54, 42, '23'], [43, 34, '23'], [543, 23, '23'], [352, 64, '23'], [523, 14, '23'], [432, 36, '23']])
/** The Chinese way: every cell holds the product of two digits, and the sums run along the slanted lanes. */
export const LANES = list([[53, 6, '24', true], [28, 34, '25', true], [63, 18, '26'], [36, 43, '26'], [29, 52, '26'], [47, 26, '26'], [128, 34, '26'], [347, 39, '26'], [256, 18, '26'], [638, 52, '26']])

/** Where two bundles cross: digit i of the first number and digit j of the second, both counted from the left. */
export interface Crossing { i: number; j: number; a: number; b: number }
export interface Place { /** 0 for the ones place, 1 for the tens place, and so on. */ power: number; crossings: Crossing[]; count: number }
/** The places of a product from the ones up. */
export function placesOf({ a, b }: Product): Place[] {
  const [first, second] = [digitsOf(a), digitsOf(b)]
  return Array.from({ length: first.length + second.length - 1 }, (_, power) => {
    const crossings = first.flatMap((x, i) => second.flatMap((y, j) => (first.length - 1 - i + second.length - 1 - j === power ? [{ i, j, a: x, b: y }] : [])))
    return { power, crossings, count: crossings.reduce((sum, c) => sum + c.a * c.b, 0) }
  })
}
export const valueOf = ({ power, count }: Place) => count * 10 ** power

export type Step = { kind: 'lay'; number: 'a' | 'b' } | { kind: 'count' | 'value'; place: number } | { kind: 'sum' }
/** What the child does, one after the other. */
export const stepsOf = (product: Product): Step[] => [
  { kind: 'lay', number: 'a' }, { kind: 'lay', number: 'b' },
  // The value of the ones is the count itself.
  ...placesOf(product).flatMap(({ power }): Step[] => [{ kind: 'count', place: power }, ...(product.guided && power ? [{ kind: 'value', place: power } as const] : [])]),
  { kind: 'sum' },
]

/** A cell of the Chinese way: digit i of the first number above it, digit j of the second beside it. */
export interface Cell { i: number; j: number; a: number; b: number }
/** From the right to the left and from the top down, as page 25 tells. */
export const cellsOf = ({ a, b }: Product): Cell[] => digitsOf(b).flatMap((y, j) => digitsOf(a).map((x, i) => ({ i, j, a: x, b: y })).reverse())
export interface Lane { power: number; digits: { cell: number; tens: boolean; n: number }[]; /** What came over from the lane before. */ carry: number; sum: number }
/** The slanted lanes from the ones up. Of each sum the last digit stays, and the rest goes to the next lane. */
export function lanesOf(product: Product): Lane[] {
  const cells = cellsOf(product), [n, m] = [digitsOf(product.a).length, digitsOf(product.b).length]
  let carry = 0
  return Array.from({ length: n + m }, (_, power) => {
    const digits = cells.flatMap(({ i, j, a, b }, cell) => [true, false].flatMap((tens) => (n - 1 - i + m - 1 - j + (tens ? 1 : 0) === power ? [{ cell, tens, n: tens ? Math.floor((a * b) / 10) : (a * b) % 10 }] : [])))
    const lane = { power, digits, carry, sum: digits.reduce((sum, d) => sum + d.n, carry) }
    carry = Math.floor(lane.sum / 10)
    return lane
  })
}
