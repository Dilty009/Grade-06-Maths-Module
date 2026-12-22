import { expect, test } from 'vitest'
import { layout } from '../heap'
import { letter, triangular, upTo, evens, odds, sum, isPrime, isSquare } from './kinds'
import { ODD_EVEN, outcome, PATTERNS, PRIMES, RULES, SHAPES } from './levels'

const LEVELS = [ODD_EVEN, PRIMES, SHAPES, PATTERNS].flat()

test('the secret words are those of the teacher\'s guide', () => {
  const words = PATTERNS.slice(5).map((l) => l.rounds.map((r) => letter(r.question.steps[0].answer!)).join(''))
  expect(words).toEqual(['NUMBER', 'SCHOOL', 'YEAR'])
})

test('answers of the guide', () => {
  expect(upTo(40).filter(isPrime)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37])
  expect(upTo(100).filter(isSquare)).toHaveLength(10)
  expect([sum(evens(7)), sum(evens(10)), sum(odds(10)), triangular(11), triangular(12)]).toEqual([56, 110, 100, 66, 78])
  expect(RULES.map((r) => outcome(r) % 2)).toEqual([0, 0, 1, 1, 0, 1, 0])
})

test('every step can be answered', () => {
  for (const s of LEVELS.flatMap((l) => l.rounds.flatMap((r) => r.question.steps))) {
    if (s.options) expect(s.right!.every((r) => s.options!.includes(r)), s.ask).toBe(true)
    else if (s.pick) expect(s.right!.length && s.right!.length < s.pick.length, s.ask).toBeTruthy()
    else expect(Number.isInteger(s.answer), s.ask).toBe(true)
    const add = s.before?.match(/^[\d +×−]+(?= =$)/)?.[0]
    if (add) expect(s.answer, s.before).toBe(new Function(`return ${add.replaceAll('×', '*').replaceAll('−', '-')}`)())
  }
})

test('triangles, columns and piles hold what they say', () => {
  expect(layout({ kind: 'heap', thing: 'paver', n: 21, triangle: 6 }).places).toHaveLength(21)
  expect(layout({ kind: 'heap', thing: 'pipe', n: 66, pile: 11 }).places).toHaveLength(66)
  for (const [x, , z] of layout({ kind: 'heap', thing: 'coin', n: 256, columns: odds(16) }).places) {
    expect(Math.abs(x)).toBeLessThan(3.8)
    expect(Math.abs(z - 0.4)).toBeLessThan(2.6)
  }
})
