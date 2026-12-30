import { L } from '../lang'
import { spaced } from '../practicals/place-value/zones'

/**
 * Divisibility, pages 28 to 39. The book gives a way to find out whether a number is divisible by 7, 8, 11 or 13 without
 * dividing it. The numbers of activities 2 to 10 lie on the table, and the child tests the ones it chooses.
 */
export type Divisor = 7 | 8 | 11 | 13
export interface Hunt { id: string; label: string; divisor: Divisor; page: string; numbers: number[]; /** So many have to be tested. Without it every multiple has to be found. */ tests?: number }
const secret = (divisor: Divisor, page: string, numbers: number[]): Hunt => ({ id: `secret-${divisor}`, label: L(`${divisor}හි රහස`, `Secret of ${divisor}`), divisor, page, numbers, tests: 3 })
const hunt = (divisor: Divisor, page: string, numbers: number[]): Hunt => ({ id: `hunt-${divisor}`, label: L(`${divisor}න් බෙදෙන සංඛ්‍යා`, `Find the ${divisor}s`), divisor, page, numbers })
/** The first number of every secret is the one that the book works out. */
export const HUNTS: Hunt[] = [
  secret(7, '29-30', [252, 394, 973, 831, 986]),
  secret(8, '31-32', [1632, 520, 1544, 6163, 11784, 24000]),
  secret(11, '33-35', [32857, 451, 896, 532, 308, 1276, 4029, 86570]),
  secret(13, '36-37', [3458, 468, 893, 1638, 7254]),
  hunt(7, '30', [1068, 2351, 7457, 5768, 12569, 38731, 144989, 165578]),
  hunt(8, '32', [322, 484, 768, 1612, 7942, 5492, 17640]),
  hunt(11, '35', [594, 787, 1265, 3080, 3278, 6485, 137852, 246968, 12736, 42460, 37158, 78539]),
  hunt(13, '37', [559, 693, 1467, 3094, 4526, 7527, 26174, 44928]),
]
export const GIFTS_PART = 'gifts', PRIMES_PART = 'primes'
export const PARTS = [
  ...HUNTS.slice(0, 4).map(({ id, label }) => ({ id, label })), { id: GIFTS_PART, label: L('තෑගි පාර්සල්', 'Gift packs') }, { id: PRIMES_PART, label: L('ප්‍රථමක', 'Primes') },
  ...HUNTS.slice(4).map(({ id, label }) => ({ id, label })),
]

export const digitsOf = (n: number) => [...String(n)].map(Number)
/** 7 takes away twice the last digit, 13 nine times. */
export const TIMES: Partial<Record<Divisor, number>> = { 7: 2, 13: 9 }
export interface Turn { n: number; rest: number; last: number; product: number; next: number }
/** The way of 7 and 13, again and again until the number is small: one digit for 7, two digits for 13. */
export function turnsOf(divisor: Divisor, n: number): Turn[] {
  const times = TIMES[divisor]!, small = divisor === 7 ? 10 : 100
  const turns: Turn[] = []
  while (n >= small) {
    const rest = Math.floor(n / 10), last = n % 10, product = last * times
    turns.push({ n, rest, last, product, next: Math.abs(rest - product) })
    n = turns.at(-1)!.next
  }
  return turns
}
/** Places are counted from the ones place, which is the first and so odd. */
export const isOdd = (digits: number[], i: number) => (digits.length - i) % 2 === 1
export function sidesOf(n: number) {
  const digits = digitsOf(n)
  const odd = digits.filter((_, i) => isOdd(digits, i)), even = digits.filter((_, i) => !isOdd(digits, i))
  const sum = (d: number[]) => d.reduce((a, b) => a + b, 0)
  return { odd, even, oddSum: sum(odd), evenSum: sum(even), apart: Math.abs(sum(odd) - sum(even)) }
}
export const lastThree = (n: number) => n % 1000
const minus = (a: number, b: number) => `${Math.max(a, b)} − ${Math.min(a, b)}`

export interface Step { title: string; before: string; answer: number; hint: string }
/** What the child works out for a number, one answer after the other. After the last one it can tell. */
export function stepsOf(divisor: Divisor, n: number): Step[] {
  if (divisor === 8) {
    const last = lastThree(n)
    const near = last - (last % 8)
    return [
      ...(n > 999 ? [{ title: L('අවසන් ඉලක්කම් තුනෙන් සෑදෙන සංඛ්‍යාව ලියන්න', 'Take the last three digits only'), before: '', answer: last, hint: L('දකුණු පැත්තේ ඉලක්කම් තුන පමණක් ගන්න', 'Only the three digits on the right') }] : []),
      { title: L(`${last}, 8න් බෙදූ විට ලැබෙන ඉතිරිය කීය ද?`, `Divide ${last} by 8. What is the remainder?`), before: L('ඉතිරිය', 'Remainder'), answer: last % 8, hint: near ? L(`8 × ${near / 8} = ${near}. එය ${last}න් අඩු කරන්න`, `8 × ${near / 8} = ${near}. How many are left after that?`) : L('බිංදුව බෙදූ විට ඉතිරියක් නොලැබේ', 'Nothing is left when we divide zero') },
    ]
  }
  if (divisor === 11) {
    const { odd, even, oddSum, evenSum, apart } = sidesOf(n)
    return [
      { title: L('ඔත්තේ ස්ථානවල ඇති ඉලක්කම්වල එකතුව කීය ද?', 'Add the digits in the odd places'), before: `${odd.join(' + ')} =`, answer: oddSum, hint: L('රෝස පාට ඉලක්කම් එකතු කරන්න', 'Add the pink digits') },
      { title: L('ඉරට්ට ස්ථානවල ඇති ඉලක්කම්වල එකතුව කීය ද?', 'Add the digits in the even places'), before: `${even.join(' + ')} =`, answer: evenSum, hint: L('නිල් පාට ඉලක්කම් එකතු කරන්න', 'Add the blue digits') },
      { title: L('එම එකතු දෙකේ වෙනස කීය ද?', 'Find the difference of the two sums'), before: `${minus(oddSum, evenSum)} =`, answer: apart, hint: L('විශාල සංඛ්‍යාවෙන් කුඩා සංඛ්‍යාව අඩු කරන්න', 'Take the smaller one from the larger one') },
    ]
  }
  const times = TIMES[divisor]!
  return turnsOf(divisor, n).flatMap(({ n, rest, last, product, next }) => [
    { title: L(`${spaced(n)}හි එකස්ථානයේ ඉලක්කම ${times}න් ගුණ කරන්න`, `Multiply the ones digit of ${spaced(n)} by ${times}`), before: `${last} × ${times} =`, answer: product, hint: L(`${last} බැගින් ${times} වරක් එකතු කළ විට කීය ද?`, `What do you get when you add ${last} together ${times} times?`) },
    { title: L(`ඉතිරි ඉලක්කම්වලින් සෑදෙන සංඛ්‍යාව ${spaced(rest)} වේ. එම සංඛ්‍යා දෙකේ වෙනස කීය ද?`, `The other digits make ${spaced(rest)}. Find the difference`), before: `${minus(rest, product)} =`, answer: next, hint: L('විශාල සංඛ්‍යාවෙන් කුඩා සංඛ්‍යාව අඩු කරන්න', 'Take the smaller one from the larger one') },
  ])
}
/** The small number at the end, by which the child decides. */
export const endOf = (divisor: Divisor, n: number) => (divisor === 8 ? lastThree(n) % 8 : divisor === 11 ? sidesOf(n).apart : (turnsOf(divisor, n).at(-1)?.next ?? n))
/** What the book writes in its red box, for the number at the end. */
export const RULE: Record<Divisor, string> = {
  7: L('7න් බෙදෙන්නේ අවසානයේ 0 හෝ 7 ලැබේ නම් පමණි', 'It is divisible by 7 only if we end at 0 or 7'),
  8: L('8න් බෙදෙන්නේ ඉතිරිය 0 නම් පමණි', 'It is divisible by 8 only if the remainder is 0'),
  11: L('11න් බෙදෙන්නේ වෙනස 0 නම්, නැතහොත් එය 11න් බෙදේ නම් පමණි', 'It is divisible by 11 only if the difference is 0 or divisible by 11'),
  13: L('13න් බෙදෙන්නේ අවසානයේ 0 හෝ 13, 26, 39, 52, 65, 78, 91 ලැබේ නම් පමණි', 'It is divisible by 13 only if we end at 0 or at 13, 26, 39, 52, 65, 78 or 91'),
}
export const divided = (n: number, d: number) => (n % d ? L(`${spaced(n)} ÷ ${d} = ${spaced(Math.floor(n / d))}, ඉතිරිය ${n % d}`, `${spaced(n)} ÷ ${d} = ${spaced(Math.floor(n / d))}, remainder ${n % d}`) : `${spaced(n)} = ${d} × ${spaced(n / d)}`)
export const isFinished = ({ divisor, numbers, tests }: Hunt, tested: number[]) => (tests ? tested.length >= tests : numbers.every((n) => n % divisor || tested.includes(n)))

/** Activity 1: gifts for 4 girls and 5 boys, and a heap of mangoes. */
export const GIRLS = 4, BOYS = 5, HEAP = 250, ROW = 18
export interface Share { id: string; name: string; count: number; to: number; title: string; colour: string }
export const SHARES: Share[] = [
  { id: 'books', name: L('අභ්‍යාස පොත්', 'Exercise books'), count: 75, to: GIRLS + BOYS, colour: '#f08c2e', title: L('අභ්‍යාස පොත් 75ක්, ළමයින් 9 දෙනෙකු අතර සමාන ව බෙදූ විට ඉතිරි වන පොත් ගණන කීය ද?', 'Share 75 books equally among 9 children. How many are left?') },
  { id: 'blue', name: L('නිල් පෑන්', 'Blue pens'), count: 27, to: GIRLS, colour: '#2f73d0', title: L('නිල් පෑන් 27ක්, ගැහැණු ළමයින් 4 දෙනෙකු අතර සමාන ව බෙදූ විට ඉතිරි වන පෑන් ගණන කීය ද?', 'Share 27 blue pens among the 4 girls. How many are left?') },
  { id: 'black', name: L('කළු පෑන්', 'Black pens'), count: 27, to: BOYS, colour: '#3b4650', title: L('කළු පෑන් 27ක්, පිරිමි ළමයින් 5 දෙනෙකු අතර සමාන ව බෙදූ විට ඉතිරි වන පෑන් ගණන කීය ද?', 'Share 27 black pens among the 5 boys. How many are left?') },
]
/** The first number over 250 that 2, 3 and 6 divide. */
export const MANGOES = (() => { let n = HEAP + 1; while (n % 2 || n % 3 || n % 6) n++; return n })()

/** Activity 13: the primes up to 100. The multiples of 2, 3, 5 and 7 sink one after the other. */
export const WAVES = [2, 3, 5, 7]
export const isPrime = (n: number) => n > 1 && !Array.from({ length: n }, (_, i) => i).some((d) => d > 1 && n % d === 0)
export const PRIMES = Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime)
/** What is left after so many waves. 1 leaves with the last of them, as it is no prime. */
export const afloat = (waves: number) => Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => WAVES.slice(0, waves).every((w) => n === w || n % w) && (n > 1 || waves <= WAVES.length))
/** The first number that a wave sinks: smaller multiples are gone already. */
export const firstOf = (wave: number) => afloat(wave).find((n) => n > WAVES[wave] && n % WAVES[wave] === 0)!

/** Activity 12, the last secret: the digits 1 to 9, once each. */
export const SECRET = 381654729
export type Row = (number | null)[]
export const EMPTY: Row = Array(9).fill(null)
/** The number that the first k digits make, once they all lie there. */
export const firstDigits = (row: Row, k: number) => (row.slice(0, k).includes(null) ? null : Number(row.slice(0, k).join('')))
export type Lamp = 'right' | 'wrong' | 'dark'
export const lampOf = (row: Row, k: number): Lamp => { const n = firstDigits(row, k); return n === null ? 'dark' : n % k ? 'wrong' : 'right' }
export const isOpen = (row: Row) => !row.includes(null) && row.every((_, i) => lampOf(row, i + 1) === 'right')
/** Lays a digit. If something lies there, the two change places. */
export function lay(row: Row, digit: number, slot: number | null): Row {
  const from = row.indexOf(digit), next = [...row]
  if (from >= 0) next[from] = slot === null ? null : row[slot]
  if (slot !== null) next[slot] = digit
  return next
}
/** The first place where the digit of the answer does not lie yet. */
export function nextDigit(row: Row, order = [4, 0, 1, 2, 3, 5, 6, 7, 8]) {
  const digits = digitsOf(SECRET), slot = order.find((i) => row[i] !== digits[i])
  return slot === undefined ? null : { slot, digit: digits[slot] }
}
