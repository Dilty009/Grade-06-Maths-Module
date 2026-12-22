import type { QuizState } from './Quiz'

export interface Bulbs {
  kind: 'bulbs'
  columns: number
  count: number
  /** Which bulbs are on. */
  lit: boolean[]
  /** Colour of each row, or one for all. */
  colours: string[]
  /** Written in front of each bulb, or above each column where there are only that many. */
  labels: (string | undefined)[]
}

/** Bulbs with the numbers to choose from. Those chosen light up. */
export const choices = (items: (number | string)[], columns = items.length > 12 ? 6 : Math.ceil(items.length / (items.length > 4 ? 2 : 1))) => (s: QuizState): Bulbs => ({
  kind: 'bulbs', columns, count: items.length, lit: items.map((i) => s.chosen.includes(String(i))), colours: ['#ffd21f'], labels: items.map(String),
})
