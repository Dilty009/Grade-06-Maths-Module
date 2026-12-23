import { expect, it, vi } from 'vitest'
import type { Progress } from './backend/types'
import { COUNTRIES, standings } from './countries'
import { GRAND, grandOf } from './grand'
import { ACTIVITIES } from './practicals/catalog'
import { follow, nextStop, treasureWaits, whereLeft } from './way'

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

const left = (progress: Progress[]) => {
  const standing = standings(progress, [])
  const stop = whereLeft(standing, grandOf(standing, progress), progress)
  return stop && [stop.kind, stop.id, stop.begun]
}
it('finds what the child was doing last', () => {
  const later = (rows: Progress[]) => rows.map((r) => ({ ...r, updatedAt: '2026-12-23T00:00:00Z' }))
  expect(left([])).toEqual(['isle', a, false])
  expect(left([...lesson(a), ...later(lesson(b).slice(0, 1))])).toEqual(['isle', b, true])
  // Finished: on to the next one, also when the turtle was played in between.
  expect(left([...lesson(a), ...later([row('turtle-1', '1')])])).toEqual(['isle', b, false])
  expect(left(country(0))).toEqual(['final', 'final-1', false])
})
it('goes straight on, but shows first how a new island opens', () => {
  const go = (progress: Progress[], isles: string[]) => {
    const ways = { toMap: vi.fn(), toIsle: vi.fn() }, standing = standings(progress, [])
    follow(whereLeft(standing, grandOf(standing, progress), progress), standing, { opened: [1], isles }, ways)
    return [ways.toMap.mock.calls, ways.toIsle.mock.calls]
  }
  expect(go([], [])).toEqual([[], [[a, 0]]])
  expect(go(lesson(a), [])).toEqual([[[0, a]], []])
  expect(go(lesson(a), [b])).toEqual([[], [[b, 0]]])
  expect(go([...country(0), row('final-1', '1')], [])).toEqual([[[1, COUNTRIES[1].lessons[0]]], []])
})
