import { L } from '../../lang'
/** A stretch of the number line with evenly spaced marks. */
export interface Line {
  from: number
  to: number
  step: number
  /** The numbers written under their marks. */
  shown: number[]
  /** Letters that stand in for the numbers, from the left. */
  names?: string[]
}

/** Writes a number as children read it: a real minus sign, which never parts from its digits. */
export const num = (n: number) => (n < 0 ? `\u2212${-n}` : String(n))

/**
 * The table is seen at a slant, so what lies nearer to the child is drawn further from the middle. This is the place, `nearer`
 * than a mark, that seems to be straight below it.
 */
export const below = (x: number, nearer: number) => x * (1 - nearer * 0.042)

/** What is written at a mark. */
export const nameOn = (line: Line, n: number) => line.names?.[(n - line.from) / line.step] ?? num(n)

export const marksOf = ({ from, to, step }: Pick<Line, 'from' | 'to' | 'step'>) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)

const line = (from: number, to: number, step: number, every = step, shown?: number[]): Line =>
  ({ from, to, step, shown: shown ?? marksOf({ from, to, step }).filter((n) => n % every === 0) })

/** Numbers for the frog to find one by one. `page` is the page of the pupils' textbook the level comes from. With `order`, the child then puts them from small to large. */
export interface Pond { id: string; line: Line; asks: number[]; order: boolean; page: number; /** What each number measures. */ about?: string[] }

export const PONDS: Pond[] = [
  { id: '1', page: 52, line: line(0, 9, 1), asks: [1, 3, 6], order: false },
  {
    id: '2', page: 52, line: line(0, 12, 1), asks: [1, 2, 9, 4, 12, 10], order: false,
    about: [L('🍞 පාන් පිටි ප්‍රමාණය 1 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🍞 Wheat flour 1 kg'), L('🍚 සීනි ප්‍රමාණය 2 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🍚 Sugar 2 kg'), L('🥔 අර්තාපල් ප්‍රමාණය 9 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🥔 Potatoes 9 kg'), L('🎃 වට්ටක්කා ප්‍රමාණය 4 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🎃 Pumpkin 4 kg'), L('🔥 ගෑස් සිලින්ඩරයේ බර 12 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🔥 Gas cylinder 12 kg'), L('🌾 සහල් ප්‍රමාණය 10 kg කි. එම බර සංඛ්‍යා රේඛාවේ දක්වන්න', '🌾 Rice 10 kg')],
  },
  {
    id: '3', page: 53, line: line(0, 20, 1, 5), asks: [15, 5, 11, 19], order: false,
    about: [L('A කණ්ඩායම ලබා ගත් ලකුණු ගණන 15කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', 'Team A got 15 marks'), L('B කණ්ඩායම ලබා ගත් ලකුණු ගණන 5කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', 'Team B got 5 marks'), L('C කණ්ඩායම ලබා ගත් ලකුණු ගණන 11කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', 'Team C got 11 marks'), L('D කණ්ඩායම ලබා ගත් ලකුණු ගණන 19කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', 'Team D got 19 marks')],
  },
  {
    id: '4', page: 53, line: line(60, 100, 2, 10), asks: [62, 70, 78, 94, 100], order: false,
    about: [L('🥛 ඉරිදා ලැබුණු කිරි ප්‍රමාණය ලීටර 62කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', '🥛 Sunday: 62 litres of milk'), L('🥛 අඟහරුවාදා ලැබුණු කිරි ප්‍රමාණය ලීටර 70කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', '🥛 Tuesday: 70 litres of milk'), L('🥛 සෙනසුරාදා ලැබුණු කිරි ප්‍රමාණය ලීටර 78කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', '🥛 Saturday: 78 litres of milk'), L('🥛 බදාදා ද සිකුරාදා ද ලැබුණු කිරි ප්‍රමාණය ලීටර 94 බැගින් වේ. එය සංඛ්‍යා රේඛාවේ දක්වන්න', '🥛 Wednesday and Friday: 94 litres of milk'), L('🥛 සඳුදා ලැබුණු කිරි ප්‍රමාණය ලීටර 100කි. එය සංඛ්‍යා රේඛාවේ දක්වන්න', '🥛 Monday: 100 litres of milk')],
  },
]

export const DEEP_PONDS: Pond[] = [
  { id: '1', page: 57, line: line(-5, 5, 1), asks: [4, -2, 0, 3, -4, -1], order: true },
  { id: '2', page: 57, line: line(-5, 5, 1), asks: [3, -1, 0, 4, -5, 2], order: true },
  { id: '3', page: 58, line: line(-6, 7, 1, 1, [-6, -5, -3, -2, -1, 1, 2, 4, 7]), asks: [-4, 0, 3, 5, 6], order: false },
]

export interface Gap { a: number; b: number; only?: '+' | '-' }
export interface GapLevel { id: string; page: number; line: Line; gaps: Gap[] }

export const GAPS: GapLevel[] = [
  { id: '1', page: 65, line: line(0, 9, 1), gaps: [{ a: 0, b: 5 }, { a: 7, b: 9 }] },
  { id: '2', page: 66, line: { ...line(1, 9, 1), names: [...'ABCDEFGHI'] }, gaps: [{ a: 1, b: 3 }, { a: 1, b: 4 }, { a: 3, b: 8 }, { a: 1, b: 5 }] },
  { id: '3', page: 67, line: line(-4, 6, 1), gaps: [{ a: 1, b: 5 }, { a: -4, b: 0 }, { a: -4, b: 6, only: '+' }] },
]

/** The integers strictly between the two ends. */
export const between = ({ a, b, only }: Gap) =>
  marksOf({ from: a + 1, to: b - 1, step: 1 }).filter((n) => !only || (only === '+' ? n > 0 : n < 0))

export type Flaw = 'missing' | 'end' | 'outside' | 'sign'

/** What is wrong with the chosen numbers, or null when they are right. */
export function flawIn(gap: Gap, picked: number[]): Flaw | null {
  if (picked.some((n) => n === gap.a || n === gap.b)) return 'end'
  if (picked.some((n) => n < gap.a || n > gap.b)) return 'outside'
  const wanted = between(gap)
  if (picked.some((n) => !wanted.includes(n))) return 'sign'
  return picked.length < wanted.length ? 'missing' : null
}
