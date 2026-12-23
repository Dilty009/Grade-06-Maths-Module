import { expect, it } from 'vitest'
import type { Progress } from './backend/types'
import { COUNTRIES, standings } from './countries'
import { GRAND, grandOf } from './grand'
import { ACTIVITIES } from './practicals/catalog'
import { nextStop, treasureWaits } from './way'

const row = (practical: string, part: string, stars = 1): Progress => ({ practical, part, stars, feeling: 0, updatedAt: '2026-12-22T00:00:00Z' })
const lesson = (...ids: string[]) => ACTIVITIES.filter((a) => ids.includes(a.lesson)).flatMap((a) => a.parts.map((p) => row(a.id, p.id)))
const country = (i: number) => lesson(...COUNTRIES[i].lessons)
const next = (at: number, progress: Progress[], openings: number[] = []) => {
  const standing = standings(progress, openings)
  const stop = nextStop(standing, grandOf(standing, progress), at)
  return stop && [stop.kind, stop.id, stop.country]
}
const [a, b, c] = COUNTRIES[0].lessons

it('leads from island to island and then to the final challenge', () => {
  expect(next(0, [])).toEqual(['isle', a, 0])
  expect(next(0, lesson(a).slice(1))).toEqual(['isle', a, 0])
  expect(next(0, lesson(a))).toEqual(['isle', b, 0])
  expect(next(0, country(0))).toEqual(['final', 'final-1', 0])
})
it('leads back to an island that was left out', () => {
  expect(next(0, lesson(a, c))).toEqual(['isle', b, 0])
  expect(next(1, lesson(COUNTRIES[1].lessons[1]), [2])).toEqual(['isle', COUNTRIES[1].lessons[0], 1])
})
it('leads from a country that is won to the next one, and at the end to the grand challenge', () => {
  const first = [...country(0), row('final-1', '1')]
  expect(next(0, first)).toEqual(['country', COUNTRIES[1].lessons[0], 1])
  const last = [...country(1), row('final-2', '1'), ...country(2), row('final-3', '1')]
  expect(next(2, last, [2, 3])).toEqual(['country', a, 0])
  expect(next(2, [...first, ...last])).toEqual(['grand', '', 2])
  expect(next(2, [...first, ...last, row(GRAND, '1')])).toBeNull()
})
it('has a treasure for a finished island until its chest was opened', () => {
  expect(treasureWaits(a, lesson(a).slice(1), [])).toBe(false)
  expect(treasureWaits(a, lesson(a), [])).toBe(true)
  expect(treasureWaits(a, lesson(a), [a])).toBe(false)
})
