import { expect, test } from 'vitest'
import { CLINIC_ROUNDS, clinicHint, PEOPLE, SCALE, signed } from './bmi'

test('the answers are the ones in the book', () => {
  const right = CLINIC_ROUNDS.map(({ question: { steps: [s] } }) => s.pick ? s.right!.join('') : s.right ?? s.answer)
  expect(right.slice(2)).toEqual(['F', 'DG', 'EF', 'CDG', 0])
})

test('everyone has a place on the line, and every wrong mark gets a hint', () => {
  for (const { value } of PEOPLE) expect(value > SCALE.from && value < SCALE.to).toBe(true)
  expect(clinicHint(-3, 3)).toContain('වම්')
  expect(clinicHint(6, 5)).toContain('6ක්')
  expect([signed(3), signed(-3), signed(0)]).toEqual(['+3', '−3', '0'])
})
