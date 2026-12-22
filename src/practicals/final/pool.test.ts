import { expect, it } from 'vitest'
import { COUNTRIES } from '../../countries'
import { ASKED, draw, finalStars, POOL } from './pool'

it('has a sound answer to every question', () => {
  for (const { step } of POOL) {
    expect(step.ask).toBeTruthy()
    if (step.options) {
      expect(new Set(step.options).size, step.ask).toBe(step.options.length)
      expect(step.right!.length).toBeGreaterThan(0)
      expect(step.options, step.ask).toEqual(expect.arrayContaining(step.right!))
      expect(step.right!.length).toBeLessThan(step.options.length)
    } else expect(Number.isInteger(step.answer) && step.answer! >= 0 && step.answer! < 1e8, step.ask).toBe(true)
  }
})
it('mixes every lesson of the country', () => {
  for (const { lessons } of COUNTRIES) for (let i = 0; i < 40; i++) {
    const trials = draw(lessons)
    expect(trials).toHaveLength(ASKED)
    expect(new Set(trials).size).toBe(ASKED)
    expect(new Set(trials.map((t) => t.lesson)).size).toBe(lessons.length)
  }
})
it('opens the gate with six lamps', () => expect([5, 6, 7, 8].map(finalStars)).toEqual([0, 1, 2, 3]))
