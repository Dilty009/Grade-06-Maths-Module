import { expect, it } from 'vitest'
import type { Progress } from './backend/types'
import { COUNTRIES, countryOf, inside, standings } from './countries'
import { ACTIVITIES } from './practicals/catalog'

const row = (practical: string, part: string, stars = 1): Progress => ({ practical, part, stars, feeling: 0, updatedAt: '2026-12-22T00:00:00Z' })
const all = (country: number) => ACTIVITIES.filter((a) => COUNTRIES[country].lessons.includes(a.lesson)).flatMap((a) => a.parts.map((p) => row(a.id, p.id)))
const open = (progress: Progress[], openings?: number[]) => standings(progress, openings).map((s) => s.open)

it('has the modules of the contents page', () => {
  expect(COUNTRIES.map((c) => c.lessons.length)).toEqual([3, 2, 3])
  expect(countryOf('time')).toBe(1)
  expect(countryOf('final-3')).toBe(2)
})
it('has a name for each country, next to the name of the module', () => {
  expect(COUNTRIES.every((c) => c.name && c.module && c.name !== c.module)).toBe(true)
  expect(inside('හැඩතල දේශය')).toBe('හැඩතල දේශයේ')
  expect(inside('සංඛ්‍යා I')).toBe('සංඛ්‍යා I රටේ')
})
it('opens a country only after the final challenge of the one before', () => {
  expect(open([])).toEqual([true, false, false])
  const levels = all(0)
  expect(standings(levels.slice(1))[0].ready).toBe(false)
  expect(standings(levels)[0].ready).toBe(true)
  expect(open(levels)).toEqual([true, false, false])
  expect(open([...levels, row('final-1', '1')])).toEqual([true, true, false])
})
it('opens what the teacher opens, without a stamp', () => {
  expect(open([], [3])).toEqual([true, false, true])
  expect(standings([], [2])[0].won).toBeNull()
})
it('keeps a country open where the child has already played', () => {
  expect(open([row('time-clock', '1')])).toEqual([true, true, false])
})

const isles = (country: number, progress: Progress[], openings?: number[]) => standings(progress, openings)[country].isles.map((i) => i.open)
const lesson = (id: string) => ACTIVITIES.filter((a) => a.lesson === id).flatMap((a) => a.parts.map((p) => row(a.id, p.id)))
it('opens the islands of a country one after the other', () => {
  const [first, second] = COUNTRIES[0].lessons
  expect(isles(0, [])).toEqual([true, false, false, false])
  expect(isles(0, lesson(first).slice(1))).toEqual([true, false, false, false])
  expect(isles(0, lesson(first))).toEqual([true, true, false, false])
  expect(isles(0, [...lesson(first), ...lesson(second)])).toEqual([true, true, true, false])
  expect(isles(0, all(0))).toEqual([true, true, true, true])
  expect(isles(1, [])).toEqual([false, false, false])
})
it('keeps played islands open, and opens all of them when the teacher opens the country', () => {
  expect(isles(0, lesson(COUNTRIES[0].lessons[2]).slice(0, 1))).toEqual([true, false, true, false])
  expect(isles(1, [], [2])).toEqual([true, true, false])
})
