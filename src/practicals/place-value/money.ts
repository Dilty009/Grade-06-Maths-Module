import { L } from '../../lang'
export type MoneyPlace = 'thousands' | 'hundreds' | 'tens' | 'ones'
export const MONEY_PLACES: MoneyPlace[] = ['thousands', 'hundreds', 'tens', 'ones']
export const MONEY_VALUE: Record<MoneyPlace, number> = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 }

export interface Purse {
  id: string
  /** Page of the pupils' textbook. */
  page: number
  owner: string
  /** Notes and coins in rupees. */
  money: number[]
  /** The digit the book asks about. */
  digit: number
}

const times = (count: number, value: number) => Array.from({ length: count }, () => value)

// The six people of the pupils' textbook, with their money and the digit asked of each.
// Ajith has one note more in the English book. For Nipun and Ajith that book asks for digits that are not in their totals
// (1 and 2), so the digits of the Sinhala book are asked in both.
export const PURSES: Purse[] = [
  { id: '1', page: 5, owner: L('සුසන්ත', 'Susantha'), money: [...times(3, 100), ...times(5, 10), ...times(2, 1)], digit: 5 },
  { id: '2', page: 5, owner: L('චාමර', 'Chamara'), money: [500, ...times(2, 100), 5], digit: 5 },
  { id: '3', page: 6, owner: L('රවි', 'Ravi'), money: [1000, ...times(2, 100), ...times(4, 1)], digit: 1 },
  { id: '4', page: 6, owner: L('ලක්ෂ්මන්', 'Lakshman'), money: [...times(4, 100), ...times(3, 20), ...times(3, 1)], digit: 3 },
  { id: '5', page: 6, owner: L('නිපුන්', 'Nipun'), money: [5000, 50, 20, 5, 1], digit: 7 },
  { id: '6', page: 7, owner: L('අජිත්', 'Ajith'), money: L([...times(3, 1000), 500, 5], [...times(3, 1000), 500, 50, 5]), digit: 3 },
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
