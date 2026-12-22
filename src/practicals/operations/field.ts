export interface Field { id: string; across: number; rows: number }

// Two-digit by two-digit, by the first method of the student book, p. 34: 13 rows are 10 rows and 3 rows.
export const FIELDS: Field[] = [
  { id: '1', across: 12, rows: 13 },
  { id: '2', across: 24, rows: 12 },
  { id: '3', across: 23, rows: 15 },
  { id: '4', across: 32, rows: 14 },
  { id: '5', across: 35, rows: 24 },
]

export const tensOf = (n: number) => n - (n % 10)
/** Whether the rows are cut into full tens and the rest, in either order. `cut` is the number of rows before the fence. */
export const goodCut = (field: Field, cut: number) => cut === tensOf(field.rows) || cut === field.rows % 10
/** The three sums, in order: the tens, the rest, and both together. */
export function sumsOf({ across, rows }: Field) {
  const [tens, rest] = [tensOf(rows), rows % 10]
  return [
    { ask: `${across} × ${tens}`, answer: across * tens },
    { ask: `${across} × ${rest}`, answer: across * rest },
    { ask: `${across * tens} + ${across * rest}`, answer: across * rows },
  ]
}
