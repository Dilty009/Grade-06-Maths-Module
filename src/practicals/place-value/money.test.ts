import { describe, expect, it } from 'vitest'
import { askedPlace, MONEY_PLACES, MONEY_VALUE, moneyDigits, placeOf, PURSES, totalOf } from './money'

describe('money', () => {
  it('has the amounts from the book', () => {
    expect(PURSES.map(totalOf)).toEqual([352, 705, 1204, 463, 5076, 3505])
  })

  it.each(PURSES)('purse $id: sorted money matches the digits without any carrying', (purse) => {
    const digits = moneyDigits(totalOf(purse))
    for (const place of MONEY_PLACES) {
      const inTray = purse.money.filter((v) => placeOf(v) === place).reduce((a, b) => a + b, 0)
      expect(inTray).toBe(digits[place] * MONEY_VALUE[place])
    }
  })

  it.each(PURSES)('purse $id: the asked digit appears once', (purse) => {
    expect(Object.values(moneyDigits(totalOf(purse))).filter((d) => d === purse.digit)).toHaveLength(1)
  })

  it('finds the place the book asks about', () => {
    expect(PURSES.map(askedPlace)).toEqual(['tens', 'ones', 'thousands', 'ones', 'tens', 'thousands'])
  })
})
