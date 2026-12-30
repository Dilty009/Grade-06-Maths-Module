import { L } from '../../lang'
export type Pair = [number, number]
export interface TimeSum { a: Pair; b: Pair; story?: string }
export interface SumLevel { id: string; page: string; sign: '+' | '-'; big: string; small: string; per: number; sums: TimeSum[] }
const hours = { big: L('පැය', 'hours'), small: L('මිනිත්තු', 'minutes'), per: 60 }
const minutes = { big: L('මිනිත්තු', 'minutes'), small: L('තත්පර', 'seconds'), per: 60 }
const days = { big: L('දින', 'days'), small: L('පැය', 'hours'), per: 24 }

// pp. 124-127, with the two examples that the book works out first.
export const TIME_SUMS: SumLevel[] = [
  { id: '1', page: '124-125', sign: '+', ...hours, sums: [{ a: [2, 30], b: [1, 25] }, { a: [3, 50], b: [1, 45] }, { a: [4, 15], b: [1, 25] }, { a: [12, 35], b: [3, 45] }, { a: [1, 15], b: [0, 20], story: L('විනුදිගේ පියා නිවසට පැමිණීමට දුම්‍රියෙන් පැය 1යි මිනිත්තු 15ක් ද, පයින් මිනිත්තු 20ක් ද ගත කරයි. ඔහුට නිවසට පැමිණීමට ගත වන මුළු කාලය කොපමණ ද?', 'Vinudi\'s father travels 1 hour and 15 minutes by train and another 20 minutes on foot to return home. How much time does it take?') }] },
  { id: '2', page: '125', sign: '+', ...minutes, sums: [{ a: [15, 5], b: [10, 50] }, { a: [28, 12], b: [21, 55] }] },
  { id: '3', page: '125', sign: '+', ...days, sums: [{ a: [5, 5], b: [10, 8] }, { a: [15, 12], b: [11, 18] }] },
]
export const TIME_DIFFERENCES: SumLevel[] = [
  { id: '1', page: L('126-127', '126'), sign: '-', ...hours, sums: [{ a: [4, 40], b: [1, 25] }, { a: [6, 25], b: [2, 45] }, { a: [4, 35], b: [1, 25] }, { a: [12, 35], b: [3, 40] }] },
  { id: '2', page: L('127', '126-127'), sign: '-', ...minutes, sums: [{ a: [58, 21], b: [21, 54] }, { a: [38, 55], b: [11, 30] }, { a: [60, 0], b: [8, 45], story: L('අධ්‍යාපනික වැඩසටහනක් පෙ.ව. 7.00 සිට 8.00 දක්වා විකාශය වේ. ඒ අතරතුර හදිසි පුවතක් සඳහා මිනිත්තු 8යි තත්පර 45ක් ගත විය. වැඩසටහන විකාශය වූ කාලය කොපමණ ද?', 'A TV educational programme is telecast from 7.00 a.m. to 8.00 a.m. A breaking news took 8 minutes and 45 seconds of it. How long was the programme telecast?') }] },
  { id: '3', page: L('127', '126'), sign: '-', ...days, sums: [{ a: [5, 7], b: [1, 2] }, { a: [30, 15], b: [15, 18] }] },
]

/** One full big unit moves between the columns. */
export const moves = ({ sign, per }: SumLevel, { a, b }: TimeSum) => (sign === '+' ? a[1] + b[1] >= per : a[1] < b[1])
export function resultOf(level: SumLevel, sum: TimeSum): Pair {
  const total = (p: Pair) => p[0] * level.per + p[1]
  const n = total(sum.a) + (level.sign === '+' ? 1 : -1) * total(sum.b)
  return [Math.floor(n / level.per), n % level.per]
}
/** `join`: the small column. `move`: a full big unit is packed or opened. `small`, `big`: what is written under the line. */
export type Stage = 'join' | 'move' | 'small' | 'big' | 'done'
export function stagesOf(level: SumLevel, sum: TimeSum): Stage[] {
  if (!moves(level, sum)) return ['small', 'big', 'done']
  return level.sign === '+' ? ['join', 'move', 'small', 'big', 'done'] : ['move', 'small', 'big', 'done']
}
/** What lies on the table once these stages are over. */
export function tableAt(level: SumLevel, { a, b }: TimeSum, stage: Stage): Pair {
  const move = moves(level, { a, b })
  const stages = stagesOf(level, { a, b })
  const past = (s: Stage) => stages.includes(s) && stages.indexOf(stage) > stages.indexOf(s)
  if (level.sign === '+') return [a[0] + b[0] + (move && past('move') ? 1 : 0), a[1] + b[1] - (move && past('move') ? level.per : 0)]
  return [a[0] - (move && past('move') ? 1 : 0) - (past('big') ? b[0] : 0), a[1] + (move && past('move') ? level.per : 0) - (past('small') ? b[1] : 0)]
}
