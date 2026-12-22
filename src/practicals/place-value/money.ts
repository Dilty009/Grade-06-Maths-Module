export type MoneyPlace = 'thousands' | 'hundreds' | 'tens' | 'ones'
export const MONEY_PLACES: MoneyPlace[] = ['thousands', 'hundreds', 'tens', 'ones']
export const MONEY_VALUE: Record<MoneyPlace, number> = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 }

export interface Purse {
  id: string
  owner: string
  /** Notes and coins in rupees. */
  money: number[]
  /** The digit the book asks about. */
  digit: number
}

const times = (count: number, value: number) => Array.from({ length: count }, () => value)

// The same amounts and digits as the student book, p. 5 to 7, with our own names.
export const PURSES: Purse[] = [
  { id: '1', owner: 'මල්කි', money: [...times(3, 100), ...times(5, 10), ...times(2, 1)], digit: 5 },
  { id: '2', owner: 'දිනේෂ්', money: [500, ...times(2, 100), 5], digit: 5 },
  { id: '3', owner: 'නදීෂා', money: [1000, ...times(2, 100), ...times(4, 1)], digit: 1 },
  { id: '4', owner: 'රිස්වාන්', money: [...times(4, 100), ...times(3, 20), ...times(3, 1)], digit: 3 },
  { id: '5', owner: 'කවිතා', money: [5000, 50, 20, 5, 1], digit: 7 },
  { id: '6', owner: 'ටෙහාන්', money: [...times(3, 1000), 500, 5], digit: 3 },
]

export const isCoin = (value: number) => value <= 10
export const totalOf = (purse: Purse) => purse.money.reduce((sum, value) => sum + value, 0)

/** The place a note or coin counts towards: Rs. 20 is 2 tens, so it belongs with the tens. */
export function placeOf(value: number): MoneyPlace {
  return MONEY_PLACES.find((place) => value >= MONEY_VALUE[place])!
}

export function moneyDigits(n: number): Record<MoneyPlace, number> {
  return {
    thousands: Math.floor(n / 1000) % 10,
    hundreds: Math.floor(n / 100) % 10,
    tens: Math.floor(n / 10) % 10,
    ones: n % 10,
  }
}

/** Where the asked digit stands in the total. */
export function askedPlace(purse: Purse): MoneyPlace {
  const digits = moneyDigits(totalOf(purse))
  return MONEY_PLACES.find((place) => digits[place] === purse.digit)!
}
