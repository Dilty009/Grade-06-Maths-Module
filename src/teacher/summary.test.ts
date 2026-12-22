import { expect, it } from 'vitest'
import type { Progress } from '../backend/types'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { about, classOverview, daysSince, levelCount, needingHelp, troubleOf } from './summary'

const NOW = new Date(2027, 0, 20, 8)
const daysAgo = (n: number, hour = 7) => new Date(2027, 0, 20 - n, hour).toISOString()
const student = (n: number) => ({ id: `s${n}`, number: n, name: `Child ${n}` })
const [first] = ACTIVITIES
const row = (part: number, stars: number, when: string, more: Partial<Progress> = {}): Progress => ({ practical: first.id, part: first.parts[part].id, stars, feeling: 0, updatedAt: when, ...more })
const child = (n: number, rows: Progress[]) => about(student(n), { [`s${n}`]: rows }, NOW)

it('counts calendar days, not periods of 24 hours', () => {
  expect(daysSince(daysAgo(1, 23), NOW)).toBe(1)
  expect(daysSince(daysAgo(0, 0), NOW)).toBe(0)
  // A child's clock that is a little ahead.
  expect(daysSince(new Date(2027, 0, 21, 1).toISOString(), NOW)).toBe(0)
})

it('sums up one child and leaves out levels that no longer exist', () => {
  const c = child(1, [row(0, 3, daysAgo(3)), row(1, 1, daysAgo(2), { mistakes: 7 }), row(2, 2, daysAgo(4)), { ...row(0, 3, daysAgo(0)), practical: 'gone' }])
  expect(c).toMatchObject({ stars: 6, done: 3, medals: [1, 1, 1], away: 2 })
  expect(c.lessons[0]).toMatchObject({ id: LESSONS[0].id, done: 3, stars: 6 })
  expect(c.hard.map((h) => h.level)).toEqual([first.parts[1].label])
})

it('puts stuck children first, then those away longest, then those who have not begun', () => {
  const stuck = child(1, [0, 1, 2].map((i) => row(i, 1, daysAgo(0))))
  const away = child(2, [row(0, 3, daysAgo(8))])
  const longer = child(3, [row(0, 3, daysAgo(12))])
  const fine = child(4, [row(0, 3, daysAgo(6)), row(1, 1, daysAgo(6))])
  const fresh = child(5, [])
  expect(needingHelp([fresh, fine, away, stuck, longer]).map((h) => h.child.student.number)).toEqual([1, 3, 2, 5])
  expect(troubleOf(fine)).toBeNull()
})

it('averages the class, and copes with an empty one', () => {
  const all: Progress[] = ACTIVITIES.filter((a) => a.lesson === LESSONS[0].id).flatMap((a) => a.parts.map((p) => ({ practical: a.id, part: p.id, stars: 3, feeling: 0, updatedAt: daysAgo(0) })))
  const view = classOverview([child(1, all), child(2, [])])
  expect(view.lessons[0]).toMatchObject({ finished: 1, started: 1, average: 50 })
  expect(view.today).toBe(1)
  expect(view.average).toBe(Math.round((all.length / (2 * levelCount())) * 100))
  expect(classOverview([])).toMatchObject({ today: 0, average: 0 })
})
