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
      pad(L(`තිත් ${n}ක්, දෙක දෙක යුගල කරමු. යුගල කීයද?`, `Let us pair ${n} dots, two by two. How many pairs are there?`), L('යුගල', 'Pairs'), Math.floor(n / 2), L('තිත් දෙක ගානේ එකතු කරන්න', 'Put the dots together in twos'), L(`හරි! යුගල ${Math.floor(n / 2)}යි`, `Correct! ${Math.floor(n / 2)} pairs`)),
      choose(L('තනියෙන් ඉතිරි වෙන තිතක් තියෙනවද?', 'Is there a dot left alone?'), [L('තියෙනවා', 'Yes, there is'), L('නැහැ', 'No')], isOdd(n) ? L('තියෙනවා', 'Yes, there is') : L('නැහැ', 'No'), L('හැම තිතකට ම යාළුවෙක් ඉන්නවද බලන්න', 'See whether every dot has a friend'), L(`හරි! ${n}, ${kind(n)} සංඛ්‍යාවක්`, `Correct! ${n} is an ${kind(n).toLowerCase()} number`)),
    ],
  },
  show: (s) => ({ kind: 'heap', thing: 'dot', n, rows: s.step ? 2 : undefined, sign: String(n) }),
})
const parking = (bars: 1 | 2, day: number): Round => {
  const may = isOdd(day) !== (bars === 1)
  return {
    question: one(choose(L(`මාර්තු ${day}. සචිත්ගේ තාත්තාට මේ පුවරුව ළඟ වාහනේ නවත්වන්න පුළුවන්ද?`, `It is March ${day}. Can Sachith's father park the vehicle near this sign?`), [L('පුළුවන්', 'Yes, he can'), L('බැහැ', 'No, he cannot')], may ? L('පුළුවන්', 'Yes, he can') : L('බැහැ', 'No, he cannot'), bars === 1 ? L('එක ඉරයි: ඔත්තේ දිනවල නවත්වන්න තහනම්', 'One line: parking on odd days prohibited') : L('ඉරි දෙකයි: ඉරට්ට දිනවල නවත්වන්න තහනම්', 'Two lines: parking on even days prohibited'), L(`හරි! ${day}, ${kind(day)} සංඛ්‍යාවක්`, `Correct! ${day} is an ${kind(day).toLowerCase()} number`))),
    show: (s) => ({ kind: 'sign', bars, day, may: s.solved ? may : null }),
  }
}
const month = (bars: 1 | 2): Round => {
  const banned = (day: number) => isOdd(day) === (bars === 1)
  return {
    question: one(pad(L(`මාර්තු මාසේ දවස් 31යි. ${bars === 1 ? 'එක ඉරක්' : 'ඉරි දෙකක්'} තියෙන පුවරුව ළඟ නවත්වන්න බැරි දවස් කීයද?`, `There are 31 days in March. On how many days is parking prohibited near the sign with ${bars === 1 ? 'one line' : 'two lines'}?`), L('දවස්', 'Days'), upTo(31).filter(banned).length, L(`${bars === 1 ? '1, 3, 5, 7' : '2, 4, 6, 8'}… කියලා 31 වෙනකල් ගණන් කරන්න`, `Count ${bars === 1 ? '1, 3, 5, 7' : '2, 4, 6, 8'}… up to 31`), L('හරි! කැලැන්ඩරේ බල්බ බලන්න', 'Correct! Look at the bulbs on the calendar'))),
    show: (s) => ({ kind: 'bulbs', columns: 7, count: 31, colours: [bars === 1 ? '#ff5a5a' : '#ffd21f'], labels: upTo(31).map(String), lit: upTo(31).map((d) => s.solved && banned(d)) }),
  }
}
const added = (a: number, b: number): Round => ({
  question: { text: `${a} + ${b} = ${a + b}`, steps: [
    pad(L(`ඔත්තේ සංඛ්‍යා දෙකක් එකතු කරමු: ${a} + ${b}`, `Let us add two odd numbers: ${a} + ${b}`), `${a} + ${b} =`, a + b, L('තනි තිත් දෙක එකතු වෙලා යුගලක් හැදෙනවා', 'The two lonely dots come together and make a pair'), L(`හරි! ${a + b}`, `Correct! ${a + b}`)),
    choose(L(`${a + b}, ඔත්තේ ද ඉරට්ට ද?`, `Is ${a + b} odd or even?`), [ODD, EVEN], EVEN, L('එකස්ථානයේ ඉලක්කම බලන්න', 'Look at the digit at the ones place'), L('හරි! ඉරට්ට', 'Correct! Even')),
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
    question: one(choose(L(`${kind(a)} සංඛ්‍යාවක් ${sign} ${kind(b)} සංඛ්‍යාවක් = ?`, `${kind(a)} number ${sign} ${kind(b)} number = ?`), [L(`${ODD} සංඛ්‍යාවක්`, `${ODD} number`), L(`${EVEN} සංඛ්‍යාවක්`, `${EVEN} number`)], L(`${kind(n)} සංඛ්‍යාවක්`, `${kind(n)} number`), L(`උදාහරණයක් හදලා බලන්න: ${a} ${sign} ${b}`, `Try an example: ${a} ${sign} ${b}`), L(`හරි! ${a} ${sign} ${b} = ${n}`, `Correct! ${a} ${sign} ${b} = ${n}`))),
    show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? n : a, rows: 2, sign: s.solved ? `${a} ${sign} ${b} = ${n}` : `${a} ${sign} ${b}` }),
  }
}
const DIGITS = upTo(9, 0)
export const ODD_EVEN: Level[] = [
  {
    id: '1', page: '188-189', label: L('සචිත්ගේ තිත් රටාව', 'Sachith\'s dot pattern'), start: L('රටාව 6, 7, 8 වෙනකල් ඉස්සරහට ගෙනියමු', 'Let us complete the pattern for 6, 7 and 8'), title: L('ඔත්තේ ඉරට්ට වෙන් කළා!', 'You sorted odd and even!'), rounds: [
      ...[5, 6, 7, 8].map(paired),
      picking(pick(L('1 ඉඳන් 8 වෙනකල්, හරියට ම යුගල කරන්න පුළුවන් සංඛ්‍යා?', 'Which numbers from 1 to 8 can be represented as pairs?'), upTo(8), (n) => !isOdd(n), L('තනි තිතක් ඉතිරි වෙන්න බැහැ', 'No dot can be left alone'), L('හරි! 2, 4, 6, 8. මේවා ඉරට්ට සංඛ්‍යා', 'Correct! 2, 4, 6, 8. These are even numbers'))),
      picking(pick(L('යුගල කළාම එකක් ඉතිරි වෙන සංඛ්‍යා?', 'Which numbers leave one when represented as pairs?'), upTo(8), isOdd, L('2න් බෙදද්දී 1ක් ඉතිරි වෙන ඒවා', 'The ones with remainder 1 when divided by 2'), L('හරි! 1, 3, 5, 7. මේවා ඔත්තේ සංඛ්‍යා', 'Correct! 1, 3, 5, 7. These are odd numbers'))),
      { question: one(choose(L('අභියෝගයක්! බින්දුව (0) ඉරට්ට සංඛ්‍යාවක් ද?', 'Challenge! Is “0” an even number?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('ඔව්', 'Yes'), L('0, 2න් බෙදුවාම ඉතිරියක් තියෙනවද?', 'Is there a remainder when 0 is divided by 2?'), L('හරි! 0 ÷ 2 = 0, ඉතිරි නැහැ', 'Correct! 0 ÷ 2 = 0, no remainder'))), show: { kind: 'card', number: '0' } },
    ],
  },
  {
    id: '2', page: '189-191', label: L('වාහන නැවැත්වීම තහනම්', 'Parking prohibited'), start: L('පුවරුවේ ඉරි ගණන බලන්න', 'Look at the number of lines on the sign'), title: L('හරි දවසට නැවැත්තුවා!', 'You parked on the right days!'), rounds: [
      parking(1, 7), parking(2, 7), parking(2, 12), parking(1, 12), parking(1, 23), parking(2, 30), month(1), month(2),
      picking(pick(L('ඔත්තේ සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', 'What are the digits at the ones place of odd numbers?'), DIGITS, isOdd, '1, 3, 5… 11, 13, 15…', L('හරි! 1, 3, 5, 7, 9', 'Correct! 1, 3, 5, 7, 9'))),
      picking(pick(L('ඉරට්ට සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', 'What are the digits at the ones place of even numbers?'), DIGITS, (n) => !isOdd(n), '2, 4, 6, 8, 10, 12…', L('හරි! 0, 2, 4, 6, 8', 'Correct! 0, 2, 4, 6, 8'))),
    ],
  },
  {
    id: '3', page: '191', label: L('ඔත්තේ ද, ඉරට්ට ද?', 'Odd or even?'), start: L('හරි දොරටුවට යවමු', 'Send each number through the right gate'), title: L('හැම සංඛ්‍යාව ම හරි තැන!', 'Every number is in the right place!'), rounds: [64, 1, 100, 27, 332, 99, 448, 56, 7035].map((n): Round => ({
      question: one(choose(`${spaced(n)}?`, [ODD, EVEN], kind(n), L('එකස්ථානයේ ඉලක්කම විතරක් බලන්න', 'Look only at the digit at the ones place'), L(`හරි! අන්තිම ඉලක්කම ${n % 10}යි`, `Correct! The last digit is ${n % 10}`))),
      show: (s) => ({ kind: 'card', number: String(n), tail: 1, gates: { left: '1 3 5 7 9', right: '0 2 4 6 8', names: [ODD, EVEN], gone: s.solved ? (isOdd(n) ? 'left' : 'right') : undefined } }),
    })),
  },
  {
    id: '4', page: '192', label: L('එකතු කළාම, අඩු කළාම', 'Adding and subtracting'), start: L('තනි තිත් දෙකක් හම්බවුණාම?', 'What happens when two lonely dots meet?'), title: L('රීති හතම හොයාගත්තා!', 'You found all seven rules!'), rounds: [
      added(5, 3), added(23, 7), added(1, 67),
      { question: one(choose(L('මධුරි කියනවා, ඔත්තේ සංඛ්‍යාවකින් ඔත්තේ සංඛ්‍යාවක් අඩු කළාමත් ඉරට්ට සංඛ්‍යාවක් ලැබෙනවා කියලා. හරිද?', 'Madhuri says that when an odd number is subtracted from another odd number, the answer is also even. Is her statement true or false?'), [L('හරි', 'True'), L('වැරදියි', 'False')], L('හරි', 'True'), L('9 − 5 බලන්න', 'Look at 9 − 5'), L('හරි! 9 − 5 = 4. තනි තිත් දෙක ම අයින් වෙනවා', 'Correct! 9 − 5 = 4. Both lonely dots go away'))), show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? 4 : 9, rows: 2, sign: '9 − 5' }) },
      ...RULES.map(rule),
    ],
  },
  {
    id: '5', page: '193', label: L('මැකුණු ඉලක්කම', 'The deleted digit'), start: L('ඉඟි තුනෙන් හොයාගමු', 'Find it with three hints'), title: L('මැකුණු ඉලක්කම හොයාගත්තා!', 'You found the deleted digit!'), rounds: [{
      question: { text: L('සංඛ්‍යාව 3 547යි', 'The number is 3 547'), steps: [
        pick(L('35_7. සංඛ්‍යාව 3 530ත් 3 570ත් අතර. වෙන්න පුළුවන් ඉලක්කම්?', '35_7. The number is between 3 530 and 3 570. Which digits are possible?'), DIGITS, (d) => 3507 + d * 10 > 3530 && 3507 + d * 10 < 3570, L('3 537, 3 547… 3 570ට අඩු වෙන්න ඕන', '3 537, 3 547… It must be less than 3 570'), L('හරි! 3, 4, 5, 6', 'Correct! 3, 4, 5, 6')),
        pick(L('මැකුණු ඉලක්කම ඉරට්ට. දැන් ඉතිරි මොනවද?', 'The deleted digit is an even number. What is left now?'), [3, 4, 5, 6], (d) => !isOdd(d), L('2න් බෙදෙන ඒවා', 'The ones divisible by 2'), L('හරි! 4 හෝ 6', 'Correct! 4 or 6')),
        pad(L('ඒක 2හි ගුණාකාරයක්, ඒත් 3හි ගුණාකාරයක් නෙවෙයි. ඉලක්කම කීයද?', 'It is a multiple of two but not a multiple of 3. What is the digit?'), '35_7 →', 4, '6 = 3 × 2', L('නියමයි! 3 547', 'Excellent! 3 547')),
      ] },
      show: (s) => ({ kind: 'card', number: s.solved ? '3547' : '35_7' }),
    }],
  },
]

/* ---- Prime and composite, pp. 193-196 ---- */
export const EGGS: Tray = { id: '1', page: '193-194', thing: 'egg', numbers: [12], story: L('බිත්තර', 'Eggs') }
const counted = (n: number): Round => ({
  question: one(pad(L(`${n}ට සාධක කීයක් තියෙනවද?`, `How many factors does ${n} have?`), L('සාධක', 'Factors'), factorsOf(n).length, L(`${n}, 1න්, 2න්, 3න්… බෙදලා බලන්න`, `Divide ${n} by 1, by 2, by 3…`), L(`හරි! ${factorsOf(n).join(', ')}`, `Correct! ${factorsOf(n).join(', ')}`))),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
const claim = (text: string, right: boolean, hint: string, praise: string, n: number): Round => ({
  question: one(choose(text, [L('✓ හරි', '✓ Correct'), L('✗ වැරදියි', '✗ Incorrect')], right ? L('✓ හරි', '✓ Correct') : L('✗ වැරදියි', '✗ Incorrect'), hint, praise)),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
/** Level 1 is played in Trays.tsx. */
export const PRIMES: Level[] = [
  {
    id: '2', page: '194-195', label: L('සාධක ගණන් කරමු', 'Count the factors'), start: L('1 ඉඳන් 12 වෙනකල් වගුව පුරවමු', 'Let us fill the table from 1 to 12'), title: L('ප්‍රථමක සංඛ්‍යා හොයාගත්තා!', 'You discovered prime numbers!'), rounds: [
      ...upTo(11, 5).map(counted),
      picking(pick(L('1 ඉඳන් 12 වෙනකල්, සාධක 2ක් විතරක් තියෙන සංඛ්‍යා?', 'Which numbers from 1 to 12 have two distinct factors only?'), upTo(12), isPrime, L('1යි, ඒ සංඛ්‍යාව ම යි විතරයි', 'Only 1 and the number itself'), L('හරි! 2, 3, 5, 7, 11. මේවා ප්‍රථමක සංඛ්‍යා', 'Correct! 2, 3, 5, 7, 11. These are prime numbers'))),
      picking(pick(L('සාධක 2කට වඩා තියෙන සංඛ්‍යා?', 'Which numbers have more than two distinct factors?'), upTo(12), isComposite, L('1ට තියෙන්නේ එක සාධකයයි', '1 has only one factor'), L('හරි! 4, 6, 8, 9, 10, 12. මේවා සංයුත සංඛ්‍යා', 'Correct! 4, 6, 8, 9, 10, 12. These are composite numbers'))),
    ],
  },
  {
    id: '3', page: '195-196', label: L('හරිද, වැරදිද?', 'Correct or incorrect?'), start: L('හිතලා කියමු', 'Think, then answer'), title: L('ප්‍රථමක සංඛ්‍යා ගැන දන්නවා!', 'You know about prime numbers!'), rounds: [
      claim(L('1 ප්‍රථමක සංඛ්‍යාවක්', '1 is a prime number'), false, L('1ට සාධක කීයක් තියෙනවද?', 'How many factors does 1 have?'), L('හරි! 1ට තියෙන්නේ එක සාධකයයි', 'Correct! 1 has only one factor'), 1),
      claim(L('ප්‍රථමක සංඛ්‍යාවකට තියෙන්නේ එකිනෙකට වෙනස් සාධක දෙකක් විතරයි', 'A prime number has only two distinct factors'), true, L('7හි සාධක: 1, 7', 'Factors of 7: 1, 7'), L('හරි! 1යි, ඒ සංඛ්‍යාව ම යි', 'Correct! 1 and the number itself'), 7),
      claim(L('එක ම ඉරට්ට ප්‍රථමක සංඛ්‍යාව 2යි', 'The only even prime number is 2'), true, L('අනික් ඉරට්ට සංඛ්‍යා ඔක්කොම 2නුත් බෙදෙනවා', 'All the other even numbers are divisible by 2 as well'), L('හරි! 2 විතරයි', 'Correct! Only 2'), 2),
      claim(L('අඩු ම ප්‍රථමක සංඛ්‍යාව 2යි', 'The smallest prime number is 2'), true, L('1 ප්‍රථමක නෙවෙයි', '1 is not prime'), L('හරි! 2', 'Correct! 2'), 2),
      claim(L('ප්‍රථමක සංඛ්‍යා වෙන්නේ ඔත්තේ සංඛ්‍යා විතරයි', 'Prime numbers are only odd numbers'), false, L('2 ගැන හිතන්න', 'Think about 2'), L('හරි! 2 ඉරට්ට, ඒත් ප්‍රථමක', 'Correct! 2 is even, but it is prime'), 2),
      claim(L('9 ප්‍රථමක සංඛ්‍යාවක්', '9 is a prime number'), false, L('බිත්තර 9ක් පේළි 3කට හදන්න පුළුවන්ද?', 'Can 9 eggs be packed in 3 rows?'), L('හරි! 9 = 3 × 3', 'Correct! 9 = 3 × 3'), 9),
    ],
  },
  {
    id: '4', page: '196', label: L('ප්‍රථමක දඩයම', 'Prime hunt'), start: L('සාධක දෙකක් විතරක් තියෙන ඒවා හොයමු', 'Find the ones with only two factors'), title: L('ප්‍රථමක දඩයක්කාරයෙක්!', 'You are a prime hunter!'), rounds: [
      picking(pick(L('20ට අඩු ප්‍රථමක සංඛ්‍යා ඔක්කොම තෝරමු', 'Choose all the prime numbers smaller than 20'), upTo(19), isPrime, L('2න්, 3න් බෙදෙන ඒවා අයින් කරන්න (2යි 3යි හැර)', 'Take away the ones divisible by 2 and by 3 (but not 2 and 3 themselves)'), L('නියමයි! 2, 3, 5, 7, 11, 13, 17, 19', 'Excellent! 2, 3, 5, 7, 11, 13, 17, 19'))),
      { question: { text: L('20ත් 30ත් අතර සංයුත සංඛ්‍යා', 'Composite numbers between 20 and 30'), steps: [
        pick(L('20ත් 30ත් අතර සංයුත සංඛ්‍යා තෝරමු', 'Choose the composite numbers between 20 and 30'), upTo(29, 21), isComposite, L('23යි 29යි ගැන හිතන්න', 'Think about 23 and 29'), L('හරි! 21, 22, 24, 25, 26, 27, 28', 'Correct! 21, 22, 24, 25, 26, 27, 28')),
        pad(L('ඒවා කීයක් තියෙනවද?', 'How many of them are there?'), L('ගණන', 'Number'), 7, L('පත්තු වෙලා තියෙන බල්බ ගණන් කරන්න', 'Count the bulbs that are lit'), L('හරි! 7යි', 'Correct! 7')),
      ] }, show: choices(upTo(29, 21)) },
      { question: one(pad(L('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කීයද?', 'What is the largest prime number less than 100?'), '', 97, L('99 = 9 × 11, 98 = 2 × 49. ඊළඟ එක?', '99 = 9 × 11, 98 = 2 × 49. What comes next?'), L('නියමයි! 97', 'Excellent! 97'))), show: (s) => ({ kind: 'card', number: s.solved ? '97' : '100' }) },
    ],
  },
  { id: '5', page: '196', label: L('1 ඉඳන් 40 වෙනකල්', 'From 1 to 40'), start: L('ප්‍රථමක සංඛ්‍යා පත්තු කරමු', 'Light up the prime numbers'), title: L('40 වෙනකල් ප්‍රථමක සංඛ්‍යා!', 'The prime numbers up to 40!'), rounds: [picking(pick(L('වගුවේ තියෙන ප්‍රථමක සංඛ්‍යා ඔක්කොම තෝරමු', 'Choose all the prime numbers shown in the table'), upTo(40), isPrime, L('2න්, 3න්, 5න් බෙදෙන ඒවා අයින් කරගෙන යන්න', 'Take away the ones divisible by 2, by 3 and by 5 as you go'), L('නියමයි! 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37', 'Excellent! 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37')), 8)] },
]

/* ---- Square and triangular, pp. 197-200 ---- */
const NTH = ['', L('පළමු', '1st'), L('දෙවන', '2nd'), L('තෙවන', '3rd'), L('සිව්වන', '4th'), L('පස්වන', '5th'), L('හයවන', '6th')]
export const SHAPES: Level[] = [
  {
    id: '1', page: '197-198', label: L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), start: L('සචිත් උද්‍යානේ බිම් ඇතුරුම් ගල් අතුරනවා', 'Sachith is laying paving blocks in his garden'), title: L('උද්‍යානේ ගල් ඇතුරුවා!', 'You paved the garden!'), rounds: [
      ...upTo(5).map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්මට ගල් කීයක් ඕනද?`, `How many paving blocks are needed for the ${NTH[k]} set up?`), `${k} × ${k} =`, k * k, L(`පේළි ${k}යි, පේළියකට ගල් ${k}යි`, `${k} ${k === 1 ? 'row' : 'rows'} with ${k} in each row`), L(`හරි! ${k * k} = ${k} × ${k}`, `Correct! ${k * k} = ${k} × ${k}`))), show: (s) => ({ kind: 'heap', thing: 'paver', n: s.solved ? k * k : Math.max(1, (k - 1) ** 2), rows: s.solved ? k : Math.max(1, k - 1), sign: s.solved ? `${k} × ${k} = ${k * k}` : undefined }) })),
      { question: one(choose(L('1, 4, 9, 16, 25. මේ සංඛ්‍යාවලට කියන්නේ මොකක්ද?', '1, 4, 9, 16, 25. What are these numbers called?'), [L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('ප්‍රථමක සංඛ්‍යා', 'Prime numbers')], L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ගල් වලින් හැදුණු හැඩේ බලන්න', 'Look at the shape made by the blocks'), L('හරි! හැම පැත්තක ම ගල් ගණන සමානයි', 'Correct! Every side has the same number of blocks'))), show: { kind: 'heap', thing: 'paver', n: 25, rows: 5 } },
    ],
  },
  {
    id: '2', page: '199', label: L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), start: L('සචිත්ගේ නිවසේ පටුමග අලංකාර කරමු', 'Let us decorate the alley of Sachith\'s house'), title: L('පටුමග ලස්සන වුණා!', 'The alley looks beautiful!'), rounds: [
      ...upTo(6).map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්මට ගල් කීයක් ඕනද?`, `How many paving blocks are needed for the ${NTH[k]} set up?`), k === 1 ? '' : `${upTo(k).join(' + ')} =`, triangular(k), k === 1 ? L('එක ගලයි', 'Just one block') : L(`කලින් එකට තව ${k}ක් එකතු කරන්න`, `Add ${k} more to the one before`), L(`හරි! ${triangular(k)}`, `Correct! ${triangular(k)}`))), show: (s) => { const w = s.solved ? k : Math.max(1, k - 1); return { kind: 'heap', thing: 'paver', n: triangular(w), triangle: w, sign: s.solved && k > 1 ? `${upTo(k).join('+')} = ${triangular(k)}` : undefined } } })),
      { question: one(choose(L('1, 3, 6, 10, 15, 21. මේවාට කියන්නේ මොකක්ද?', '1, 3, 6, 10, 15, 21. What are these called?'), [L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers'), L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('ඉරට්ට සංඛ්‍යා', 'Even numbers')], L('ත්‍රිකෝණ සංඛ්‍යා', 'Triangular numbers'), L('හැඩේ බලන්න', 'Look at the shape'), L('හරි! ත්‍රිකෝණ සංඛ්‍යා', 'Correct! Triangular numbers'))), show: { kind: 'heap', thing: 'paver', n: 21, triangle: 6 } },
    ],
  },
  {
    id: '3', page: '200', label: L('1 ඉඳන් 10 වෙනකල්', 'From 1 to 10'), start: L('එක සංඛ්‍යාවක් වර්ග කීපයකට අයිති වෙන්න පුළුවන්', 'One number can belong to several types'), title: L('හැම සංඛ්‍යාවට ම තැනක්!', 'A place for every number!'), rounds: [
      picking(pick(L('ප්‍රථමක සංඛ්‍යා තෝරමු', 'Choose the prime numbers'), upTo(10), isPrime, L('සාධක දෙකයි', 'Two factors'), L('හරි! 2, 3, 5, 7', 'Correct! 2, 3, 5, 7'))), picking(pick(L('ත්‍රිකෝණ සංඛ්‍යා තෝරමු', 'Choose the triangular numbers'), upTo(10), isTriangular, '1, 1 + 2, 1 + 2 + 3…', L('හරි! 1, 3, 6, 10', 'Correct! 1, 3, 6, 10'))),
      picking(pick(L('සංයුත සංඛ්‍යා තෝරමු', 'Choose the composite numbers'), upTo(10), isComposite, L('සාධක දෙකකට වඩා', 'More than two factors'), L('හරි! 4, 6, 8, 9, 10', 'Correct! 4, 6, 8, 9, 10'))), picking(pick(L('සමචතුරස්‍ර සංඛ්‍යා තෝරමු', 'Choose the square numbers'), upTo(10), isSquare, '1 × 1, 2 × 2…', L('හරි! 1, 4, 9', 'Correct! 1, 4, 9'))),
    ],
  },
  {
    id: '4', page: '200', label: L('100 වෙනකල් සමචතුරස්‍ර', 'Squares up to 100'), start: '1 × 1, 2 × 2, 3 × 3…', title: L('සමචතුරස්‍ර රහසක් හොයාගත්තා!', 'You found a secret of the squares!'), rounds: [
      picking(pick(L('1 ඉඳන් 100 වෙනකල් සමචතුරස්‍ර සංඛ්‍යා 10 තෝරමු', 'Choose the 10 square numbers from 1 to 100'), [1, 4, 8, 9, 16, 20, 25, 36, 40, 49, 60, 64, 72, 81, 90, 100], isSquare, '6 × 6, 7 × 7, 8 × 8…', L('හරි! 1, 4, 9, 16, 25, 36, 49, 64, 81, 100', 'Correct! 1, 4, 9, 16, 25, 36, 49, 64, 81, 100'))),
      { question: { text: '9 + 16 = 25', steps: [
        pad(L('තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාව?', 'What is the third square number?'), '3 × 3 =', 9, L('3 තුන් පාරක්', '3 three times'), L('හරි! 9', 'Correct! 9')), pad(L('හතර වෙනි සමචතුරස්‍ර සංඛ්‍යාව?', 'What is the fourth square number?'), '4 × 4 =', 16, L('4 හතර පාරක්', '4 four times'), L('හරි! 16', 'Correct! 16')),
        pad(L('දෙක එකතු කරමු', 'Let us find their sum'), '9 + 16 =', 25, '10 + 15', L('හරි! 25', 'Correct! 25')), choose(L('25 අයිති කුමන වර්ගයට ද?', 'What type of number is 25?'), [L('සමචතුරස්‍ර', 'Square'), L('ත්‍රිකෝණ', 'Triangular'), L('ප්‍රථමක', 'Prime')], L('සමචතුරස්‍ර', 'Square'), '5 × 5?', L('නියමයි! 5 × 5 = 25', 'Excellent! 5 × 5 = 25')),
      ] }, show: (s) => [{ kind: 'heap', thing: 'paver', n: 9 }, { kind: 'heap', thing: 'paver', n: 9, rows: 3, sign: '9' }, { kind: 'heap', thing: 'paver', n: 16, rows: 4, sign: '16' }, { kind: 'heap', thing: 'paver', n: 25, sign: '9 + 16 = 25' }, { kind: 'heap', thing: 'paver', n: 25, rows: 5, sign: '5 × 5 = 25' }][s.step] as Heap },
    ],
  },
]

/* ---- Patterns, pp. 201-208 ---- */
const named = (list: string, right: string): Step => choose(L(`${list}… මේ රටාවට කියන්න පුළුවන් නම?`, `${list}… What is the name of this pattern?`), [L('ඉරට්ට සංඛ්‍යා', 'Even numbers'), L('ඔත්තේ සංඛ්‍යා', 'Odd numbers'), L('සමචතුරස්‍ර සංඛ්‍යා', 'Square numbers')], right, L('එකස්ථානයේ ඉලක්කම් බලන්න', 'Look at the digits at the ones place'), L(`හරි! ${right}`, `Correct! ${right}`))
/** Coins or counters in a growing row of columns: `before` of them, and `after` once it is answered. */
const grow = (step: Step, thing: Thing, before: number[], after: number[] = before): Round => ({ question: one(step), show: (s) => columns(thing, s.solved ? after : before) })
const CLUES: { id: string; word: string; clues: [string, number, string][] }[] = [
  { id: '6', word: 'NUMBER', clues: [
    [L('1 ඉඳන් පිළිවෙළට ගත්තාම 7 වෙනි ඉරට්ට සංඛ්‍යාව', '7th even number from 1 in order'), 14, '2, 4, 6, 8…'], [L('6 වෙනි ත්‍රිකෝණ සංඛ්‍යාව', '6th triangular number'), triangular(6), '1 + 2 + 3 + 4 + 5 + 6'], [L('14ට ළඟ ම ප්‍රථමක සංඛ්‍යාව', 'The nearest prime number to 14'), 13, L('13 ද 15 ද? සාධක බලන්න', '13 or 15? Look at the factors')],
    [L('අඩු ම ප්‍රථමක සංඛ්‍යාව', 'The smallest prime number'), 2, L('1 ප්‍රථමක නෙවෙයි', '1 is not prime')], [L('දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළාම', 'Obtained when 2 is added to the second triangular number'), 5, L('දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාව 1 + 2', 'The second triangular number is 1 + 2')], [L('හතර වෙනි සමචතුරස්‍ර සංඛ්‍යාවට 2ක් එකතු කළාම', 'Obtained when 2 is added to the fourth square number'), 18, L('4 × 4ට 2ක්', '4 × 4, and 2 more')],
  ] },
  { id: '7', word: 'SCHOOL', clues: [
    [L('18ට වඩා ලොකු, 18ට ළඟ ම ප්‍රථමක සංඛ්‍යාව', 'The prime number greater than and nearest to 18'), 19, L('18ට පස්සේ එන එක බලන්න', 'Look at the one that comes after 18')], [L('දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාව', 'The second triangular number'), 3, '1 + 2'], [L('තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාවට එකක් අඩු සංඛ්‍යාව', 'The number one less than the third square number'), 8, '3 × 3 − 1'],
    [L('පස් වෙනි ත්‍රිකෝණ සංඛ්‍යාව', 'Fifth triangular number'), triangular(5), '1 + 2 + 3 + 4 + 5'], [L('1 ඉඳන් පිළිවෙළට ගත්තාම 8 වෙනි ඔත්තේ සංඛ්‍යාව', '8th odd number from 1 in order'), 15, '1, 3, 5, 7…'], [L('හතර වෙනි ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළාම', 'Obtained by adding 2 to the fourth triangular number'), 12, L('1 + 2 + 3 + 4, ඊට 2ක්', '1 + 2 + 3 + 4, and 2 more')],
  ] },
  { id: '8', word: 'YEAR', clues: [
    [L('පස් වෙනි සමචතුරස්‍ර සංඛ්‍යාව', 'The fifth square number'), 25, '5 × 5'], [L('මුල් ම ප්‍රථමක සංඛ්‍යා දෙකේ එකතුව', 'The sum of the first two prime numbers'), 5, L('2යි, ඊළඟ එකයි', '2 and the next one')], [L('ප්‍රථමකත් නෙවෙයි, සංයුතත් නෙවෙයි', 'This number is neither a prime number nor a composite number'), 1, L('එක සාධකයක් විතරක් තියෙන සංඛ්‍යාව', 'The number with only one factor')], [L('තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාව දෙකෙන් ගුණ කළාම', 'Obtained by multiplying the third square number by 2'), 18, '9 × 2'],
  ] },
]
export const PATTERNS: Level[] = [
  {
    id: '1', page: '202', label: L('සලිතාගේ කැටය', 'Salitha\'s till'), start: L('පළමු දවසේ රු. 2යි, දෙවෙනි දවසේ රු. 4යි, තුන්වෙනි දවසේ රු. 6යි', 'Rs. 2 on the first day, Rs. 4 on the second day, Rs. 6 on the third day'), title: L('හිස් පලඳනාවට සල්ලි එකතු වුණා!', 'There is enough money for the hair pin!'), rounds: [
      grow(named('2, 4, 6', L('ඉරට්ට සංඛ්‍යා', 'Even numbers')), 'coin', evens(3)), grow(pad(L('හතර වෙනි දවසේ කීයක් දාන්නද?', 'How much did Salitha put in on the fourth day?'), L('රු.', 'Rs.'), 8, L('6ට 2ක් එකතු කරන්න', 'Add 2 to 6'), L('හරි! රු. 8යි', 'Correct! Rs. 8')), 'coin', evens(3), evens(4)), grow(pad(L('පස් වෙනි දවසේ?', 'And on the fifth day?'), L('රු.', 'Rs.'), 10, L('8ට 2ක්', '8 and 2 more'), L('හරි! රු. 10යි', 'Correct! Rs. 10')), 'coin', evens(4), evens(5)),
      grow(pad(L('සලිතා රු. 14ක් දැම්මේ කී වෙනි දවසේද?', 'On which day did Salitha put Rs. 14 into the till?'), L('දවස', 'Day'), 7, '2 × ? = 14', L('හරි! 7 වෙනි දවසේ', 'Correct! On the 7th day')), 'coin', evens(5), evens(7)), grow(pad(L('පළමු සතියේ අන්තිමට කැටේ මුළු මුදල කීයද?', 'What is the total amount in the till at the end of the first week?'), '2+4+6+8+10+12+14 =', 56, L('2 + 14 = 16, 4 + 12 = 16, 6 + 10 = 16, තව 8', '2 + 14 = 16, 4 + 12 = 16, 6 + 10 = 16, and 8 more'), L('හරි! රු. 56යි', 'Correct! Rs. 56')), 'coin', evens(7)),
      grow(pad(L('හිස් පලඳනාව රු. 110යි. දවස් කීයක් එකතු කරන්න ඕනද?', 'The hair pin costs Rs. 110. For how many days should she collect money?'), L('දවස්', 'Days'), 10, L('56ට 16යි, 18යි, 20යි එකතු කරගෙන යන්න', 'Go on from 56, adding 16, 18 and 20'), L('හරි! දවස් 10යි', 'Correct! 10 days')), 'coin', evens(7), evens(10)),
      grow(pad(L('යෙහෙළිය දාන්නේ රු. 1, 3, 5… ඒ දවස් 10ට එයාට කීයක් එකතු වෙනවද?', 'Salitha\'s friend puts in Rs. 1, 3, 5… How much does she collect in those 10 days?'), L('රු.', 'Rs.'), 100, L('සලිතාට වඩා හැම දවසක ම රු. 1ක් අඩුයි', 'It is Rs. 1 less than Salitha every day'), L('නියමයි! 110 − 10 = 100', 'Excellent! 110 − 10 = 100')), 'coin', odds(3), odds(10)),
    ],
  },
  {
    id: '2', page: '203', label: L('සාරියේ පබළු මෝස්තරය', 'The bead design on the saree'), start: L('සාරියේ මෝස්තර ත්‍රිකෝණ සංඛ්‍යා රටාවට', 'The design of the saree follows a triangular number pattern'), title: L('සාරිය ලස්සන වුණා!', 'The saree looks beautiful!'), rounds: [
      ...[2, 3, 4].map((k): Round => grow(pad(L(`සාරියේ ${NTH[k - 1]} මෝස්තරයේ පබළු කීයද?`, `How many beads are in the ${NTH[k - 1]} term of the saree pattern?`), `${upTo(k).join(' + ')} =`, triangular(k), L('තීරු එකින් එක ගණන් කරන්න', 'Count the columns one by one'), L(`හරි! ${triangular(k)}`, `Correct! ${triangular(k)}`)), 'bead', upTo(k))),
      grow(pad(L('සාරියේ හයවන මෝස්තරයේ පබළු කීයද? අන්තිම තීරුවේ 7යි', 'How many beads are in the 6th term of the saree pattern? Its last column has 7'), '1+2+3+4+5+6+7 =', 28, L('21ට 7ක්', '21 and 7 more'), L('හරි! 28', 'Correct! 28')), 'bead', upTo(4), upTo(7)),
      { question: { text: L('පහළ පේළියේ පබළු 12යි', '12 beads in the last row'), steps: [pad(L('මෝස්තරයක අන්තිම පේළියේ පබළු 12ක් තියෙනවා. ඒ කී වෙනි ත්‍රිකෝණ සංඛ්‍යාවද?', 'There are 12 beads in the last row of a term. Which triangular number is represented by that?'), L('වෙනි', 'Number'), 12, L('පළමු එකේ අන්තිම පේළියේ 1යි, දෙවෙනි එකේ 2යි…', 'The last row of the first one has 1, of the second one has 2…'), L('හරි! 12 වෙනි එක', 'Correct! The 12th one')), pad(L('ඒ ත්‍රිකෝණ සංඛ්‍යාවේ අගය කීයද?', 'What is the value of that triangular number?'), '1 + 2 + … + 12 =', triangular(12), L('1 + 12 = 13. එහෙම ජෝඩු 6ක්', '1 + 12 = 13. There are 6 pairs like that'), L('නියමයි! 13 × 6 = 78', 'Excellent! 13 × 6 = 78'))] }, show: (s) => columns('bead', s.step ? upTo(12) : [12]) },
    ],
  },
  {
    id: '3', page: '204-205', label: L('කුෂන් කවරය', 'The cushion cover'), start: L('පබළු වලින් සමචතුරස්‍ර රටාවක්', 'A square number pattern made with beads'), title: L('කුෂන් කවරය ඉවරයි!', 'The cushion cover is finished!'), rounds: [
      ...[4, 5].map((k): Round => ({ question: one(pad(L(`1, 4, 9… ${NTH[k]} කොටුවට පබළු කීයද?`, `1, 4, 9… How many beads are in the ${NTH[k]} square?`), `${k} × ${k} =`, k * k, L(`පේළි ${k}යි, පේළියකට ${k}යි`, `${k} rows with ${k} in each row`), L(`හරි! ${k * k}`, `Correct! ${k * k}`))), show: (s) => ({ kind: 'heap', thing: 'bead', n: s.solved ? k * k : (k - 1) ** 2, rows: s.solved ? k : k - 1 }) })),
      { question: one(pick(L('25, එක ළඟ තියෙන ත්‍රිකෝණ සංඛ්‍යා දෙකක එකතුවක්. ඒ දෙක තෝරමු', '25 is the sum of two consecutive triangular numbers. Choose those two'), [3, 6, 10, 15, 21], (n) => n === 10 || n === 15, L('එකතුව 25 වෙන්න ඕන', 'Their sum must be 25'), L('හරි! 10 + 15 = 25', 'Correct! 10 + 15 = 25'))), show: (s) => (s.solved ? { kind: 'heap', thing: 'bead', n: 25, rows: 5, sign: '10 + 15 = 25' } : columns('bead', upTo(5))) },
      { question: one(pad(L('එක කුෂන් කවරයකට පබළු කීයක් ඕනද?', 'How many beads are needed for one cushion cover?'), '1 + 4 + 9 + 16 + 25 =', 55, '25 + 16 = 41, 41 + 9 = 50', L('නියමයි! පබළු 55යි', 'Excellent! 55 beads'))), show: columns('bead', [1, 4, 9, 16, 25]) },
    ],
  },
  {
    id: '4', page: '206', label: L('රටාව දිගට ම', 'Continue the pattern'), start: L('රටාවේ රහස හොයමු', 'Let us find the secret of the pattern'), title: L('රටා දෙක ම දන්නවා!', 'You know both patterns!'), rounds: [
      grow(pad(L('2, 4, 6, 8, 10… ඊළඟ පදය?', '2, 4, 6, 8, 10… What is the next term?'), '', 12, L('හැම වෙලේ ම 2ක් වැඩියි', 'It is 2 more every time'), L('හරි! 12', 'Correct! 12')), 'counter', evens(5), evens(6)), grow(pad(L('ඊටත් පස්සේ?', 'And the one after that?'), '12,', 14, L('12ට 2ක්', '12 and 2 more'), L('හරි! 14', 'Correct! 14')), 'counter', evens(6), evens(7)), grow(named('2, 4, 6, 8, 10', L('ඉරට්ට සංඛ්‍යා', 'Even numbers')), 'counter', evens(7)),
      grow(pad(L('මේ රටාවේ 9 වෙනි පදය?', 'What is the 9th term of this pattern?'), '2 × 9 =', 18, L('පළමු එක 2 × 1, දෙවෙනි එක 2 × 2', 'The first one is 2 × 1, the second one is 2 × 2'), L('හරි! 18', 'Correct! 18')), 'counter', evens(7), evens(9)), grow(pad(L('26, මේ රටාවේ කී වෙනි පදය ද?', 'Which term of this pattern is 26?'), '2 × ? = 26.', 13, L('26, 2න් බෙදන්න', 'Divide 26 by 2'), L('හරි! 13 වෙනි පදය', 'Correct! The 13th term')), 'counter', evens(9), evens(13)),
      grow(pad(L('1, 3, 5, 7… ඊළඟ පදය?', '1, 3, 5, 7… What is the next term?'), '', 9, L('7ට 2ක්', '7 and 2 more'), L('හරි! 9', 'Correct! 9')), 'counter', odds(4), odds(5)), grow(pad(L('ඊටත් පස්සේ?', 'And the one after that?'), '9,', 11, L('9ට 2ක්', '9 and 2 more'), L('හරි! 11', 'Correct! 11')), 'counter', odds(5), odds(6)), grow(named('1, 3, 5, 7', L('ඔත්තේ සංඛ්‍යා', 'Odd numbers')), 'counter', odds(6)),
      grow(pad(L('මේ රටාවේ 12 වෙනි පදය?', 'What is the 12th term of this pattern?'), '2 × 12 − 1 =', 23, L('12 වෙනි ඉරට්ට සංඛ්‍යාව 24. ඊට 1ක් අඩුයි', 'The 12th even number is 24. This is 1 less'), L('හරි! 23', 'Correct! 23')), 'counter', odds(6), odds(12)), grow(pad(L('31, මේ රටාවේ කී වෙනි පදය ද?', 'Which term of this pattern is 31?'), '', 16, L('31ට 1ක් එකතු කරලා 2න් බෙදන්න', 'Add 1 to 31 and divide by 2'), L('නියමයි! 16 වෙනි පදය', 'Excellent! The 16th term')), 'counter', odds(12), odds(16)),
    ],
  },
  {
    id: '5', page: '206-207', label: L('ත්‍රිකෝණ පටිය සහ PVC බට', 'Triangle strip and PVC pipes'), start: L('හැඩ ගණන් කරමු', 'Let us count the shapes'), title: L('බට ඔක්කොම ගණන් කළා!', 'You counted all the pipes!'), rounds: [
      ...[1, 2, 3].map((k): Round => ({ question: one(pad(L(`${NTH[k]} සැකැස්මේ ත්‍රිකෝණ කීයද?`, `How many triangles are in the ${NTH[k]} set up?`), L('ත්‍රිකෝණ', 'Triangles'), 2 * k - 1, L('කොළ පාට ඒවායි, කහ පාට ඒවායි දෙක ම', 'Both the green ones and the yellow ones'), L(`හරි! ${2 * k - 1}`, `Correct! ${2 * k - 1}`))), show: { kind: 'strip', terms: upTo(k) } })),
      { question: one(named('1, 3, 5', L('ඔත්තේ සංඛ්‍යා', 'Odd numbers'))), show: { kind: 'strip', terms: [1, 2, 3] } },
      { question: { text: '7 + 9 = 16', steps: [pad(L('හතර වෙනි සැකැස්මේ ත්‍රිකෝණ කීයද?', 'How many triangles are in the 4th set up?'), L('ත්‍රිකෝණ', 'Triangles'), 7, L('5ට 2ක්', '5 and 2 more'), L('හරි! 7', 'Correct! 7')), pad(L('පස් වෙනි සැකැස්මේ?', 'And in the 5th set up?'), L('ත්‍රිකෝණ', 'Triangles'), 9, L('7ට 2ක්', '7 and 2 more'), L('හරි! 9', 'Correct! 9')), pad(L('ඒ දෙකේ එකතුව?', 'What is the sum of those two?'), '7 + 9 =', 16, L('7ට 9ක්', '7 and 9 more'), L('හරි! 16, සමචතුරස්‍ර සංඛ්‍යාවක්', 'Correct! 16, a square number'))] }, show: (s) => ({ kind: 'strip', terms: upTo(3 + Math.min(2, s.step)) }) },
      { question: one(choose(L('සාරතී කියනවා, මේ රටාවේ එක ළඟ තියෙන ඕන ම සංඛ්‍යා දෙකක එකතුව සමචතුරස්‍ර සංඛ්‍යාවක් කියලා. එකඟද?', 'Sarathi says that the sum of any two consecutive terms of this pattern is a square number. Do you agree?'), [L('එකඟයි', 'I agree'), L('එකඟ නැහැ', 'I do not agree')], L('එකඟ නැහැ', 'I do not agree'), L('3 + 5 බලන්න', 'Look at 3 + 5'), L('හරි! 3 + 5 = 8, ඒක සමචතුරස්‍ර සංඛ්‍යාවක් නෙවෙයි', 'Correct! 3 + 5 = 8, and that is not a square number'))), show: { kind: 'strip', terms: [2, 3] } },
      { question: { text: L('PVC බට 66යි', '66 PVC pipes'), steps: [pad(L('PVC බට ගොඩේ පහළ ම පේළියේ 11යි. ඉහළට යද්දී එක ගානේ අඩු වෙනවා, උඩ ම එකයි. බට කීයද?', 'There are 11 PVC pipes in the bottom row. Each row above has one less, and there is one pipe on the top. What is the total number of pipes?'), '11+10+9+…+1 =', 66, L('11 + 1 = 12, 10 + 2 = 12… එහෙම 5ක්, තව 6', '11 + 1 = 12, 10 + 2 = 12… 5 pairs like that, and 6 more'), L('හරි! බට 66යි', 'Correct! 66 pipes')), pad(L('66 කියන්නේ කී වෙනි ත්‍රිකෝණ සංඛ්‍යාවද?', 'Which triangular number is represented by 66?'), L('වෙනි', 'Number'), 11, L('පහළ පේළියේ බට ගණන බලන්න', 'Look at the number of pipes in the bottom row'), L('නියමයි! 11 වෙනි එක', 'Excellent! The 11th one'))] }, show: { kind: 'heap', thing: 'pipe', n: 66, pile: 11 } },
    ],
  },
  ...CLUES.map(({ id, word, clues }): Level => ({
    id, page: '207-208', label: L('රහස් වචනය', 'Secret word'), start: L('සංඛ්‍යාව හොයමු, ඒකට ගැළපෙන අකුර පේනවා. A = 1, B = 2, C = 3…', 'Find the number and its letter appears. A = 1, B = 2, C = 3…'), title: L(`රහස් වචනය: ${word}`, `The secret word: ${word}`),
    rounds: clues.map(([text, n, hint], i) => ({ question: one(pad(text, '', n, hint, L(`හරි! ${n} = ${letter(n)}`, `Correct! ${n} = ${letter(n)}`))), show: (s) => ({ kind: 'word', numbers: clues.map((c) => c[1]), known: i + (s.solved ? 1 : 0) }) })),
  })),
]
