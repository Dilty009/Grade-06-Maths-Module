import { expect, it } from 'vitest'
import type { Progress } from './backend/types'
import { GRAND } from './grand'
import { orbits, WORLDS } from './worlds'

const win = (practical: string, stars = 1): Progress => ({ practical, part: '1', stars, feeling: 0, updatedAt: '2026-12-24T00:00:00Z' })

it('has only the first planet open at the start', () => {
  expect(orbits([]).map((o) => o.open)).toEqual([true, false, false])
  expect(orbits([win(GRAND, 0)])[1]).toMatchObject({ open: false, soon: false })
})
it('promises the second planet to a champion, as long as its book is not out', () => {
  expect(orbits([win(GRAND)])).toEqual([{ open: true, soon: false, won: true }, { open: false, soon: true, won: false }, { open: false, soon: false, won: false }])
})
it('opens a planet that has something on it when the one before is won', () => {
  const later = WORLDS.map((w, i) => (i === 1 ? { ...w, last: 'final-world-2' } : w))
  expect(orbits([], later)[1].open).toBe(false)
  expect(orbits([win(GRAND)], later)[1]).toMatchObject({ open: true, soon: false })
})
