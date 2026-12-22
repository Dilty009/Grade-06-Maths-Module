import { expect, test } from 'vitest'
import { SEEDS, seedQuestions, SIGHTS } from './estimates'
import { HUNDREDS, nearest, rounded, TENS, WALKS } from './numbers'

const lastAnswers = (level: (typeof TENS)[number]) => level.rounds.map((r) => r.question.steps.at(-1)!.answer)

test('rounding agrees with the answers of the teacher\'s guide', () => {
  expect(lastAnswers(TENS[1])).toEqual([60, 40, 80, 30, 120, 240, 270, 450, 650, 1000])
  expect(lastAnswers(TENS[2])).toEqual([240, 900, 150, 720, 30, 235])
  expect(lastAnswers(HUNDREDS[2])).toEqual([500, 200, 400, 1000, 600, 100, 400, 600, 800, 1000])
  expect(TENS[3].rounds.map((r) => r.question.steps.map((s) => s.answer))).toEqual([[55, 64], [65, 66], [35, 44], [25, 27]])
  expect(HUNDREDS[3].rounds.map((r) => r.question.steps.map((s) => s.answer))).toEqual([[300], [1000], [350, 449]])
})

test('every ball of a range rolls to its number', () => {
  for (const { rounds } of [...TENS, ...HUNDREDS]) for (const { hill } of rounds) if (hill.around) for (const n of hill.balls) expect(rounded(n, hill.unit)).toBe(hill.around)
})

test('in the rain the nearest building is right, and both are at halfway', () => {
  expect(WALKS.map(nearest)).toEqual([['ආපන ශාලාව'], ['පොත්හල'], ['ආපන ශාලාව', 'පොත්හල'], ['පන්ති කාමරය']])
})

test('sums that are written out have the right answers', () => {
  const steps = [...SIGHTS.map((s) => s.question), ...seedQuestions].flatMap((q) => q.steps)
  for (const { before = '', answer } of steps) {
    const sum = before.match(/^(\d+) ([×+÷]) (\d+) =$/)
    if (!sum) continue
    const [a, b] = [Number(sum[1]), Number(sum[3])]
    expect(answer, before).toBe(sum[2] === '×' ? a * b : sum[2] === '+' ? a + b : a / b)
  }
  expect(SIGHTS.map((s) => s.question.steps.map((q) => q.answer).at(-1))).toEqual([24, 60, 32, 2, 300, 8, 300])
  expect(SEEDS).toHaveLength(3)
})
