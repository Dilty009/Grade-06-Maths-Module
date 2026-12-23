import { expect, test } from 'vitest'
import { digital, dragged, FACES, HANDS, HALF_DAYS, nudged, readingOf, shownTiles, spoken, stampsOf, SUNS, TO_12, to12, TO_24, to24 } from './clock'
import { amountsOf, CONVERSIONS, questionsOf } from './convert'
import { isRight, missingZero } from '../question'
import { resultOf, tableAt, TIME_DIFFERENCES, TIME_SUMS } from './sums'

test('the worked conversions of the book', () => {
  const last = (id: string, i: number) => questionsOf(CONVERSIONS.find((c) => c.id === id)!)[i].steps.map((s) => s.answer)
  expect(last('1', 0)).toEqual([60, 120])
  expect(last('2', 1)).toEqual([7])
  expect(last('3', 1)).toEqual([6, 15])
  expect(last('4', 1)).toEqual([600, 608])
  expect(last('7', 1)).toEqual([5, 45])
  expect(last('9', 1)).toEqual([264])
  expect(last('11', 0)).toEqual([24, 2, 2])
  expect(last('5', 7)).toEqual([128, 7680, 2 * 3600 + 8 * 60 + 38])
  for (const c of CONVERSIONS) expect(amountsOf(c).length).toBe(questionsOf(c).length)
})
test('times in both clocks', () => {
  expect(TO_24.map((t) => digital(t))).toEqual(['00:20', '07:45', '10:30', '11:55', '12:42', '14:15', '21:10'])
  expect(TO_24.map((t) => spoken(t))).toEqual(['පෙ.ව. 12.20', 'පෙ.ව. 7.45', 'පෙ.ව. 10.30', 'පෙ.ව. 11.55', 'ප.ව. 12.42', 'ප.ව. 2.15', 'ප.ව. 9.10'])
  expect(spoken(TO_12[7], true)).toBe('ප.ව. 11.20.45')
})
test('every question can be answered', () => {
  const all = [...HANDS.map((h) => h.question), ...FACES.map(readingOf), ...TO_24.map(to24), ...TO_12.map(to12), ...HALF_DAYS, ...stampsOf(new Date(2027, 0, 5)).map((s) => s.question), ...CONVERSIONS.flatMap(questionsOf)]
  for (const step of all.flatMap((q) => q.steps)) expect(step.options ? step.right!.every((r) => step.options!.includes(r)) : isRight(step, step.answer!)).toBe(true)
})
test('the parts of a written time or date need two digits', () => {
  const [year, month, day] = stampsOf(new Date(2027, 0, 5))[2].question.steps
  expect(missingZero(year, '2024')).toBeUndefined()
  expect(missingZero(month, '12')).toBeUndefined()
  expect(missingZero(day, '1')).toBeTruthy()
  expect(missingZero(day, '01')).toBeUndefined()
  const [midnight] = to24(TO_24[0]).steps
  expect(isRight(midnight, Number('00'))).toBe(true)
  expect(missingZero(midnight, '0')).toBeTruthy()
  expect(missingZero(midnight, '00')).toBeUndefined()
  // The number keys take only two digits there.
  const steps = [...FACES.map(readingOf), ...TO_24.map(to24), ...stampsOf(new Date(2027, 0, 5)).map((s) => s.question)].flatMap((q) => q.steps)
  for (const step of steps.filter((s) => s.zeros)) expect(step.answer).toBeLessThan(100)
  for (const l of [...TIME_SUMS, ...TIME_DIFFERENCES]) for (const { a, b } of l.sums) expect(a[1] + b[1]).toBeLessThan(100)
})
test('tiles appear mark by mark', () => {
  expect([0, 1, 2, 3].map((n) => shownTiles('2024-12-01', n))).toEqual(['', '2024-', '2024-12-', '2024-12-01'])
})
test('sums of times', () => {
  expect(TIME_SUMS.map((l) => l.sums.map((s) => resultOf(l, s)))).toEqual([[[3, 55], [5, 35], [5, 40], [16, 20], [1, 35]], [[25, 55], [50, 7]], [[15, 13], [27, 6]]])
  expect(TIME_DIFFERENCES.map((l) => l.sums.map((s) => resultOf(l, s)))).toEqual([[[3, 15], [3, 40], [3, 10], [8, 55]], [[36, 27], [27, 25], [51, 15]], [[4, 5], [14, 21]]])
  for (const l of [...TIME_SUMS, ...TIME_DIFFERENCES]) for (const s of l.sums) expect(tableAt(l, s, 'done')).toEqual(resultOf(l, s))
})

test('the sun can be brought to every time that is asked, to the minute', () => {
  for (const { time } of SUNS) {
    let now = dragged(time + 400)
    let presses = 0
    while (now !== time && presses < 20) { now = nudged(now, now < time ? 1 : -1, false); presses++ }
    expect(now).toBe(time)
    expect(presses).toBeLessThanOrEqual(12)
  }
  const [sunrise] = SUNS
  expect(nudged(sunrise.time, 1, true)).toBe(6 * 3600 + 40 * 60)
  expect(nudged(sunrise.time, -1, true)).toBe(6 * 3600 + 30 * 60)
  expect(nudged(0, -1, false)).toBe(0)
  expect(nudged(86400, 1, true)).toBe(86400)
})
