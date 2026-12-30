import { L } from '../../lang'
export interface Shift { n: number; op: '×' | '÷'; by: 10 | 100 | 1000; story?: string }
export interface Machine { id: string; /** Page of the pupils' textbook. */ page: string; tasks: Shift[] }

const by = (op: Shift['op'], ...sums: [number, Shift['by'], string?][]): Shift[] => sums.map(([n, times, story]) => ({ n, op, by: times, story }))
const olives = (price: number, count: string) => L(`වෙරළු අච්චාරු ගෙඩියක මිල රු. ${price}කි. එවැනි ගෙඩි ${count}ක මිල කීය ද?`, `One pickled veralu costs Rs. ${price}. What is the price of ${count}?`)

export const MACHINES: Machine[] = [
  { id: '1', page: '35', tasks: by('×', [4, 10, olives(4, '10')], [3, 100, olives(3, '100')], [2, 1000, olives(2, '1 000')], [3, 1000]) },
  { id: '2', page: '36-37', tasks: by('×', [14, 10], [18, 100], [23, 1000], [3909, 1000]) },
  { id: '3', page: '39', tasks: by('÷', [30, 10], [3400, 100], [13000, 1000], [134000, 1000]) },
  { id: '4', page: '40', tasks: by('÷', [480, 10], [100050, 10], [4800800, 100], [43000, 1000]) },
]
export const PLACES_SHOWN = 7

export const answerOf = ({ n, op, by }: Shift) => (op === '×' ? n * by : n / by)
/** One turn of the machine, or null when the number would run off the table. */
export function turn(value: number, op: '×' | '÷'): number | null {
  if (op === '÷') return value % 10 ? null : value / 10
  return value * 10 >= 10 ** PLACES_SHOWN ? null : value * 10
}
