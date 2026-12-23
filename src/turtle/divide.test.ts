import { expect, test } from 'vitest'
import { afloat, digitsOf, divided, EMPTY, endOf, firstOf, HUNTS, isFinished, isOpen, lay, MANGOES, nextDigit, PRIMES, SECRET, SHARES, sidesOf, stepsOf, turnsOf } from './divide'

test('the ways of the book tell the truth about every number', () => {
  for (const { divisor, numbers } of HUNTS) for (const n of numbers) {
    const end = endOf(divisor, n)
    const yes = divisor === 7 ? end === 0 || end === 7 : divisor === 8 ? end === 0 : end % divisor === 0
    expect(yes, `${n} by ${divisor}`).toBe(n % divisor === 0)
    expect(stepsOf(divisor, n).at(-1)!.answer).toBe(end)
  }
})

test('the numbers go the way of the book and the teacher\'s guide', () => {
  expect(turnsOf(7, 252).map((t) => t.next)).toEqual([21, 0])
  expect(turnsOf(13, 3458).map((t) => t.next)).toEqual([273, 0])
  expect(turnsOf(13, 7254).map((t) => t.next)).toEqual([689, 13])
  expect(sidesOf(32857)).toMatchObject({ odd: [3, 8, 7], even: [2, 5], oddSum: 18, evenSum: 7, apart: 11 })
  expect(sidesOf(246968)).toMatchObject({ oddSum: 21, evenSum: 14 })
  expect(divided(252, 7)).toBe('252 = 7 × 36')
})

test('every hunt has something to find, and ends', () => {
  for (const h of HUNTS) {
    const found = h.numbers.filter((n) => n % h.divisor === 0)
    expect(found.length).toBeGreaterThan(1)
    expect(isFinished(h, [])).toBe(false)
    expect(isFinished(h, h.numbers)).toBe(true)
  }
})

test('gifts, mangoes and primes', () => {
  expect(SHARES.map((s) => s.count % s.to)).toEqual([3, 3, 2])
  expect(MANGOES).toBe(252)
  expect([0, 1, 2, 3].map(firstOf)).toEqual([4, 9, 25, 49])
  expect(afloat(4).filter((n) => n > 1)).toEqual(PRIMES)
  expect(PRIMES).toHaveLength(25)
})

test('only one number is the last secret, and hints lead to it', () => {
  let found: number[] = []
  const grow = (n: number, k: number) => {
    if (k === 9) return void found.push(n)
    for (let d = 1; d <= 9; d++) if (!digitsOf(n).includes(d) && (n * 10 + d) % (k + 1) === 0) grow(n * 10 + d, k + 1)
  }
  for (let d = 1; d <= 9; d++) grow(d, 1)
  expect(found).toEqual([SECRET])
  let row = lay(lay(EMPTY, 9, 0), 5, 8)
  for (let hint = nextDigit(row); hint; hint = nextDigit(row)) row = lay(row, hint.digit, hint.slot)
  expect(isOpen(row)).toBe(true)
  expect(lay(row, 3, 1).slice(0, 2)).toEqual([8, 3])
})
