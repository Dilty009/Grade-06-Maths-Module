import { expect, it } from 'vitest'
import { mergeAll } from './progress'
import type { Progress } from './types'

const row = (stars: number, feeling: number, day: number, part = 'A'): Progress => ({
  practical: 'place-value-cards', part, stars, feeling, updatedAt: `2027-01-0${day}T00:00:00.000Z`,
})

it('keeps the best stars and the newest rating in either order', () => {
  const early = row(3, 2, 1)
  const late = row(1, 5, 2)
  for (const merged of [mergeAll([early], [late]), mergeAll([late], [early])]) {
    expect(merged).toEqual([{ ...late, stars: 3 }])
  }
})

it('does not lose a rating when the newer row has none, and keeps parts apart', () => {
  expect(mergeAll([row(2, 4, 1)], [row(3, 0, 2), row(1, 1, 1, 'B')])).toEqual([row(3, 4, 2), row(1, 1, 1, 'B')])
})
