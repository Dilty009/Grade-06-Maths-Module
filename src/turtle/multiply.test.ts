import { expect, test } from 'vitest'
import { cellsOf, lanesOf, LANES, placesOf, STICKS, valueOf } from './multiply'

test('the crossings of the sticks make the product', () => {
  for (const p of [...STICKS, ...LANES]) expect(placesOf(p).reduce((sum, place) => sum + valueOf(place), 0)).toBe(p.a * p.b)
  // As in the answers of the teacher's guide, from the ones up.
  expect(placesOf(STICKS[1]).map((p) => p.count)).toEqual([8, 16, 12, 9])
  expect(placesOf(STICKS[2]).map((p) => p.count)).toEqual([3, 2, 9, 6])
})

test('the lanes of the cells make the product', () => {
  for (const p of LANES) {
    expect(cellsOf(p)).toHaveLength(String(p.a).length * String(p.b).length)
    expect(Number(lanesOf(p).map((l) => l.sum % 10).reverse().join(''))).toBe(p.a * p.b)
  }
  expect(cellsOf(LANES[1]).map((c) => [c.a, c.b])).toEqual([[8, 3], [2, 3], [8, 4], [2, 4]])
  expect(lanesOf(LANES[1]).map((l) => [l.sum, l.carry])).toEqual([[2, 0], [15, 0], [9, 1], [0, 0]])
})
