import { L } from '../../lang'
import type { Bulbs } from '../bulbs'
import { choices } from '../bulbs'
import type { Card } from '../CardScene'
import type { Tray } from '../factors/levels'
import { factorsOf } from '../factors/numbers'
import type { Heap } from '../heap'
import { spaced } from '../place-value/zones'
import { choose, one, pad, pick, type Step } from '../question'
import type { QuizLevel } from '../QuizLesson'
import type { Thing } from '../../three/things'
import { evens, isComposite, isOdd, isPrime, isSquare, isTriangular, letter, odds, sum, triangular, upTo } from './kinds'

export type Show = Heap | Bulbs | Card
  | { kind: 'sign'; bars: 1 | 2; day: number; may: boolean | null }
  | { kind: 'strip'; terms: number[] }
  | { kind: 'word'; numbers: number[]; known: number }
type Level = QuizLevel<Show>
type Round = Level['rounds'][number]

const ODD = L('ඔත්තේ', 'Odd')
const EVEN = L('ඉරට්ට', 'Even')
const kind = (n: number) => (isOdd(n) ? ODD : EVEN)
const picking = (step: Step, columns?: number): Round => ({ question: one(step), show: choices(step.pick!, columns) })
const columns = (thing: Thing, list: number[], sign?: string): Heap => ({ kind: 'heap', thing, n: sum(list), columns: list, sign })

/* ---- Odd and even, pp. 188-193 ---- */
const paired = (n: number): Round => ({
  question: {
    text: L(`තිත් ${n}`, `${n} dots`), steps: [
      pad(L(`තිත් ${n}ක් දෙක බැගින් යුගල කරන්න. ලැබෙන යුගල ගණන කීය ද?`, `Let us pair ${n} dots, two by two. How many pairs are there?`), L('යුගල', 'Pairs'), Math.floor(n / 2), L('තිත් දෙක බැගින් වෙන් කරන්න', 'Put the dots together in twos'), L(`නිවැරදියි! යුගල ${Math.floor(n / 2)}කි`, `Correct! ${Math.floor(n / 2)} pairs`)),
      choose(L('යුගල කළ පසු තනි ව ඉතිරි වන තිතක් ඇත් ද?', 'Is there a dot left alone?'), [L('ඇත', 'Yes, there is'), L('නැත', 'No')], isOdd(n) ? L('ඇත', 'Yes, there is') : L('නැත', 'No'), L('සෑම තිතකට ම යුගලයක් ලැබී ඇත් දැයි බලන්න', 'See whether every dot has a friend'), L(`නිවැරදියි! ${n}, ${kind(n)} සංඛ්‍යාවකි`, `Correct! ${n} is an ${kind(n).toLowerCase()} number`)),
    ],
  },
  show: (s) => ({ kind: 'heap', thing: 'dot', n, rows: s.step ? 2 : undefined, sign: String(n) }),
})
const parking = (bars: 1 | 2, day: number): Round => {
  const may = isOdd(day) !== (bars === 1)
  return {
    question: one(choose(L(`මාර්තු ${day} දින, සචිත්ගේ පියාට මෙම පුවරුව අසල වාහනය නැවැත්විය හැකි ද?`, `It is March ${day}. Can Sachith's father park the vehicle near this sign?`), [L('හැකි ය', 'Yes, he can'), L('නොහැකි ය', 'No, he cannot')], may ? L('හැකි ය', 'Yes, he can') : L('නොහැකි ය', 'No, he cannot'), bars === 1 ? L('එක් ඉරකින් දැක්වෙන්නේ, ඔත්තේ දිනවල වාහන නැවැත්වීම තහනම් බව යි', 'One line: parking on odd days prohibited') : L('ඉරි දෙකකින් දැක්වෙන්නේ, ඉරට්ට දිනවල වාහන නැවැත්වීම තහනම් බව යි', 'Two lines: parking on even days prohibited'), L(`නිවැරදියි! ${day}, ${kind(day)} සංඛ්‍යාවකි`, `Correct! ${day} is an ${kind(day).toLowerCase()} number`))),
    show: (s) => ({ kind: 'sign', bars, day, may: s.solved ? may : null }),
  }
}
const month = (bars: 1 | 2): Round => {
  const banned = (day: number) => isOdd(day) === (bars === 1)
  return {
    question: one(pad(L(`මාර්තු මාසයේ දින 31ක් ඇත. ${bars === 1 ? 'එක් ඉරක්' : 'ඉරි දෙකක්'} ඇති පුවරුව අසල වාහන නැවැත්විය නොහැකි දින ගණන කීය ද?`, `There are 31 days in March. On how many days is parking prohibited near the sign with ${bars === 1 ? 'one line' : 'two lines'}?`), L('දින', 'Days'), upTo(31).filter(banned).length, L(`${bars === 1 ? '1, 3, 5, 7' : '2, 4, 6, 8'}… ලෙස 31 දක්වා ගණන් කරන්න`, `Count ${bars === 1 ? '1, 3, 5, 7' : '2, 4, 6, 8'}… up to 31`), L('නිවැරදියි! දින දර්ශනයේ බල්බ බලන්න', 'Correct! Look at the bulbs on the calendar'))),
    show: (s) => ({ kind: 'bulbs', columns: 7, count: 31, colours: [bars === 1 ? '#ff5a5a' : '#ffd21f'], labels: upTo(31).map(String), lit: upTo(31).map((d) => s.solved && banned(d)) }),
  }
}
const added = (a: number, b: number): Round => ({
  question: { text: `${a} + ${b} = ${a + b}`, steps: [
    pad(L(`ඔත්තේ සංඛ්‍යා දෙකක් එකතු කරන්න: ${a} + ${b}`, `Let us add two odd numbers: ${a} + ${b}`), `${a} + ${b} =`, a + b, L('තනි තිත් දෙක එක් වී යුගලයක් සෑදේ', 'The two lonely dots come together and make a pair'), L(`නිවැරදියි! ${a + b}`, `Correct! ${a + b}`)),
    choose(L(`${a + b}, ඔත්තේ සංඛ්‍යාවක් ද, ඉරට්ට සංඛ්‍යාවක් ද?`, `Is ${a + b} odd or even?`), [ODD, EVEN], EVEN, L('එකස්ථානයේ ඉලක්කම බලන්න', 'Look at the digit at the ones place'), L('නිවැරදියි! ඉරට්ට', 'Correct! Even')),
  ] },
  show: (s) => ({ kind: 'heap', thing: 'dot', n: s.step ? a + b : a, rows: 2, sign: `${a} + ${b}` }),
})
/** p. 192, in the order of the book. The numbers are only examples. */
export const RULES: [number, '+' | '−', number][] = [[6, '+', 4], [10, '−', 4], [6, '+', 3], [10, '−', 3], [5, '+', 3], [9, '−', 4], [9, '−', 5]]
export const outcome = ([a, sign, b]: (typeof RULES)[number]) => (sign === '+' ? a + b : a - b)
const rule = (r: (typeof RULES)[number]): Round => {
  const [a, sign, b] = r
  const n = outcome(r)
  return {
    question: one(choose(L(`${kind(a)} සංඛ්‍යාවක් ${sign} ${kind(b)} සංඛ්‍යාවක් = ?`, `${kind(a)} number ${sign} ${kind(b)} number = ?`), [L(`${ODD} සංඛ්‍යාවක්`, `${ODD} number`), L(`${EVEN} සංඛ්‍යාවක්`, `${EVEN} number`)], L(`${kind(n)} සංඛ්‍යාවක්`, `${kind(n)} number`), L(`උදාහරණයක් සුළු කර බලන්න: ${a} ${sign} ${b}`, `Try an example: ${a} ${sign} ${b}`), L(`නිවැරදියි! ${a} ${sign} ${b} = ${n}`, `Correct! ${a} ${sign} ${b} = ${n}`))),
    show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? n : a, rows: 2, sign: s.solved ? `${a} ${sign} ${b} = ${n}` : `${a} ${sign} ${b}` }),
  }
}
const DIGITS = upTo(9, 0)
export const ODD_EVEN: Level[] = [
  {
    id: '1', page: '188-189', label: L('සචිත්ගේ තිත් රටාව', 'Sachith\'s dot pattern'), start: L('රටාව 6, 7 සහ 8 දක්වා සම්පූර්ණ කරමු', 'Let us complete the pattern for 6, 7 and 8'), title: L('ඔත්තේ සහ ඉරට්ට සංඛ්‍යා වෙන් කර ඇත!', 'You sorted odd and even!'), rounds: [
      ...[5, 6, 7, 8].map(paired),
      picking(pick(L('1 සිට 8 දක්වා සංඛ්‍යා අතරින්, ඉතිරියක් නොමැති ව යුගල කළ හැකි සංඛ්‍යා සියල්ල තෝරන්න', 'Which numbers from 1 to 8 can be represented as pairs?'), upTo(8), (n) => !isOdd(n), L('තනි තිතක් ඉතිරි නොවිය යුතු ය', 'No dot can be left alone'), L('නිවැරදියි! 2, 4, 6, 8. මේවා ඉරට්ට සංඛ්‍යා වේ', 'Correct! 2, 4, 6, 8. These are even numbers'))),
      picking(pick(L('1 සිට 8 දක්වා සංඛ්‍යා අතරින්, යුගල කළ විට එකක් ඉතිරි වන සංඛ්‍යා සියල්ල තෝරන්න', 'Which numbers leave one when represented as pairs?'), upTo(8), isOdd, L('2න් බෙදූ විට 1ක් ඉතිරි වන සංඛ්‍යා සොයන්න', 'The ones with remainder 1 when divided by 2'), L('නිවැරදියි! 1, 3, 5, 7. මේවා ඔත්තේ සංඛ්‍යා වේ', 'Correct! 1, 3, 5, 7. These are odd numbers'))),
      { question: one(choose(L('අභියෝගයකි! බිංදුව (0) ඉරට්ට සංඛ්‍යාවක් ද?', 'Challenge! Is “0” an even number?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('ඔව්', 'Yes'), L('0, 2න් බෙදූ විට ඉතිරියක් ලැබේ ද?', 'Is there a remainder when 0 is divided by 2?'), L('නිවැරදියි! 0 ÷ 2 = 0. ඉතිරියක් නැත', 'Correct! 0 ÷ 2 = 0, no remainder'))), show: { kind: 'card', number: '0' } },
    ],
  },
  {
    id: '2', page: '189-191', label: L('වාහන නැවැත්වීම තහනම්', 'Parking prohibited'), start: L('පුවරුවේ ඉරි ගණන බලන්න', 'Look at the number of lines on the sign'), title: L('නියමිත දිනවල වාහන නවතා ඇත!', 'You parked on the right days!'), rounds: [
      parking(1, 7), parking(2, 7), parking(2, 12), parking(1, 12), parking(1, 23), parking(2, 30), month(1), month(2),
      picking(pick(L('ඔත්තේ සංඛ්‍යාවල එකස්ථානයේ තිබිය හැකි ඉලක්කම් සියල්ල තෝරන්න', 'What are the digits at the ones place of odd numbers?'), DIGITS, isOdd, '1, 3, 5… 11, 13, 15…', L('නිවැරදියි! 1, 3, 5, 7, 9', 'Correct! 1, 3, 5, 7, 9'))),
      picking(pick(L('ඉරට්ට සංඛ්‍යාවල එකස්ථානයේ තිබිය හැකි ඉලක්කම් සියල්ල තෝරන්න', 'What are the digits at the ones place of even numbers?'), DIGITS, (n) => !isOdd(n), '2, 4, 6, 8, 10, 12…', L('නිවැරදියි! 0, 2, 4, 6, 8', 'Correct! 0, 2, 4, 6, 8'))),
    ],
  },
  {
    id: '3', page: '191', label: L('ඔත්තේ ද, ඉරට්ට ද?', 'Odd or even?'), start: L('එක් එක් සංඛ්‍යාව නිවැරදි දොරටුවට යවන්න', 'Send each number through the right gate'), title: L('සෑම සංඛ්‍යාවක් ම නිවැරදි ස්ථානයේ ඇත!', 'Every number is in the right place!'), rounds: [64, 1, 100, 27, 332, 99, 448, 56, 7035].map((n): Round => ({
      question: one(choose(`${spaced(n)}?`, [ODD, EVEN], kind(n), L('එකස්ථානයේ ඉලක්කම පමණක් බලන්න', 'Look only at the digit at the ones place'), L(`නිවැරදියි! අවසන් ඉලක්කම ${n % 10} වේ`, `Correct! The last digit is ${n % 10}`))),
      show: (s) => ({ kind: 'card', number: String(n), tail: 1, gates: { left: '1 3 5 7 9', right: '0 2 4 6 8', names: [ODD, EVEN], gone: s.solved ? (isOdd(n) ? 'left' : 'right') : undefined } }),
    })),
  },
  {
    id: '4', page: '192', label: L('එකතු කිරීම සහ අඩු කිරීම', 'Adding and subtracting'), start: L('තනි තිත් දෙකක් එකතු වූ විට කුමක් සිදු වේ ද?', 'What happens when two lonely dots meet?'), title: L('රීති හත ම සොයා ගෙන ඇත!', 'You found all seven rules!'), rounds: [
      added(5, 3), added(23, 7), added(1, 67),
      { question: one(choose(L('"ඔත්තේ සංඛ්‍යාවකින් ඔත්තේ සංඛ්‍යාවක් අඩු කළ විට ද ඉරට්ට සංඛ්‍යාවක් ලැබේ" යැයි මධුරි පවසයි. එම ප්‍රකාශය නිවැරදි ද, වැරදි ද?', 'Madhuri says that when an odd number is subtracted from another odd number, the answer is also even. Is her statement true or false?'), [L('නිවැරදි ය', 'True'), L('වැරදි ය', 'False')], L('නිවැරදි ය', 'True'), L('උදාහරණයක් ලෙස 9 − 5 සුළු කර බලන්න', 'Look at 9 − 5'), L('නිවැරදියි! 9 − 5 = 4. තනි තිත් දෙක ම ඉවත් වේ', 'Correct! 9 − 5 = 4. Both lonely dots go away'))), show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? 4 : 9, rows: 2, sign: '9 − 5' }) },
      ...RULES.map(rule),
    ],
  },
  {
    id: '5', page: '193', label: L('මැකී ගිය ඉලක්කම', 'The deleted digit'), start: L('ඉඟි තුනක් ඇසුරෙන් සොයමු', 'Find it with three hints'), title: L('මැකී ගිය ඉලක්කම සොයා ගෙන ඇත!', 'You found the deleted digit!'), rounds: [{
      question: { text: L('එම සංඛ්‍යාව 3 547 වේ', 'The number is 3 547'), steps: [
        pick(L('35_7 සංඛ්‍යාවේ එක් ඉලක්කමක් මැකී ගොස් ඇත. එම සංඛ්‍යාව පිහිටන්නේ 3 530 සහ 3 570 අතර ය. මැකී ගිය ඉලක්කමට තිබිය හැකි අගයන් සියල්ල තෝරන්න', '35_7. The number is between 3 530 and 3 570. Which digits are possible?'), DIGITS, (d) => 3507 + d * 10 > 3530 && 3507 + d * 10 < 3570, L('3 537, 3 547… සංඛ්‍යාව 3 570ට වඩා අඩු විය යුතු ය', '3 537, 3 547… It must be less than 3 570'), L('නිවැරදියි! 3, 4, 5, 6', 'Correct! 3, 4, 5, 6')),
        pick(L('මැකී ගිය ඉලක්කම ඉරට්ට සංඛ්‍යාවකි. දැන් එයට තිබිය හැකි අගයන් සියල්ල තෝරන්න', 'The deleted digit is an even number. What is left now?'), [3, 4, 5, 6], (d) => !isOdd(d), L('2න් බෙදෙන ඉලක්කම් සොයන්න', 'The ones divisible by 2'), L('නිවැරදියි! 4 හෝ 6', 'Correct! 4 or 6')),
        pad(L('මැකී ගිය ඉලක්කම 2හි ගුණාකාරයකි. එහෙත් 3හි ගුණාකාරයක් නොවේ. එම ඉලක්කම කීය ද?', 'It is a multiple of two but not a multiple of 3. What is the digit?'), '35_7 →', 4, '6 = 3 × 2', L('ඉතා හොඳයි! 3 547', 'Excellent! 3 547')),
      ] },
      show: (s) => ({ kind: 'card', number: s.solved ? '3547' : '35_7' }),
    }],
  },
]

/* ---- Prime and composite, pp. 193-196 ---- */
export const EGGS: Tray = { id: '1', page: '193-194', thing: 'egg', numbers: [12], story: L('බිත්තර', 'Eggs') }
const counted = (n: number): Round => ({
  question: one(pad(L(`${n}ට ඇති සාධක ගණන කීය ද?`, `How many factors does ${n} have?`), L('සාධක', 'Factors'), factorsOf(n).length, L(`${n}, 1න්, 2න්, 3න්… බෙදා බලන්න`, `Divide ${n} by 1, by 2, by 3…`), L(`නිවැරදියි! ${factorsOf(n).join(', ')}`, `Correct! ${factorsOf(n).join(', ')}`))),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
const claim = (text: string, right: boolean, hint: string, praise: string, n: number): Round => ({
  question: one(choose(text, [L('✓ නිවැරදි ය', '✓ Correct'), L('✗ වැරදි ය', '✗ Incorrect')], right ? L('✓ නිවැරදි ය', '✓ Correct') : L('✗ වැරදි ය', '✗ Incorrect'), hint, praise)),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
/** Level 1 is played in Trays.tsx. */
export const PRIMES: Level[] = [
  {
    id: '2', page: '194-195', label: L('සාධක ගණන් කරමු', 'Count the factors'), start: L('1 සිට 12 දක්වා වගුව පුරවමු', 'Let us fill the table from 1 to 12'), title: L('ප්‍රථමක සංඛ්‍යා සොයා ගෙන ඇත!', 'You discovered prime numbers!'), rounds: [
      ...upTo(11, 5).map(counted),
      picking(pick(L('1 සිට 12 දක්වා සංඛ්‍යා අතරින්, එකිනෙකට වෙනස් සාධක 2ක් පමණක් ඇති සංඛ්‍යා සියල්ල තෝරන්න', 'Which numbers from 1 to 12 have two distinct factors only?'), upTo(12), isPrime, L('එම සාධක දෙක 1 සහ එම සංඛ්‍යාව ම වේ', 'Only 1 and the number itself'), L('නිවැරදියි! 2, 3, 5, 7, 11. මේවා ප්‍රථමක සංඛ්‍යා වේ', 'Correct! 2, 3, 5, 7, 11. These are prime numbers'))),
      picking(pick(L('1 සිට 12 දක්වා සංඛ්‍යා අතරින්, සාධක 2කට වඩා ඇති සංඛ්‍යා සියල්ල තෝරන්න', 'Which numbers have more than two distinct factors?'), upTo(12), isComposite, L('1ට ඇත්තේ එක් සාධකයක් පමණි', '1 has only one factor'), L('නිවැරදියි! 4, 6, 8, 9, 10, 12. මේවා සංයුත සංඛ්‍යා වේ', 'Correct! 4, 6, 8, 9, 10, 12. These are composite numbers'))),
    ],
  },
  {
    id: '3', page: '195-196', label: L('නිවැරදි ද, වැරදි ද?', 'Correct or incorrect?'), start: L('ප්‍රකාශය කියවා, එය නිවැරදි ද, වැරදි ද යන්න තෝරන්න', 'Think, then answer'), title: L('ප්‍රථමක සංඛ්‍යා පිළිබඳ ප්‍රශ්න නිම කර ඇත!', 'You know about prime numbers!'), rounds: [
      claim(L('1 ප්‍රථමක සංඛ්‍යාවකි', '1 is a prime number'), false, L('1ට ඇති සාධක ගණන කීය ද?', 'How many factors does 1 have?'), L('නිවැරදියි! 1ට ඇත්තේ එක් සාධකයක් පමණි', 'Correct! 1 has only one factor'), 1),
      claim(L('ප්‍රථමක සංඛ්‍යාවකට ඇත්තේ එකිනෙකට වෙනස් සාධක දෙකක් පමණි', 'A prime number has only two distinct factors'), true, L('7හි සාධක: 1, 7', 'Factors of 7: 1, 7'), L('නිවැරදියි! එම සාධක දෙක 1 සහ එම සංඛ්‍යාව ම වේ', 'Correct! 1 and the number itself'), 7),
      claim(L('ප්‍රථමක සංඛ්‍යා අතරින් ඉරට්ට වන එක ම සංඛ්‍යාව 2 වේ', 'The only even prime number is 2'), true, L('අනෙක් සියලු ඉරට්ට සංඛ්‍යා 2න් ද බෙදේ', 'All the other even numbers are divisible by 2 as well'), L('නිවැරදියි! එවැනි සංඛ්‍යාව 2 පමණි', 'Correct! Only 2'), 2),
      claim(L('අඩු ම ප්‍රථමක සංඛ්‍යාව 2 වේ', 'The smallest prime number is 2'), true, L('1 ප්‍රථමක සංඛ්‍යාවක් නොවේ', '1 is not prime'), L('නිවැරදියි! 2', 'Correct! 2'), 2),
      claim(L('ප්‍රථමක සංඛ්‍යා සියල්ල ම ඔත්තේ සංඛ්‍යා වේ', 'Prime numbers are only odd numbers'), false, L('2 යන සංඛ්‍යාව සිතා බලන්න', 'Think about 2'), L('නිවැරදියි! 2 ඉරට්ට සංඛ්‍යාවක් වුවත් ප්‍රථමක සංඛ්‍යාවකි', 'Correct! 2 is even, but it is prime'), 2),
      claim(L('9 ප්‍රථමක සංඛ්‍යාවකි', '9 is a prime number'), false, L('බිත්තර 9ක්, සමාන පේළි 3කට සකස් කළ හැකි ද?', 'Can 9 eggs be packed in 3 rows?'), L('නිවැරදියි! 9 = 3 × 3', 'Correct! 9 = 3 × 3'), 9),
    ],
  },
  {
    id: '4', page: '196', label: L('ප්‍රථමක සංඛ්‍යා සොයමු', 'Prime hunt'), start: L('එකිනෙකට වෙනස් සාධක දෙකක් පමණක් ඇති සංඛ්‍යා සොයමු', 'Find the ones with only two factors'), title: L('ප්‍රථමක සංඛ්‍යා සෙවීමට ඔබ දක්ෂ ය!', 'You are a prime hunter!'), rounds: [
      picking(pick(L('20ට අඩු ප්‍රථමක සංඛ්‍යා සියල්ල තෝරන්න', 'Choose all the prime numbers smaller than 20'), upTo(19), isPrime, L('2 සහ 3 හැර, 2න් හෝ 3න් බෙදෙන සංඛ්‍යා ඉවත් කරන්න', 'Take away the ones divisible by 2 and by 3 (but not 2 and 3 themselves)'), L('ඉතා හොඳයි! 2, 3, 5, 7, 11, 13, 17, 19', 'Excellent! 2, 3, 5, 7, 11, 13, 17, 19'))),
      { question: { text: L('20 සහ 30 අතර සංයුත සංඛ්‍යා', 'Composite numbers between 20 and 30'), steps: [
        pick(L('20 සහ 30 අතර ඇති සංයුත සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the composite numbers between 20 and 30'), upTo(29, 21), isComposite, L('23ට සහ 29ට ඇති සාධක සිතා බලන්න', 'Think about 23 and 29'), L('නිවැරදියි! 21, 22, 24, 25, 26, 27, 28', 'Correct! 21, 22, 24, 25, 26, 27, 28')),
        pad(L('20 සහ 30 අතර ඇති සංයුත සංඛ්‍යා ගණන කීය ද?', 'How many of them are there?'), L('ගණන', 'Number'), 7, L('දැල්වෙන බල්බ ගණන් කරන්න', 'Count the bulbs that are lit'), L('නිවැරදියි! 7කි', 'Correct! 7')),
      ] }, show: choices(upTo(29, 21)) },
      { question: one(pad(L('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කුමක් ද?', 'What is the largest prime number less than 100?'), '', 97, L('99 = 9 × 11, 98 = 2 × 49. මීළඟට 97 පරීක්ෂා කරන්න', '99 = 9 × 11, 98 = 2 × 49. What comes next?'), L('ඉතා හොඳයි! 97', 'Excellent! 97'))), show: (s) => ({ kind: 'card', number: s.solved ? '97' : '100' }) },
    ],
  },
  { id: '5', page: '196', label: L('1 සිට 40 දක්වා', 'From 1 to 40'), start: L('ප්‍රථමක සංඛ්‍යා සහිත බල්බ දල්වමු', 'Light up the prime numbers'), title: L('40 දක්වා ප්‍රථමක සංඛ්‍යා සොයා ගෙන ඇත!', 'The prime numbers up to 40!'), rounds: [picking(pick(L('වගුවේ ඇති ප්‍රථමක සංඛ්‍යා සියල්ල තෝරන්න', 'Choose all the prime numbers shown in the table'), upTo(40), isPrime, L('2, 3 සහ 5 හැර, 2න්, 3න් හෝ 5න් බෙදෙන සංඛ්‍යා ඉවත් කරන්න', 'Take away the ones divisible by 2, by 3 and by 5 as you go'), L('ඉතා හොඳයි! 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37', 'Excellent! 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37')), 8)] },
]

/* ---- Square and triangular, pp. 197-200 ---- */
const NTH = ['', L('පළමු', '1st'), L('දෙවන', '2nd'), L('තෙවන', '3rd'), L('සිව්වන', '4th'), L('පස්වන', '5th'), L('හයවන', '6th')]
export const SHAPES: Level[] = [
  {
    id: '1', page: '197-198', label: L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), start: L('සචිත් උද්‍යානයේ බිම් ඇතුරුම් ගල් අතුරයි', 'Sachith is laying paving blocks in his garden'), title: L('උද්‍යානයේ ගල් අතුරා ඇත!', 'You paved the garden!'), rounds: [
      ...upTo(5).map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්ම සඳහා අවශ්‍ය ගල් ගණන කීය ද?`, `How many paving blocks are needed for the ${NTH[k]} set up?`), `${k} × ${k} =`, k * k, L(`පේළි ${k}කි. එක් පේළියක ගල් ${k}කි`, `${k} ${k === 1 ? 'row' : 'rows'} with ${k} in each row`), L(`නිවැරදියි! ${k * k} = ${k} × ${k}`, `Correct! ${k * k} = ${k} × ${k}`))), show: (s) => ({ kind: 'heap', thing: 'paver', n: s.solved ? k * k : Math.max(1, (k - 1) ** 2), rows: s.solved ? k : Math.max(1, k - 1), sign: s.solved ? `${k} × ${k} = ${k * k}` : undefined }) })),
      { question: one(choose(L('1, 4, 9, 16, 25 යන සංඛ්‍යා හඳුන්වන නම කුමක් ද?', '1, 4, 9, 16, 25. What are these numbers called?'), [L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('ප්‍රථමක සංඛ්‍යා', 'Prime numbers')], L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ගල්වලින් සෑදී ඇති හැඩය බලන්න', 'Look at the shape made by the blocks'), L('නිවැරදියි! සෑම පැත්තක ම ගල් ගණන සමාන ය', 'Correct! Every side has the same number of blocks'))), show: { kind: 'heap', thing: 'paver', n: 25, rows: 5 } },
    ],
  },
  {
    id: '2', page: '199', label: L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), start: L('සචිත්ගේ නිවසේ පටු මඟ අලංකාර කරමු', 'Let us decorate the alley of Sachith\'s house'), title: L('පටු මඟ අලංකාර කර ඇත!', 'The alley looks beautiful!'), rounds: [
      ...upTo(6).map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්ම සඳහා අවශ්‍ය ගල් ගණන කීය ද?`, `How many paving blocks are needed for the ${NTH[k]} set up?`), k === 1 ? '' : `${upTo(k).join(' + ')} =`, triangular(k), k === 1 ? L('එක් ගලක් පමණි', 'Just one block') : L(`පෙර සැකැස්මේ ගල් ගණනට තවත් ${k}ක් එකතු කරන්න`, `Add ${k} more to the one before`), L(`නිවැරදියි! ${triangular(k)}`, `Correct! ${triangular(k)}`))), show: (s) => { const w = s.solved ? k : Math.max(1, k - 1); return { kind: 'heap', thing: 'paver', n: triangular(w), triangle: w, sign: s.solved && k > 1 ? `${upTo(k).join('+')} = ${triangular(k)}` : undefined } } })),
      { question: one(choose(L('1, 3, 6, 10, 15, 21 යන සංඛ්‍යා හඳුන්වන නම කුමක් ද?', '1, 3, 6, 10, 15, 21. What are these called?'), [L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('ඉරට්ට සංඛ්‍යා', 'Even numbers')], L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('ගල්වලින් සෑදී ඇති හැඩය බලන්න', 'Look at the shape'), L('නිවැරදියි! ත්‍රිකෝණ සංඛ්‍යා', 'Correct! Triangular numbers'))), show: { kind: 'heap', thing: 'paver', n: 21, triangle: 6 } },
    ],
  },
  {
    id: '3', page: '200', label: L('1 සිට 10 දක්වා', 'From 1 to 10'), start: L('එක් සංඛ්‍යාවක් වර්ග කිහිපයකට අයත් විය හැකි ය', 'One number can belong to several types'), title: L('සෑම සංඛ්‍යාවක් ම වර්ග කර ඇත!', 'A place for every number!'), rounds: [
      picking(pick(L('1 සිට 10 දක්වා ඇති ප්‍රථමක සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the prime numbers'), upTo(10), isPrime, L('එකිනෙකට වෙනස් සාධක දෙකක් පමණක් ඇති සංඛ්‍යා සොයන්න', 'Two factors'), L('නිවැරදියි! 2, 3, 5, 7', 'Correct! 2, 3, 5, 7'))), picking(pick(L('1 සිට 10 දක්වා ඇති ත්‍රිකෝණ සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the triangular numbers'), upTo(10), isTriangular, '1, 1 + 2, 1 + 2 + 3…', L('නිවැරදියි! 1, 3, 6, 10', 'Correct! 1, 3, 6, 10'))),
      picking(pick(L('1 සිට 10 දක්වා ඇති සංයුත සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the composite numbers'), upTo(10), isComposite, L('සාධක දෙකකට වඩා ඇති සංඛ්‍යා සොයන්න', 'More than two factors'), L('නිවැරදියි! 4, 6, 8, 9, 10', 'Correct! 4, 6, 8, 9, 10'))), picking(pick(L('1 සිට 10 දක්වා ඇති සමචතුරස්‍ර සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the square numbers'), upTo(10), isSquare, '1 × 1, 2 × 2…', L('නිවැරදියි! 1, 4, 9', 'Correct! 1, 4, 9'))),
    ],
  },
  {
    id: '4', page: '200', label: L('100 දක්වා සමචතුරස්‍ර සංඛ්‍යා', 'Squares up to 100'), start: '1 × 1, 2 × 2, 3 × 3…', title: L('සමචතුරස්‍ර සංඛ්‍යාවල රහසක් සොයා ගෙන ඇත!', 'You found a secret of the squares!'), rounds: [
      picking(pick(L('1 සිට 100 දක්වා ඇති සමචතුරස්‍ර සංඛ්‍යා 10 තෝරන්න', 'Choose the 10 square numbers from 1 to 100'), [1, 4, 8, 9, 16, 20, 25, 36, 40, 49, 60, 64, 72, 81, 90, 100], isSquare, '6 × 6, 7 × 7, 8 × 8…', L('නිවැරදියි! 1, 4, 9, 16, 25, 36, 49, 64, 81, 100', 'Correct! 1, 4, 9, 16, 25, 36, 49, 64, 81, 100'))),
      { question: { text: '9 + 16 = 25', steps: [
        pad(L('තෙවන සමචතුරස්‍ර සංඛ්‍යාව කීය ද?', 'What is the third square number?'), '3 × 3 =', 9, L('3 × 3 හි අගය සොයන්න', '3 three times'), L('නිවැරදියි! 9', 'Correct! 9')), pad(L('සිව්වන සමචතුරස්‍ර සංඛ්‍යාව කීය ද?', 'What is the fourth square number?'), '4 × 4 =', 16, L('4 × 4 හි අගය සොයන්න', '4 four times'), L('නිවැරදියි! 16', 'Correct! 16')),
        pad(L('තෙවන සහ සිව්වන සමචතුරස්‍ර සංඛ්‍යා දෙකේ එකතුව කීය ද?', 'Let us find their sum'), '9 + 16 =', 25, '10 + 15', L('නිවැරදියි! 25', 'Correct! 25')), choose(L('25, පහත කුමන වර්ගයේ සංඛ්‍යාවක් ද?', 'What type of number is 25?'), [L('සමචතුරස්‍ර', 'Square'), L('ත්‍රිකෝණ', 'Triangular'), L('ප්‍රථමක', 'Prime')], L('සමචතුරස්‍ර', 'Square'), '5 × 5?', L('ඉතා හොඳයි! 5 × 5 = 25', 'Excellent! 5 × 5 = 25')),
      ] }, show: (s) => [{ kind: 'heap', thing: 'paver', n: 9 }, { kind: 'heap', thing: 'paver', n: 9, rows: 3, sign: '9' }, { kind: 'heap', thing: 'paver', n: 16, rows: 4, sign: '16' }, { kind: 'heap', thing: 'paver', n: 25, sign: '9 + 16 = 25' }, { kind: 'heap', thing: 'paver', n: 25, rows: 5, sign: '5 × 5 = 25' }][s.step] as Heap },
    ],
  },
]

/* ---- Patterns, pp. 201-208 ---- */
const named = (list: string, right: string): Step => choose(L(`${list}… යන සංඛ්‍යා රටාව හඳුන්වන නම කුමක් ද?`, `${list}… What is the name of this pattern?`), [L('ඉරට්ට සංඛ්‍යා', 'Even numbers'), L('ඔත්තේ සංඛ්‍යා', 'Odd numbers'), L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers')], right, L('එකස්ථානයේ ඉලක්කම් බලන්න', 'Look at the digits at the ones place'), L(`නිවැරදියි! ${right}`, `Correct! ${right}`))
/** Coins or counters in a growing row of columns: `before` of them, and `after` once it is answered. */
const grow = (step: Step, thing: Thing, before: number[], after: number[] = before): Round => ({ question: one(step), show: (s) => columns(thing, s.solved ? after : before) })
const CLUES: { id: string; word: string; clues: [string, number, string][] }[] = [
  { id: '6', word: 'NUMBER', clues: [
    [L('1 සිට පිළිවෙළට ගත් විට, 7 වන ඉරට්ට සංඛ්‍යාව කීය ද?', '7th even number from 1 in order'), 14, '2, 4, 6, 8…'], [L('6 වන ත්‍රිකෝණ සංඛ්‍යාව කීය ද?', '6th triangular number'), triangular(6), '1 + 2 + 3 + 4 + 5 + 6'], [L('14ට ආසන්න ම ප්‍රථමක සංඛ්‍යාව කීය ද?', 'The nearest prime number to 14'), 13, L('එය 13 ද, 15 ද? එම සංඛ්‍යාවල සාධක බලන්න', '13 or 15? Look at the factors')],
    [L('අඩු ම ප්‍රථමක සංඛ්‍යාව කීය ද?', 'The smallest prime number'), 2, L('1 ප්‍රථමක සංඛ්‍යාවක් නොවේ', '1 is not prime')], [L('දෙවන ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළ විට ලැබෙන සංඛ්‍යාව කීය ද?', 'Obtained when 2 is added to the second triangular number'), 5, L('දෙවන ත්‍රිකෝණ සංඛ්‍යාව 1 + 2 වේ', 'The second triangular number is 1 + 2')], [L('සිව්වන සමචතුරස්‍ර සංඛ්‍යාවට 2ක් එකතු කළ විට ලැබෙන සංඛ්‍යාව කීය ද?', 'Obtained when 2 is added to the fourth square number'), 18, L('4 × 4 සොයා, එයට 2ක් එකතු කරන්න', '4 × 4, and 2 more')],
  ] },
  { id: '7', word: 'SCHOOL', clues: [
    [L('18ට වඩා විශාල, 18ට ආසන්න ම ප්‍රථමක සංඛ්‍යාව කීය ද?', 'The prime number greater than and nearest to 18'), 19, L('18ට පසු එන සංඛ්‍යාව බලන්න', 'Look at the one that comes after 18')], [L('දෙවන ත්‍රිකෝණ සංඛ්‍යාව කීය ද?', 'The second triangular number'), 3, '1 + 2'], [L('තෙවන සමචතුරස්‍ර සංඛ්‍යාවට වඩා 1ක් අඩු සංඛ්‍යාව කීය ද?', 'The number one less than the third square number'), 8, '3 × 3 − 1'],
    [L('පස්වන ත්‍රිකෝණ සංඛ්‍යාව කීය ද?', 'Fifth triangular number'), triangular(5), '1 + 2 + 3 + 4 + 5'], [L('1 සිට පිළිවෙළට ගත් විට, 8 වන ඔත්තේ සංඛ්‍යාව කීය ද?', '8th odd number from 1 in order'), 15, '1, 3, 5, 7…'], [L('සිව්වන ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළ විට ලැබෙන සංඛ්‍යාව කීය ද?', 'Obtained by adding 2 to the fourth triangular number'), 12, L('1 + 2 + 3 + 4 සොයා, එයට 2ක් එකතු කරන්න', '1 + 2 + 3 + 4, and 2 more')],
  ] },
  { id: '8', word: 'YEAR', clues: [
    [L('පස්වන සමචතුරස්‍ර සංඛ්‍යාව කීය ද?', 'The fifth square number'), 25, '5 × 5'], [L('පළමු ප්‍රථමක සංඛ්‍යා දෙකේ එකතුව කීය ද?', 'The sum of the first two prime numbers'), 5, L('පළමු ප්‍රථමක සංඛ්‍යාව 2 වේ. එයට මීළඟ ප්‍රථමක සංඛ්‍යාව එකතු කරන්න', '2 and the next one')], [L('ප්‍රථමක ද නොවන, සංයුත ද නොවන සංඛ්‍යාව කීය ද?', 'This number is neither a prime number nor a composite number'), 1, L('එක් සාධකයක් පමණක් ඇති සංඛ්‍යාව සොයන්න', 'The number with only one factor')], [L('තෙවන සමචතුරස්‍ර සංඛ්‍යාව 2න් ගුණ කළ විට ලැබෙන සංඛ්‍යාව කීය ද?', 'Obtained by multiplying the third square number by 2'), 18, '9 × 2'],
  ] },
]
export const PATTERNS: Level[] = [
  {
    id: '1', page: '202', label: L('සලිතාගේ කැටය', 'Salitha\'s till'), start: L('සලිතා කැටයට පළමු දිනයේ රු. 2ක් ද, දෙවන දිනයේ රු. 4ක් ද, තෙවන දිනයේ රු. 6ක් ද දමයි', 'Rs. 2 on the first day, Rs. 4 on the second day, Rs. 6 on the third day'), title: L('හිස් පලඳනාව සඳහා අවශ්‍ය මුදල එකතු වී ඇත!', 'There is enough money for the hair pin!'), rounds: [
      grow(named('2, 4, 6', L('ඉරට්ට සංඛ්‍යා', 'Even numbers')), 'coin', evens(3)), grow(pad(L('එම රටාවට අනුව, සලිතා සිව්වන දිනයේ කැටයට දමන මුදල කීය ද?', 'How much did Salitha put in on the fourth day?'), L('රු.', 'Rs.'), 8, L('6ට 2ක් එකතු කරන්න', 'Add 2 to 6'), L('නිවැරදියි! රු. 8කි', 'Correct! Rs. 8')), 'coin', evens(3), evens(4)), grow(pad(L('එම රටාවට අනුව, සලිතා පස්වන දිනයේ කැටයට දමන මුදල කීය ද?', 'And on the fifth day?'), L('රු.', 'Rs.'), 10, L('8ට 2ක් එකතු කරන්න', '8 and 2 more'), L('නිවැරදියි! රු. 10කි', 'Correct! Rs. 10')), 'coin', evens(4), evens(5)),
      grow(pad(L('සලිතා කැටයට රු. 14ක් දමන්නේ කීවන දිනයේ ද?', 'On which day did Salitha put Rs. 14 into the till?'), L('දිනය', 'Day'), 7, '2 × ? = 14', L('නිවැරදියි! 7 වන දිනයේ ය', 'Correct! On the 7th day')), 'coin', evens(5), evens(7)), grow(pad(L('පළමු සතිය අවසානයේ කැටයේ ඇති මුළු මුදල කීය ද?', 'What is the total amount in the till at the end of the first week?'), '2+4+6+8+10+12+14 =', 56, L('2 + 14 = 16, 4 + 12 = 16, 6 + 10 = 16. තවත් 8ක් ඇත', '2 + 14 = 16, 4 + 12 = 16, 6 + 10 = 16, and 8 more'), L('නිවැරදියි! රු. 56කි', 'Correct! Rs. 56')), 'coin', evens(7)),
      grow(pad(L('හිස් පලඳනාවේ මිල රු. 110කි. එම මුදල එකතු කිරීමට දින කීයක් ගත වේ ද?', 'The hair pin costs Rs. 110. For how many days should she collect money?'), L('දින', 'Days'), 10, L('56ට 16, 18 සහ 20 පිළිවෙළින් එකතු කරන්න', 'Go on from 56, adding 16, 18 and 20'), L('නිවැරදියි! දින 10කි', 'Correct! 10 days')), 'coin', evens(7), evens(10)),
      grow(pad(L('සලිතාගේ යෙහෙළිය ඇගේ කැටයට දිනෙන් දින රු. 1, 3, 5… ලෙස මුදල් දමන්නී ය. එම දින 10 තුළ ඇය එකතු කරන මුළු මුදල කීය ද?', 'Salitha\'s friend puts in Rs. 1, 3, 5… How much does she collect in those 10 days?'), L('රු.', 'Rs.'), 100, L('ඇය සෑම දිනක ම දමන්නේ සලිතාට වඩා රු. 1ක් අඩුවෙනි', 'It is Rs. 1 less than Salitha every day'), L('ඉතා හොඳයි! 110 − 10 = 100', 'Excellent! 110 − 10 = 100')), 'coin', odds(3), odds(10)),
    ],
  },
  {
    id: '2', page: '203', label: L('සාරියේ පබළු මෝස්තරය', 'The bead design on the saree'), start: L('සාරියේ මෝස්තර සකස් කර ඇත්තේ ත්‍රිකෝණ සංඛ්‍යා රටාවට ය', 'The design of the saree follows a triangular number pattern'), title: L('සාරිය අලංකාර කර ඇත!', 'The saree looks beautiful!'), rounds: [
      ...[2, 3, 4].map((k): Round => grow(pad(L(`සාරියේ ${NTH[k - 1]} මෝස්තරයේ ඇති පබළු ගණන කීය ද?`, `How many beads are in the ${NTH[k - 1]} term of the saree pattern?`), `${upTo(k).join(' + ')} =`, triangular(k), L('එක් එක් තීරුවේ පබළු ගණන් කරන්න', 'Count the columns one by one'), L(`නිවැරදියි! ${triangular(k)}`, `Correct! ${triangular(k)}`)), 'bead', upTo(k))),
      grow(pad(L('සාරියේ හයවන මෝස්තරයේ අවසන් තීරුවේ පබළු 7ක් ඇත. එම මෝස්තරයේ ඇති මුළු පබළු ගණන කීය ද?', 'How many beads are in the 6th term of the saree pattern? Its last column has 7'), '1+2+3+4+5+6+7 =', 28, L('21ට 7ක් එකතු කරන්න', '21 and 7 more'), L('නිවැරදියි! 28', 'Correct! 28')), 'bead', upTo(4), upTo(7)),
      { question: { text: L('පහළ ම පේළියේ පබළු 12කි', '12 beads in the last row'), steps: [pad(L('මෝස්තරයක පහළ ම පේළියේ පබළු 12ක් ඇත. එම මෝස්තරයෙන් දැක්වෙන්නේ කීවන ත්‍රිකෝණ සංඛ්‍යාව ද?', 'There are 12 beads in the last row of a term. Which triangular number is represented by that?'), L('වන', 'Number'), 12, L('පළමු මෝස්තරයේ පහළ ම පේළියේ පබළු 1ක් ද, දෙවන මෝස්තරයේ 2ක් ද ඇත', 'The last row of the first one has 1, of the second one has 2…'), L('නිවැරදියි! 12 වන ත්‍රිකෝණ සංඛ්‍යාව යි', 'Correct! The 12th one')), pad(L('12 වන ත්‍රිකෝණ සංඛ්‍යාවේ අගය කීය ද?', 'What is the value of that triangular number?'), '1 + 2 + … + 12 =', triangular(12), L('1 + 12 = 13. එවැනි යුගල 6ක් ඇත', '1 + 12 = 13. There are 6 pairs like that'), L('ඉතා හොඳයි! 13 × 6 = 78', 'Excellent! 13 × 6 = 78'))] }, show: (s) => columns('bead', s.step ? upTo(12) : [12]) },
    ],
  },
  {
    id: '3', page: '204-205', label: L('කුෂන් කවරය', 'The cushion cover'), start: L('පබළුවලින් සෑදූ සමචතුරස්‍ර සංඛ්‍යා රටාවකි', 'A square number pattern made with beads'), title: L('කුෂන් කවරය නිම කර ඇත!', 'The cushion cover is finished!'), rounds: [
      ...[4, 5].map((k): Round => ({ question: one(pad(L(`1, 4, 9… රටාවට අනුව, ${NTH[k]} කොටුවේ ඇති පබළු ගණන කීය ද?`, `1, 4, 9… How many beads are in the ${NTH[k]} square?`), `${k} × ${k} =`, k * k, L(`පේළි ${k}කි. එක් පේළියක පබළු ${k}කි`, `${k} rows with ${k} in each row`), L(`නිවැරදියි! ${k * k}`, `Correct! ${k * k}`))), show: (s) => ({ kind: 'heap', thing: 'bead', n: s.solved ? k * k : (k - 1) ** 2, rows: s.solved ? k : k - 1 }) })),
      { question: one(pick(L('25, එක ළඟ ඇති ත්‍රිකෝණ සංඛ්‍යා දෙකක එකතුවකි. එම සංඛ්‍යා දෙක තෝරන්න', '25 is the sum of two consecutive triangular numbers. Choose those two'), [3, 6, 10, 15, 21], (n) => n === 10 || n === 15, L('සංඛ්‍යා දෙකේ එකතුව 25 විය යුතු ය', 'Their sum must be 25'), L('නිවැරදියි! 10 + 15 = 25', 'Correct! 10 + 15 = 25'))), show: (s) => (s.solved ? { kind: 'heap', thing: 'bead', n: 25, rows: 5, sign: '10 + 15 = 25' } : columns('bead', upTo(5))) },
      { question: one(pad(L('එක් කුෂන් කවරයක් සඳහා අවශ්‍ය මුළු පබළු ගණන කීය ද?', 'How many beads are needed for one cushion cover?'), '1 + 4 + 9 + 16 + 25 =', 55, '25 + 16 = 41, 41 + 9 = 50', L('ඉතා හොඳයි! පබළු 55කි', 'Excellent! 55 beads'))), show: columns('bead', [1, 4, 9, 16, 25]) },
    ],
  },
  {
    id: '4', page: '206', label: L('රටාව දිගට ම ලියමු', 'Continue the pattern'), start: L('රටාවේ රහස සොයමු', 'Let us find the secret of the pattern'), title: L('රටා දෙක ම හඳුනා ගෙන ඇත!', 'You know both patterns!'), rounds: [
      grow(pad(L('2, 4, 6, 8, 10… රටාවේ මීළඟ පදය කීය ද?', '2, 4, 6, 8, 10… What is the next term?'), '', 12, L('සෑම පදයක් ම පෙර පදයට වඩා 2ක් වැඩි ය', 'It is 2 more every time'), L('නිවැරදියි! 12', 'Correct! 12')), 'counter', evens(5), evens(6)), grow(pad(L('2, 4, 6, 8, 10, 12… රටාවේ මීළඟ පදය කීය ද?', 'And the one after that?'), '12,', 14, L('12ට 2ක් එකතු කරන්න', '12 and 2 more'), L('නිවැරදියි! 14', 'Correct! 14')), 'counter', evens(6), evens(7)), grow(named('2, 4, 6, 8, 10', L('ඉරට්ට සංඛ්‍යා', 'Even numbers')), 'counter', evens(7)),
      grow(pad(L('2, 4, 6, 8… රටාවේ 9 වන පදය කීය ද?', 'What is the 9th term of this pattern?'), '2 × 9 =', 18, L('පළමු පදය 2 × 1 ද, දෙවන පදය 2 × 2 ද වේ', 'The first one is 2 × 1, the second one is 2 × 2'), L('නිවැරදියි! 18', 'Correct! 18')), 'counter', evens(7), evens(9)), grow(pad(L('26, මෙම රටාවේ කීවන පදය ද?', 'Which term of this pattern is 26?'), '2 × ? = 26.', 13, L('26, 2න් බෙදන්න', 'Divide 26 by 2'), L('නිවැරදියි! 13 වන පදය යි', 'Correct! The 13th term')), 'counter', evens(9), evens(13)),
      grow(pad(L('1, 3, 5, 7… රටාවේ මීළඟ පදය කීය ද?', '1, 3, 5, 7… What is the next term?'), '', 9, L('7ට 2ක් එකතු කරන්න', '7 and 2 more'), L('නිවැරදියි! 9', 'Correct! 9')), 'counter', odds(4), odds(5)), grow(pad(L('1, 3, 5, 7, 9… රටාවේ මීළඟ පදය කීය ද?', 'And the one after that?'), '9,', 11, L('9ට 2ක් එකතු කරන්න', '9 and 2 more'), L('නිවැරදියි! 11', 'Correct! 11')), 'counter', odds(5), odds(6)), grow(named('1, 3, 5, 7', L('ඔත්තේ සංඛ්‍යා', 'Odd numbers')), 'counter', odds(6)),
      grow(pad(L('1, 3, 5, 7… රටාවේ 12 වන පදය කීය ද?', 'What is the 12th term of this pattern?'), '2 × 12 − 1 =', 23, L('12 වන ඉරට්ට සංඛ්‍යාව 24 වේ. මෙම පදය ඊට වඩා 1ක් අඩු ය', 'The 12th even number is 24. This is 1 less'), L('නිවැරදියි! 23', 'Correct! 23')), 'counter', odds(6), odds(12)), grow(pad(L('31, මෙම රටාවේ කීවන පදය ද?', 'Which term of this pattern is 31?'), '', 16, L('31ට 1ක් එකතු කර, 2න් බෙදන්න', 'Add 1 to 31 and divide by 2'), L('ඉතා හොඳයි! 16 වන පදය යි', 'Excellent! The 16th term')), 'counter', odds(12), odds(16)),
    ],
  },
  {
    id: '5', page: '206-207', label: L('ත්‍රිකෝණ පටිය සහ PVC බට', 'Triangle strip and PVC pipes'), start: L('හැඩ ගණන් කරමු', 'Let us count the shapes'), title: L('බට සියල්ල ගණන් කර ඇත!', 'You counted all the pipes!'), rounds: [
      ...[1, 2, 3].map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්මේ ඇති ත්‍රිකෝණ ගණන කීය ද?`, `How many triangles are in the ${NTH[k]} set up?`), L('ත්‍රිකෝණ', 'Triangles'), 2 * k - 1, L('කොළ පාට සහ කහ පාට ත්‍රිකෝණ සියල්ල ගණන් කරන්න', 'Both the green ones and the yellow ones'), L(`නිවැරදියි! ${2 * k - 1}`, `Correct! ${2 * k - 1}`))), show: { kind: 'strip', terms: upTo(k) } })),
      { question: one(named('1, 3, 5', L('ඔත්තේ සංඛ්‍යා', 'Odd numbers'))), show: { kind: 'strip', terms: [1, 2, 3] } },
      { question: { text: '7 + 9 = 16', steps: [pad(L('රටාවට අනුව, සිව්වන සැකැස්මේ ඇති ත්‍රිකෝණ ගණන කීය ද?', 'How many triangles are in the 4th set up?'), L('ත්‍රිකෝණ', 'Triangles'), 7, L('5ට 2ක් එකතු කරන්න', '5 and 2 more'), L('නිවැරදියි! 7', 'Correct! 7')), pad(L('රටාවට අනුව, පස්වන සැකැස්මේ ඇති ත්‍රිකෝණ ගණන කීය ද?', 'And in the 5th set up?'), L('ත්‍රිකෝණ', 'Triangles'), 9, L('7ට 2ක් එකතු කරන්න', '7 and 2 more'), L('නිවැරදියි! 9', 'Correct! 9')), pad(L('සිව්වන සහ පස්වන සැකැස්ම දෙකේ ඇති මුළු ත්‍රිකෝණ ගණන කීය ද?', 'What is the sum of those two?'), '7 + 9 =', 16, L('7ට 9ක් එකතු කරන්න', '7 and 9 more'), L('නිවැරදියි! 16 සමචතුරස්‍ර සංඛ්‍යාවකි', 'Correct! 16, a square number'))] }, show: (s) => ({ kind: 'strip', terms: upTo(3 + Math.min(2, s.step)) }) },
      { question: one(choose(L('"මෙම රටාවේ එක ළඟ ඇති ඕනෑ ම සංඛ්‍යා දෙකක එකතුව සමචතුරස්‍ර සංඛ්‍යාවකි" යැයි සාරතී පවසයි. ඔබ එම ප්‍රකාශයට එකඟ ද?', 'Sarathi says that the sum of any two consecutive terms of this pattern is a square number. Do you agree?'), [L('එකඟ වෙමි', 'I agree'), L('එකඟ නොවෙමි', 'I do not agree')], L('එකඟ නොවෙමි', 'I do not agree'), L('උදාහරණයක් ලෙස 3 + 5 සුළු කර බලන්න', 'Look at 3 + 5'), L('නිවැරදියි! 3 + 5 = 8. එය සමචතුරස්‍ර සංඛ්‍යාවක් නොවේ', 'Correct! 3 + 5 = 8, and that is not a square number'))), show: { kind: 'strip', terms: [2, 3] } },
      { question: { text: L('PVC බට 66කි', '66 PVC pipes'), steps: [pad(L('PVC බට ගොඩක පහළ ම පේළියේ බට 11ක් ඇත. ඉහළට යන විට පේළියකට බට එක බැගින් අඩු වේ. ඉහළ ම පේළියේ ඇත්තේ එක් බටයකි. මුළු බට ගණන කීය ද?', 'There are 11 PVC pipes in the bottom row. Each row above has one less, and there is one pipe on the top. What is the total number of pipes?'), '11+10+9+…+1 =', 66, L('11 + 1 = 12, 10 + 2 = 12… එවැනි යුගල 5කි. තවත් 6ක් ඇත', '11 + 1 = 12, 10 + 2 = 12… 5 pairs like that, and 6 more'), L('නිවැරදියි! බට 66කි', 'Correct! 66 pipes')), pad(L('66, කීවන ත්‍රිකෝණ සංඛ්‍යාව ද?', 'Which triangular number is represented by 66?'), L('වන', 'Number'), 11, L('පහළ ම පේළියේ බට ගණන බලන්න', 'Look at the number of pipes in the bottom row'), L('ඉතා හොඳයි! 11 වන ත්‍රිකෝණ සංඛ්‍යාව යි', 'Excellent! The 11th one'))] }, show: { kind: 'heap', thing: 'pipe', n: 66, pile: 11 } },
    ],
  },
  ...CLUES.map(({ id, word, clues }): Level => ({
    id, page: '207-208', label: L('රහස් වචනය', 'Secret word'), start: L('සංඛ්‍යාව සොයන්න. එවිට එයට ගැළපෙන අකුර දිස් වේ. A = 1, B = 2, C = 3…', 'Find the number and its letter appears. A = 1, B = 2, C = 3…'), title: L(`රහස් වචනය: ${word}`, `The secret word: ${word}`),
    rounds: clues.map(([text, n, hint], i) => ({ question: one(pad(text, '', n, hint, L(`නිවැරදියි! ${n} = ${letter(n)}`, `Correct! ${n} = ${letter(n)}`))), show: (s) => ({ kind: 'word', numbers: clues.map((c) => c[1]), known: i + (s.solved ? 1 : 0) }) })),
  })),
]
