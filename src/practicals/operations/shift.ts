export interface Shift { n: number; op: '×' | '÷'; by: 10 | 100 | 1000 }
export interface Machine { id: string; tasks: Shift[] }

// Student book, pp. 35-36 and 39: by 10, 100 and 1 000.
export const MACHINES: Machine[] = [
  { id: '1', tasks: [{ n: 14, op: '×', by: 10 }, { n: 7, op: '×', by: 100 }, { n: 23, op: '×', by: 100 }, { n: 306, op: '×', by: 10 }] },
  { id: '2', tasks: [{ n: 5, op: '×', by: 1000 }, { n: 46, op: '×', by: 100 }, { n: 18, op: '×', by: 1000 }, { n: 2604, op: '×', by: 1000 }] },
  { id: '3', tasks: [{ n: 480, op: '÷', by: 10 }, { n: 3700, op: '÷', by: 100 }, { n: 50, op: '÷', by: 10 }, { n: 100060, op: '÷', by: 10 }] },
  { id: '4', tasks: [{ n: 13000, op: '÷', by: 1000 }, { n: 39, op: '×', by: 1000 }, { n: 3600500, op: '÷', by: 100 }, { n: 125000, op: '÷', by: 1000 }] },
]
export const PLACES_SHOWN = 7

export const answerOf = ({ n, op, by }: Shift) => (op === '×' ? n * by : n / by)
/** One turn of the machine, or null when the number would run off the table. */
export function turn(value: number, op: '×' | '÷'): number | null {
  if (op === '÷') return value % 10 ? null : value / 10
  return value * 10 >= 10 ** PLACES_SHOWN ? null : value * 10
}
