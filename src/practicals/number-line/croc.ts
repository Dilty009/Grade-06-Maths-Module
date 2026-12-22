export type Sign = '<' | '=' | '>'
/** Two numbers to compare. With `options`, the sign is given and the right number is missing. */
export interface Meal { left: number; right: number; options?: number[] }
/** `page` is where the pairs are in the pupils' textbook. */
export interface Feast { id: string; page: string; meals: Meal[] }

export const signOf = (a: number, b: number): Sign => (a < b ? '<' : a > b ? '>' : '=')

const pairs = (...all: [number, number][]): Meal[] => all.map(([left, right]) => ({ left, right }))
const missing = (left: number, right: number, options: number[]): Meal => ({ left, right, options })

export const FEASTS: Feast[] = [
  { id: '1', page: '61-62', meals: pairs([4, 5], [1, -1], [4, 3], [5, 8]) },
  { id: '2', page: '63', meals: pairs([5, 9], [13, 20], [11, 4], [-1, -3], [0, -4], [-4, 2]) },
  { id: '3', page: '63', meals: pairs([-5, -8], [-3, -3], [-13, -3], [-10, 0], [11, -15], [7, -7]) },
  { id: '4', page: '62', meals: [missing(15, 21, [7, 15, 21]), missing(15, 7, [7, 15, 21]), missing(15, 15, [7, 15, 21]), missing(-10, -5, [-15, -10, -5]), missing(-10, -15, [-15, -10, -5]), missing(-10, -10, [-15, -10, -5])] },
]
