import { expect, it } from 'vitest'
import { answerTo, MISSIONS, problemWith } from './missions'

it('has the right answer for each question in the book', () => {
  expect(MISSIONS.map(answerTo)).toEqual([98510, 90851, 10589, 985, 9850])
})

it('says what is wrong with a number', () => {
  const [largest, zeroInThousands, smallest, odd, even] = MISSIONS
  expect(problemWith(largest, [9, 8, 5, 1, 0])).toBeNull()
  expect(problemWith(largest, [9, 8, 5, 0, 1])).toBe('not-best')
  expect(problemWith(zeroInThousands, [9, 8, 5, 1, 0])).toBe('rule')
  expect(problemWith(smallest, [0, 1, 5, 8, 9])).toBe('leading-zero')
  expect(problemWith(odd, [9, 8, 0])).toBe('rule')
  expect(problemWith(even, [9, 8, 5, 1])).toBe('rule')
  expect(problemWith(even, [9, 8, 1, 0])).toBe('not-best')
})

it('offers each follow-up answer once', () => {
  for (const { then } of MISSIONS) if (then) expect(then.options.filter((o) => o === then.answer)).toHaveLength(1)
})
