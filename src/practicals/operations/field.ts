import { L } from '../../lang'
export interface Field { id: string; /** Page of the pupils' textbook. */ page: string; across: number; rows: number; story: string }

// Each row is one of the piles of olives (weralu) in the pupils' textbook, which finds 26 × 13 as 26 × 10 and 26 × 3.
export const FIELDS: Field[] = [
  { id: '1', page: '33-34', across: 26, rows: 13, story: L('එක් ගොඩක වෙරළු ගෙඩි 26ක් ඇත. එවැනි ගොඩවල් 13කි. මුළු වෙරළු ගෙඩි ගණන කීය ද?', 'There are 26 veralu in a lot. There are 13 lots. How many are there in total?') },
  { id: '2', page: '36', across: 83, rows: 18, story: L('සුළු කරන්න: 83 × 18', 'Simplify 83 × 18') },
  { id: '3', page: '37', across: 138, rows: 22, story: L('සුළු කරන්න: 138 × 22', 'Simplify 138 × 22') },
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
