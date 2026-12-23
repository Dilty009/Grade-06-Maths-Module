import { expect, test } from 'vitest'
import { begin, fill, isDone, MANY, squares, STARTS } from './zero'

test('the squares of pages 15 and 16 come down to zero', () => {
  expect(STARTS.map((s) => squares(s.numbers).length)).toEqual([7, 5, 4, 5, 8, 5, 6])
  expect(squares([74, 28, 17, 36])[4]).toEqual([16, 0, 16, 0])
  expect(begin(STARTS[0])[1]).toEqual([46, null, null, 38])
})

test('corners between the same two numbers are filled together, and the end is the same', () => {
  for (const start of STARTS) {
    let rows = begin(start), answers = 0
    for (; !isDone(rows); answers++) rows = fill(rows, rows.at(-1)!.indexOf(null))
    expect(rows).toEqual(squares(start.numbers))
    expect(answers).toBeLessThan(20)
  }
})

test("the turtle's advice for many squares is good: each number about twice the one before", () => {
  for (let a = 3; a <= 12; a++) for (const b of [2 * a - 1, 2 * a]) for (const c of [2 * b - 1, 2 * b]) for (const d of [2 * c - 2, 2 * c - 1, 2 * c]) if (d < 100) expect(squares([a, b, c, d]).length, `${[a, b, c, d]}`).toBeGreaterThan(MANY)
})
