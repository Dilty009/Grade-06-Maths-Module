import { expect, test } from 'vitest'
import { layout } from '../heap'
import { CIRCUIT, MULTIPLES, RIDDLES, SHARES, sideOf, SIXES, THREES, TRAYS, TWOS } from './levels'
import { divides, factorsOf, indexOf, pairsOf, working } from './numbers'

const LEVELS = [SHARES, MULTIPLES, TWOS, THREES, SIXES, RIDDLES].flat()
const steps = LEVELS.flatMap((l) => l.rounds.flatMap((r) => r.question.steps))

test('factors agree with the answers of the teacher\'s guide', () => {
  expect(factorsOf(96)).toEqual([1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 96])
  expect(pairsOf(36)).toEqual([[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]])
  expect(TRAYS.flatMap((t) => t.numbers).filter((n) => factorsOf(n).length === 2)).toEqual([5, 7, 3, 11, 43])
})

test('digit indexes agree with the guide', () => {
  expect([2526, 17500, 19188, 72242, 151608].map(indexOf)).toEqual([6, 4, 9, 8, 3])
  expect(working(2526)).toEqual(['2+5+2+6 = 15', '1+5 = 6'])
})

test('the circuit and the circles agree with the guide', () => {
  expect(CIRCUIT.filter((n) => divides(6, n))).toEqual([222, 42, 918, 612, 444, 36, 108])
  expect([5, 10, 15, 30].map(sideOf)).toEqual(Array(4).fill('both'))
})

test('every step can be answered', () => {
  for (const s of steps) {
    if (s.options) expect(s.right!.every((r) => s.options!.includes(r)), s.ask).toBe(true)
    else if (s.pick) {
      expect(s.right!.length, s.ask).toBeGreaterThan(0)
      expect(s.right!.every((r) => s.pick!.includes(r)), s.ask).toBe(true)
    } else expect(s.fits ? true : Number.isInteger(s.answer), s.ask).toBe(true)
    const sum = s.before?.match(/^(\d+) ([×÷]) (\d+) =$/)
    if (sum) expect(s.answer, s.before).toBe(sum[2] === '×' ? +sum[1] * +sum[3] : +sum[1] / +sum[3] | 0)
  }
})

test('things laid out stay on the table', () => {
  for (const [n, rows, plates] of [[96, 1, 0], [43, 5, 0], [375, 0, 25], [15, 0, 15], [100, 0, 7], [83, 83, 0]]) {
    const { places } = layout({ kind: 'heap', thing: 'counter', n, rows: rows || undefined, plates: plates || undefined })
    expect(places).toHaveLength(n)
    for (const [x, , z] of places) {
      expect(Math.abs(x)).toBeLessThan(3.8)
      expect(z).toBeGreaterThan(-2.95)
      expect(z).toBeLessThan(4)
    }
  }
})
