import { describe, expect, it } from 'vitest'
import { allNumbers, CARD_SETS, digitsOf, makeQuestions, numberFrom, PLACE_VALUE, starsFor } from './logic'

describe('place value cards', () => {
  it.each(CARD_SETS)('group $id makes exactly 12 different three-digit numbers', (set) => {
    const numbers = allNumbers(set)
    expect(new Set(numbers).size).toBe(12)
    expect(numbers.every((n) => n >= 100 && n <= 999)).toBe(true)
  })

  it('has no number until every slot is filled', () => {
    expect(numberFrom({ hundreds: 5, tens: null, ones: 6 })).toBeNull()
    expect(numberFrom({ hundreds: 1, tens: 0, ones: 8 })).toBe(108)
  })

  it('asks only clear questions with one right option', () => {
    for (const set of CARD_SETS) {
      for (let i = 0; i < 200; i++) {
        const questions = makeQuestions(set)
        expect(new Set(questions.map((q) => q.place)).size).toBe(3)
        for (const q of questions) {
          expect(allNumbers(set)).toContain(q.number)
          expect(q.digit).toBeGreaterThan(0)
          expect(Object.values(digitsOf(q.number)).filter((d) => d === q.digit)).toHaveLength(1)
          expect(q.answer).toBe(q.digit * PLACE_VALUE[q.place])
          expect(q.options.filter((o) => o === q.answer)).toHaveLength(1)
        }
      }
    }
  })

  it('awards stars by first-try answers', () => {
    expect([0, 1, 2, 3].map((n) => starsFor(n, 3))).toEqual([1, 1, 2, 3])
  })
})
