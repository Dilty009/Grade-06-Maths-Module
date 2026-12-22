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

const ODD = 'ඔත්තේ'
const EVEN = 'ඉරට්ට'
const kind = (n: number) => (isOdd(n) ? ODD : EVEN)
const picking = (step: Step, columns?: number): Round => ({ question: one(step), show: choices(step.pick!, columns) })
const columns = (thing: Thing, list: number[], sign?: string): Heap => ({ kind: 'heap', thing, n: sum(list), columns: list, sign })

/* ---- Odd and even, pp. 188-193 ---- */
const paired = (n: number): Round => ({
  question: {
    text: `තිත් ${n}`, steps: [
      pad(`තිත් ${n}ක්, දෙක දෙක යුගල කරමු. යුගල කීයද?`, 'යුගල', Math.floor(n / 2), 'තිත් දෙක ගානේ එකතු කරන්න', `හරි! යුගල ${Math.floor(n / 2)}යි`),
      choose('තනියෙන් ඉතිරි වෙන තිතක් තියෙනවද?', ['තියෙනවා', 'නැහැ'], isOdd(n) ? 'තියෙනවා' : 'නැහැ', 'හැම තිතකට ම යාළුවෙක් ඉන්නවද බලන්න', `හරි! ${n}, ${kind(n)} සංඛ්‍යාවක්`),
    ],
  },
  show: (s) => ({ kind: 'heap', thing: 'dot', n, rows: s.step ? 2 : undefined, sign: String(n) }),
})
const parking = (bars: 1 | 2, day: number): Round => {
  const may = isOdd(day) !== (bars === 1)
  return {
    question: one(choose(`මාර්තු ${day}. සචිත්ගේ තාත්තාට මේ පුවරුව ළඟ වාහනේ නවත්වන්න පුළුවන්ද?`, ['පුළුවන්', 'බැහැ'], may ? 'පුළුවන්' : 'බැහැ', bars === 1 ? 'එක ඉරයි: ඔත්තේ දිනවල නවත්වන්න තහනම්' : 'ඉරි දෙකයි: ඉරට්ට දිනවල නවත්වන්න තහනම්', `හරි! ${day}, ${kind(day)} සංඛ්‍යාවක්`)),
    show: (s) => ({ kind: 'sign', bars, day, may: s.solved ? may : null }),
  }
}
const month = (bars: 1 | 2): Round => {
  const banned = (day: number) => isOdd(day) === (bars === 1)
  return {
    question: one(pad(`මාර්තු මාසේ දවස් 31යි. ${bars === 1 ? 'එක ඉරක්' : 'ඉරි දෙකක්'} තියෙන පුවරුව ළඟ නවත්වන්න බැරි දවස් කීයද?`, 'දවස්', upTo(31).filter(banned).length, `${bars === 1 ? '1, 3, 5, 7' : '2, 4, 6, 8'}… කියලා 31 වෙනකල් ගණන් කරන්න`, 'හරි! කැලැන්ඩරේ බල්බ බලන්න')),
    show: (s) => ({ kind: 'bulbs', columns: 7, count: 31, colours: [bars === 1 ? '#ff5a5a' : '#ffd21f'], labels: upTo(31).map(String), lit: upTo(31).map((d) => s.solved && banned(d)) }),
  }
}
const added = (a: number, b: number): Round => ({
  question: { text: `${a} + ${b} = ${a + b}`, steps: [
    pad(`ඔත්තේ සංඛ්‍යා දෙකක් එකතු කරමු: ${a} + ${b}`, `${a} + ${b} =`, a + b, 'තනි තිත් දෙක එකතු වෙලා යුගලක් හැදෙනවා', `හරි! ${a + b}`),
    choose(`${a + b}, ඔත්තේ ද ඉරට්ට ද?`, [ODD, EVEN], EVEN, 'එකස්ථානයේ ඉලක්කම බලන්න', 'හරි! ඉරට්ට'),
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
    question: one(choose(`${kind(a)} සංඛ්‍යාවක් ${sign} ${kind(b)} සංඛ්‍යාවක් = ?`, [`${ODD} සංඛ්‍යාවක්`, `${EVEN} සංඛ්‍යාවක්`], `${kind(n)} සංඛ්‍යාවක්`, `උදාහරණයක් හදලා බලන්න: ${a} ${sign} ${b}`, `හරි! ${a} ${sign} ${b} = ${n}`)),
    show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? n : a, rows: 2, sign: s.solved ? `${a} ${sign} ${b} = ${n}` : `${a} ${sign} ${b}` }),
  }
}
const DIGITS = upTo(9, 0)
export const ODD_EVEN: Level[] = [
  {
    id: '1', page: '188-189', label: 'සචිත්ගේ තිත් රටාව', start: 'රටාව 6, 7, 8 වෙනකල් ඉස්සරහට ගෙනියමු', title: 'ඔත්තේ ඉරට්ට වෙන් කළා!', rounds: [
      ...[5, 6, 7, 8].map(paired),
      picking(pick('1 ඉඳන් 8 වෙනකල්, හරියට ම යුගල කරන්න පුළුවන් සංඛ්‍යා?', upTo(8), (n) => !isOdd(n), 'තනි තිතක් ඉතිරි වෙන්න බැහැ', 'හරි! 2, 4, 6, 8. මේවා ඉරට්ට සංඛ්‍යා')),
      picking(pick('යුගල කළාම එකක් ඉතිරි වෙන සංඛ්‍යා?', upTo(8), isOdd, '2න් බෙදද්දී 1ක් ඉතිරි වෙන ඒවා', 'හරි! 1, 3, 5, 7. මේවා ඔත්තේ සංඛ්‍යා')),
      { question: one(choose('අභියෝගයක්! බින්දුව (0) ඉරට්ට සංඛ්‍යාවක් ද?', ['ඔව්', 'නැහැ'], 'ඔව්', '0, 2න් බෙදුවාම ඉතිරියක් තියෙනවද?', 'හරි! 0 ÷ 2 = 0, ඉතිරි නැහැ')), show: { kind: 'card', number: '0' } },
    ],
  },
  {
    id: '2', page: '189-191', label: 'වාහන නැවැත්වීම තහනම්', start: 'පුවරුවේ ඉරි ගණන බලන්න', title: 'හරි දවසට නැවැත්තුවා!', rounds: [
      parking(1, 7), parking(2, 7), parking(2, 12), parking(1, 12), parking(1, 23), parking(2, 30), month(1), month(2),
      picking(pick('ඔත්තේ සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', DIGITS, isOdd, '1, 3, 5… 11, 13, 15…', 'හරි! 1, 3, 5, 7, 9')),
      picking(pick('ඉරට්ට සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', DIGITS, (n) => !isOdd(n), '2, 4, 6, 8, 10, 12…', 'හරි! 0, 2, 4, 6, 8')),
    ],
  },
  {
    id: '3', page: '191', label: 'ඔත්තේ ද, ඉරට්ට ද?', start: 'හරි දොරටුවට යවමු', title: 'හැම සංඛ්‍යාව ම හරි තැන!', rounds: [64, 1, 100, 27, 332, 99, 448, 56, 7035].map((n): Round => ({
      question: one(choose(`${spaced(n)}?`, [ODD, EVEN], kind(n), 'එකස්ථානයේ ඉලක්කම විතරක් බලන්න', `හරි! අන්තිම ඉලක්කම ${n % 10}යි`)),
      show: (s) => ({ kind: 'card', number: String(n), tail: 1, gates: { left: '1 3 5 7 9', right: '0 2 4 6 8', names: [ODD, EVEN], gone: s.solved ? (isOdd(n) ? 'left' : 'right') : undefined } }),
    })),
  },
  {
    id: '4', page: '192', label: 'එකතු කළාම, අඩු කළාම', start: 'තනි තිත් දෙකක් හම්බවුණාම?', title: 'රීති හතම හොයාගත්තා!', rounds: [
      added(5, 3), added(23, 7), added(1, 67),
      { question: one(choose('මධුරි කියනවා, ඔත්තේ සංඛ්‍යාවකින් ඔත්තේ සංඛ්‍යාවක් අඩු කළාමත් ඉරට්ට සංඛ්‍යාවක් ලැබෙනවා කියලා. හරිද?', ['හරි', 'වැරදියි'], 'හරි', '9 − 5 බලන්න', 'හරි! 9 − 5 = 4. තනි තිත් දෙක ම අයින් වෙනවා')), show: (s) => ({ kind: 'heap', thing: 'dot', n: s.solved ? 4 : 9, rows: 2, sign: '9 − 5' }) },
      ...RULES.map(rule),
    ],
  },
  {
    id: '5', page: '193', label: 'මැකුණු ඉලක්කම', start: 'ඉඟි තුනෙන් හොයාගමු', title: 'මැකුණු ඉලක්කම හොයාගත්තා!', rounds: [{
      question: { text: 'සංඛ්‍යාව 3 547යි', steps: [
        pick('35_7. සංඛ්‍යාව 3 530ත් 3 570ත් අතර. වෙන්න පුළුවන් ඉලක්කම්?', DIGITS, (d) => 3507 + d * 10 > 3530 && 3507 + d * 10 < 3570, '3 537, 3 547… 3 570ට අඩු වෙන්න ඕන', 'හරි! 3, 4, 5, 6'),
        pick('මැකුණු ඉලක්කම ඉරට්ට. දැන් ඉතිරි මොනවද?', [3, 4, 5, 6], (d) => !isOdd(d), '2න් බෙදෙන ඒවා', 'හරි! 4 හෝ 6'),
        pad('ඒක 2හි ගුණාකාරයක්, ඒත් 3හි ගුණාකාරයක් නෙවෙයි. ඉලක්කම කීයද?', '35_7 →', 4, '6 = 3 × 2', 'නියමයි! 3 547'),
      ] },
      show: (s) => ({ kind: 'card', number: s.solved ? '3547' : '35_7' }),
    }],
  },
]

/* ---- Prime and composite, pp. 193-196 ---- */
export const EGGS: Tray = { id: '1', page: '193-194', thing: 'egg', numbers: [12], story: 'බිත්තර' }
const counted = (n: number): Round => ({
  question: one(pad(`${n}ට සාධක කීයක් තියෙනවද?`, 'සාධක', factorsOf(n).length, `${n}, 1න්, 2න්, 3න්… බෙදලා බලන්න`, `හරි! ${factorsOf(n).join(', ')}`)),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
const claim = (text: string, right: boolean, hint: string, praise: string, n: number): Round => ({
  question: one(choose(text, ['✓ හරි', '✗ වැරදියි'], right ? '✓ හරි' : '✗ වැරදියි', hint, praise)),
  show: (s) => ({ kind: 'heap', thing: 'egg', n, rows: s.solved ? factorsOf(n).filter((d) => d * d <= n).at(-1) : undefined, sign: String(n) }),
})
/** Level 1 is played in Trays.tsx. */
export const PRIMES: Level[] = [
  {
    id: '2', page: '194-195', label: 'සාධක ගණන් කරමු', start: '1 ඉඳන් 12 වෙනකල් වගුව පුරවමු', title: 'ප්‍රථමක සංඛ්‍යා හොයාගත්තා!', rounds: [
      ...upTo(11, 5).map(counted),
      picking(pick('1 ඉඳන් 12 වෙනකල්, සාධක 2ක් විතරක් තියෙන සංඛ්‍යා?', upTo(12), isPrime, '1යි, ඒ සංඛ්‍යාව ම යි විතරයි', 'හරි! 2, 3, 5, 7, 11. මේවා ප්‍රථමක සංඛ්‍යා')),
      picking(pick('සාධක 2කට වඩා තියෙන සංඛ්‍යා?', upTo(12), isComposite, '1ට තියෙන්නේ එක සාධකයයි', 'හරි! 4, 6, 8, 9, 10, 12. මේවා සංයුත සංඛ්‍යා')),
    ],
  },
  {
    id: '3', page: '195-196', label: 'හරිද, වැරදිද?', start: 'හිතලා කියමු', title: 'ප්‍රථමක සංඛ්‍යා ගැන දන්නවා!', rounds: [
      claim('1 ප්‍රථමක සංඛ්‍යාවක්', false, '1ට සාධක කීයක් තියෙනවද?', 'හරි! 1ට තියෙන්නේ එක සාධකයයි', 1),
      claim('ප්‍රථමක සංඛ්‍යාවකට තියෙන්නේ එකිනෙකට වෙනස් සාධක දෙකක් විතරයි', true, '7හි සාධක: 1, 7', 'හරි! 1යි, ඒ සංඛ්‍යාව ම යි', 7),
      claim('එක ම ඉරට්ට ප්‍රථමක සංඛ්‍යාව 2යි', true, 'අනික් ඉරට්ට සංඛ්‍යා ඔක්කොම 2නුත් බෙදෙනවා', 'හරි! 2 විතරයි', 2),
      claim('අඩු ම ප්‍රථමක සංඛ්‍යාව 2යි', true, '1 ප්‍රථමක නෙවෙයි', 'හරි! 2', 2),
      claim('ප්‍රථමක සංඛ්‍යා වෙන්නේ ඔත්තේ සංඛ්‍යා විතරයි', false, '2 ගැන හිතන්න', 'හරි! 2 ඉරට්ට, ඒත් ප්‍රථමක', 2),
      claim('9 ප්‍රථමක සංඛ්‍යාවක්', false, 'බිත්තර 9ක් පේළි 3කට හදන්න පුළුවන්ද?', 'හරි! 9 = 3 × 3', 9),
    ],
  },
  {
    id: '4', page: '196', label: 'ප්‍රථමක දඩයම', start: 'සාධක දෙකක් විතරක් තියෙන ඒවා හොයමු', title: 'ප්‍රථමක දඩයක්කාරයෙක්!', rounds: [
      picking(pick('20ට අඩු ප්‍රථමක සංඛ්‍යා ඔක්කොම තෝරමු', upTo(19), isPrime, '2න්, 3න් බෙදෙන ඒවා අයින් කරන්න (2යි 3යි හැර)', 'නියමයි! 2, 3, 5, 7, 11, 13, 17, 19')),
      { question: { text: '20ත් 30ත් අතර සංයුත සංඛ්‍යා', steps: [
        pick('20ත් 30ත් අතර සංයුත සංඛ්‍යා තෝරමු', upTo(29, 21), isComposite, '23යි 29යි ගැන හිතන්න', 'හරි! 21, 22, 24, 25, 26, 27, 28'),
        pad('ඒවා කීයක් තියෙනවද?', 'ගණන', 7, 'පත්තු වෙලා තියෙන බල්බ ගණන් කරන්න', 'හරි! 7යි'),
      ] }, show: choices(upTo(29, 21)) },
      { question: one(pad('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කීයද?', '', 97, '99 = 9 × 11, 98 = 2 × 49. ඊළඟ එක?', 'නියමයි! 97')), show: (s) => ({ kind: 'card', number: s.solved ? '97' : '100' }) },
    ],
  },
  { id: '5', page: '196', label: '1 ඉඳන් 40 වෙනකල්', start: 'ප්‍රථමක සංඛ්‍යා පත්තු කරමු', title: '40 වෙනකල් ප්‍රථමක සංඛ්‍යා!', rounds: [picking(pick('වගුවේ තියෙන ප්‍රථමක සංඛ්‍යා ඔක්කොම තෝරමු', upTo(40), isPrime, '2න්, 3න්, 5න් බෙදෙන ඒවා අයින් කරගෙන යන්න', 'නියමයි! 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37'), 8)] },
]

/* ---- Square and triangular, pp. 197-200 ---- */
const NTH = ['', 'පළමු', 'දෙවන', 'තෙවන', 'සිව්වන', 'පස්වන', 'හයවන']
export const SHAPES: Level[] = [
  {
    id: '1', page: '197-198', label: 'සමචතුරස්‍ර සංඛ්‍යා', start: 'සචිත් උද්‍යානේ බිම් ඇතුරුම් ගල් අතුරනවා', title: 'උද්‍යානේ ගල් ඇතුරුවා!', rounds: [
      ...upTo(5).map((k): Round => ({ question: one(pad(`${NTH[k]} සැකැස්මට ගල් කීයක් ඕනද?`, `${k} × ${k} =`, k * k, `පේළි ${k}යි, පේළියකට ගල් ${k}යි`, `හරි! ${k * k} = ${k} × ${k}`)), show: (s) => ({ kind: 'heap', thing: 'paver', n: s.solved ? k * k : Math.max(1, (k - 1) ** 2), rows: s.solved ? k : Math.max(1, k - 1), sign: s.solved ? `${k} × ${k} = ${k * k}` : undefined }) })),
      { question: one(choose('1, 4, 9, 16, 25. මේ සංඛ්‍යාවලට කියන්නේ මොකක්ද?', ['සමචතුරස්‍ර සංඛ්‍යා', 'ත්‍රිකෝණ සංඛ්‍යා', 'ප්‍රථමක සංඛ්‍යා'], 'සමචතුරස්‍ර සංඛ්‍යා', 'ගල් වලින් හැදුණු හැඩේ බලන්න', 'හරි! හැම පැත්තක ම ගල් ගණන සමානයි')), show: { kind: 'heap', thing: 'paver', n: 25, rows: 5 } },
    ],
  },
  {
    id: '2', page: '199', label: 'ත්‍රිකෝණ සංඛ්‍යා', start: 'සචිත්ගේ නිවසේ පටුමග අලංකාර කරමු', title: 'පටුමග ලස්සන වුණා!', rounds: [
      ...upTo(6).map((k): Round => ({ question: one(pad(`${NTH[k]} සැකැස්මට ගල් කීයක් ඕනද?`, k === 1 ? '' : `${upTo(k).join(' + ')} =`, triangular(k), k === 1 ? 'එක ගලයි' : `කලින් එකට තව ${k}ක් එකතු කරන්න`, `හරි! ${triangular(k)}`)), show: (s) => { const w = s.solved ? k : Math.max(1, k - 1); return { kind: 'heap', thing: 'paver', n: triangular(w), triangle: w, sign: s.solved && k > 1 ? `${upTo(k).join('+')} = ${triangular(k)}` : undefined } } })),
      { question: one(choose('1, 3, 6, 10, 15, 21. මේවාට කියන්නේ මොකක්ද?', ['සමචතුරස්‍ර සංඛ්‍යා', 'ත්‍රිකෝණ සංඛ්‍යා', 'ඉරට්ට සංඛ්‍යා'], 'ත්‍රිකෝණ සංඛ්‍යා', 'හැඩේ බලන්න', 'හරි! ත්‍රිකෝණ සංඛ්‍යා')), show: { kind: 'heap', thing: 'paver', n: 21, triangle: 6 } },
    ],
  },
  {
    id: '3', page: '200', label: '1 ඉඳන් 10 වෙනකල්', start: 'එක සංඛ්‍යාවක් වර්ග කීපයකට අයිති වෙන්න පුළුවන්', title: 'හැම සංඛ්‍යාවට ම තැනක්!', rounds: [
      picking(pick('ප්‍රථමක සංඛ්‍යා තෝරමු', upTo(10), isPrime, 'සාධක දෙකයි', 'හරි! 2, 3, 5, 7')), picking(pick('ත්‍රිකෝණ සංඛ්‍යා තෝරමු', upTo(10), isTriangular, '1, 1 + 2, 1 + 2 + 3…', 'හරි! 1, 3, 6, 10')),
      picking(pick('සංයුත සංඛ්‍යා තෝරමු', upTo(10), isComposite, 'සාධක දෙකකට වඩා', 'හරි! 4, 6, 8, 9, 10')), picking(pick('සමචතුරස්‍ර සංඛ්‍යා තෝරමු', upTo(10), isSquare, '1 × 1, 2 × 2…', 'හරි! 1, 4, 9')),
    ],
  },
  {
    id: '4', page: '200', label: '100 වෙනකල් සමචතුරස්‍ර', start: '1 × 1, 2 × 2, 3 × 3…', title: 'සමචතුරස්‍ර රහසක් හොයාගත්තා!', rounds: [
      picking(pick('1 ඉඳන් 100 වෙනකල් සමචතුරස්‍ර සංඛ්‍යා 10 තෝරමු', [1, 4, 8, 9, 16, 20, 25, 36, 40, 49, 60, 64, 72, 81, 90, 100], isSquare, '6 × 6, 7 × 7, 8 × 8…', 'හරි! 1, 4, 9, 16, 25, 36, 49, 64, 81, 100')),
      { question: { text: '9 + 16 = 25', steps: [
        pad('තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාව?', '3 × 3 =', 9, '3 තුන් පාරක්', 'හරි! 9'), pad('හතර වෙනි සමචතුරස්‍ර සංඛ්‍යාව?', '4 × 4 =', 16, '4 හතර පාරක්', 'හරි! 16'),
        pad('දෙක එකතු කරමු', '9 + 16 =', 25, '10 + 15', 'හරි! 25'), choose('25 අයිති කුමන වර්ගයට ද?', ['සමචතුරස්‍ර', 'ත්‍රිකෝණ', 'ප්‍රථමක'], 'සමචතුරස්‍ර', '5 × 5?', 'නියමයි! 5 × 5 = 25'),
      ] }, show: (s) => [{ kind: 'heap', thing: 'paver', n: 9 }, { kind: 'heap', thing: 'paver', n: 9, rows: 3, sign: '9' }, { kind: 'heap', thing: 'paver', n: 16, rows: 4, sign: '16' }, { kind: 'heap', thing: 'paver', n: 25, sign: '9 + 16 = 25' }, { kind: 'heap', thing: 'paver', n: 25, rows: 5, sign: '5 × 5 = 25' }][s.step] as Heap },
    ],
  },
]

/* ---- Patterns, pp. 201-208 ---- */
const named = (list: string, right: string): Step => choose(`${list}… මේ රටාවට කියන්න පුළුවන් නම?`, ['ඉරට්ට සංඛ්‍යා', 'ඔත්තේ සංඛ්‍යා', 'සමචතුරස්‍ර සංඛ්‍යා'], right, 'එකස්ථානයේ ඉලක්කම් බලන්න', `හරි! ${right}`)
/** Coins or counters in a growing row of columns: `before` of them, and `after` once it is answered. */
const grow = (step: Step, thing: Thing, before: number[], after: number[] = before): Round => ({ question: one(step), show: (s) => columns(thing, s.solved ? after : before) })
const CLUES: { id: string; word: string; clues: [string, number, string][] }[] = [
  { id: '6', word: 'NUMBER', clues: [
    ['1 ඉඳන් පිළිවෙළට ගත්තාම 7 වෙනි ඉරට්ට සංඛ්‍යාව', 14, '2, 4, 6, 8…'], ['6 වෙනි ත්‍රිකෝණ සංඛ්‍යාව', triangular(6), '1 + 2 + 3 + 4 + 5 + 6'], ['14ට ළඟ ම ප්‍රථමක සංඛ්‍යාව', 13, '13 ද 15 ද? සාධක බලන්න'],
    ['අඩු ම ප්‍රථමක සංඛ්‍යාව', 2, '1 ප්‍රථමක නෙවෙයි'], ['දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළාම', 5, 'දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාව 1 + 2'], ['හතර වෙනි සමචතුරස්‍ර සංඛ්‍යාවට 2ක් එකතු කළාම', 18, '4 × 4ට 2ක්'],
  ] },
  { id: '7', word: 'SCHOOL', clues: [
    ['18ට වඩා ලොකු, 18ට ළඟ ම ප්‍රථමක සංඛ්‍යාව', 19, '18ට පස්සේ එන එක බලන්න'], ['දෙවෙනි ත්‍රිකෝණ සංඛ්‍යාව', 3, '1 + 2'], ['තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාවට එකක් අඩු සංඛ්‍යාව', 8, '3 × 3 − 1'],
    ['පස් වෙනි ත්‍රිකෝණ සංඛ්‍යාව', triangular(5), '1 + 2 + 3 + 4 + 5'], ['1 ඉඳන් පිළිවෙළට ගත්තාම 8 වෙනි ඔත්තේ සංඛ්‍යාව', 15, '1, 3, 5, 7…'], ['හතර වෙනි ත්‍රිකෝණ සංඛ්‍යාවට 2ක් එකතු කළාම', 12, '1 + 2 + 3 + 4, ඊට 2ක්'],
  ] },
  { id: '8', word: 'YEAR', clues: [
    ['පස් වෙනි සමචතුරස්‍ර සංඛ්‍යාව', 25, '5 × 5'], ['මුල් ම ප්‍රථමක සංඛ්‍යා දෙකේ එකතුව', 5, '2යි, ඊළඟ එකයි'], ['ප්‍රථමකත් නෙවෙයි, සංයුතත් නෙවෙයි', 1, 'එක සාධකයක් විතරක් තියෙන සංඛ්‍යාව'], ['තුන් වෙනි සමචතුරස්‍ර සංඛ්‍යාව දෙකෙන් ගුණ කළාම', 18, '9 × 2'],
  ] },
]
export const PATTERNS: Level[] = [
  {
    id: '1', page: '202', label: 'සලිතාගේ කැටය', start: 'පළමු දවසේ රු. 2යි, දෙවෙනි දවසේ රු. 4යි, තුන්වෙනි දවසේ රු. 6යි', title: 'හිස් පලඳනාවට සල්ලි එකතු වුණා!', rounds: [
      grow(named('2, 4, 6', 'ඉරට්ට සංඛ්‍යා'), 'coin', evens(3)), grow(pad('හතර වෙනි දවසේ කීයක් දාන්නද?', 'රු.', 8, '6ට 2ක් එකතු කරන්න', 'හරි! රු. 8යි'), 'coin', evens(3), evens(4)), grow(pad('පස් වෙනි දවසේ?', 'රු.', 10, '8ට 2ක්', 'හරි! රු. 10යි'), 'coin', evens(4), evens(5)),
      grow(pad('සලිතා රු. 14ක් දැම්මේ කී වෙනි දවසේද?', 'දවස', 7, '2 × ? = 14', 'හරි! 7 වෙනි දවසේ'), 'coin', evens(5), evens(7)), grow(pad('පළමු සතියේ අන්තිමට කැටේ මුළු මුදල කීයද?', '2+4+6+8+10+12+14 =', 56, '2 + 14 = 16, 4 + 12 = 16, 6 + 10 = 16, තව 8', 'හරි! රු. 56යි'), 'coin', evens(7)),
      grow(pad('හිස් පලඳනාව රු. 110යි. දවස් කීයක් එකතු කරන්න ඕනද?', 'දවස්', 10, '56ට 16යි, 18යි, 20යි එකතු කරගෙන යන්න', 'හරි! දවස් 10යි'), 'coin', evens(7), evens(10)),
      grow(pad('යෙහෙළිය දාන්නේ රු. 1, 3, 5… ඒ දවස් 10ට එයාට කීයක් එකතු වෙනවද?', 'රු.', 100, 'සලිතාට වඩා හැම දවසක ම රු. 1ක් අඩුයි', 'නියමයි! 110 − 10 = 100'), 'coin', odds(3), odds(10)),
    ],
  },
  {
    id: '2', page: '203', label: 'සාරියේ පබළු මෝස්තරය', start: 'සාරියේ මෝස්තර ත්‍රිකෝණ සංඛ්‍යා රටාවට', title: 'සාරිය ලස්සන වුණා!', rounds: [
      ...[2, 3, 4].map((k): Round => grow(pad(`සාරියේ ${NTH[k - 1]} මෝස්තරයේ පබළු කීයද?`, `${upTo(k).join(' + ')} =`, triangular(k), 'තීරු එකින් එක ගණන් කරන්න', `හරි! ${triangular(k)}`), 'bead', upTo(k))),
      grow(pad('සාරියේ හයවන මෝස්තරයේ පබළු කීයද? අන්තිම තීරුවේ 7යි', '1+2+3+4+5+6+7 =', 28, '21ට 7ක්', 'හරි! 28'), 'bead', upTo(4), upTo(7)),
      { question: { text: 'පහළ පේළියේ පබළු 12යි', steps: [pad('මෝස්තරයක අන්තිම පේළියේ පබළු 12ක් තියෙනවා. ඒ කී වෙනි ත්‍රිකෝණ සංඛ්‍යාවද?', 'වෙනි', 12, 'පළමු එකේ අන්තිම පේළියේ 1යි, දෙවෙනි එකේ 2යි…', 'හරි! 12 වෙනි එක'), pad('ඒ ත්‍රිකෝණ සංඛ්‍යාවේ අගය කීයද?', '1 + 2 + … + 12 =', triangular(12), '1 + 12 = 13. එහෙම ජෝඩු 6ක්', 'නියමයි! 13 × 6 = 78')] }, show: (s) => columns('bead', s.step ? upTo(12) : [12]) },
    ],
  },
  {
    id: '3', page: '204-205', label: 'කුෂන් කවරය', start: 'පබළු වලින් සමචතුරස්‍ර රටාවක්', title: 'කුෂන් කවරය ඉවරයි!', rounds: [
      ...[4, 5].map((k): Round => ({ question: one(pad(`1, 4, 9… ${NTH[k]} කොටුවට පබළු කීයද?`, `${k} × ${k} =`, k * k, `පේළි ${k}යි, පේළියකට ${k}යි`, `හරි! ${k * k}`)), show: (s) => ({ kind: 'heap', thing: 'bead', n: s.solved ? k * k : (k - 1) ** 2, rows: s.solved ? k : k - 1 }) })),
      { question: one(pick('25, එක ළඟ තියෙන ත්‍රිකෝණ සංඛ්‍යා දෙකක එකතුවක්. ඒ දෙක තෝරමු', [3, 6, 10, 15, 21], (n) => n === 10 || n === 15, 'එකතුව 25 වෙන්න ඕන', 'හරි! 10 + 15 = 25')), show: (s) => (s.solved ? { kind: 'heap', thing: 'bead', n: 25, rows: 5, sign: '10 + 15 = 25' } : columns('bead', upTo(5))) },
      { question: one(pad('එක කුෂන් කවරයකට පබළු කීයක් ඕනද?', '1 + 4 + 9 + 16 + 25 =', 55, '25 + 16 = 41, 41 + 9 = 50', 'නියමයි! පබළු 55යි')), show: columns('bead', [1, 4, 9, 16, 25]) },
    ],
  },
  {
    id: '4', page: '206', label: 'රටාව දිගට ම', start: 'රටාවේ රහස හොයමු', title: 'රටා දෙක ම දන්නවා!', rounds: [
      grow(pad('2, 4, 6, 8, 10… ඊළඟ පදය?', '', 12, 'හැම වෙලේ ම 2ක් වැඩියි', 'හරි! 12'), 'counter', evens(5), evens(6)), grow(pad('ඊටත් පස්සේ?', '12,', 14, '12ට 2ක්', 'හරි! 14'), 'counter', evens(6), evens(7)), grow(named('2, 4, 6, 8, 10', 'ඉරට්ට සංඛ්‍යා'), 'counter', evens(7)),
      grow(pad('මේ රටාවේ 9 වෙනි පදය?', '2 × 9 =', 18, 'පළමු එක 2 × 1, දෙවෙනි එක 2 × 2', 'හරි! 18'), 'counter', evens(7), evens(9)), grow(pad('26, මේ රටාවේ කී වෙනි පදය ද?', '2 × ? = 26.', 13, '26, 2න් බෙදන්න', 'හරි! 13 වෙනි පදය'), 'counter', evens(9), evens(13)),
      grow(pad('1, 3, 5, 7… ඊළඟ පදය?', '', 9, '7ට 2ක්', 'හරි! 9'), 'counter', odds(4), odds(5)), grow(pad('ඊටත් පස්සේ?', '9,', 11, '9ට 2ක්', 'හරි! 11'), 'counter', odds(5), odds(6)), grow(named('1, 3, 5, 7', 'ඔත්තේ සංඛ්‍යා'), 'counter', odds(6)),
      grow(pad('මේ රටාවේ 12 වෙනි පදය?', '2 × 12 − 1 =', 23, '12 වෙනි ඉරට්ට සංඛ්‍යාව 24. ඊට 1ක් අඩුයි', 'හරි! 23'), 'counter', odds(6), odds(12)), grow(pad('31, මේ රටාවේ කී වෙනි පදය ද?', '', 16, '31ට 1ක් එකතු කරලා 2න් බෙදන්න', 'නියමයි! 16 වෙනි පදය'), 'counter', odds(12), odds(16)),
    ],
  },
  {
    id: '5', page: '206-207', label: 'ත්‍රිකෝණ පටිය සහ PVC බට', start: 'හැඩ ගණන් කරමු', title: 'බට ඔක්කොම ගණන් කළා!', rounds: [
      ...[1, 2, 3].map((k): Round => ({ question: one(pad(`${NTH[k]} සැකැස්මේ ත්‍රිකෝණ කීයද?`, 'ත්‍රිකෝණ', 2 * k - 1, 'කොළ පාට ඒවායි, කහ පාට ඒවායි දෙක ම', `හරි! ${2 * k - 1}`)), show: { kind: 'strip', terms: upTo(k) } })),
      { question: one(named('1, 3, 5', 'ඔත්තේ සංඛ්‍යා')), show: { kind: 'strip', terms: [1, 2, 3] } },
      { question: { text: '7 + 9 = 16', steps: [pad('හතර වෙනි සැකැස්මේ ත්‍රිකෝණ කීයද?', 'ත්‍රිකෝණ', 7, '5ට 2ක්', 'හරි! 7'), pad('පස් වෙනි සැකැස්මේ?', 'ත්‍රිකෝණ', 9, '7ට 2ක්', 'හරි! 9'), pad('ඒ දෙකේ එකතුව?', '7 + 9 =', 16, '7ට 9ක්', 'හරි! 16, සමචතුරස්‍ර සංඛ්‍යාවක්')] }, show: (s) => ({ kind: 'strip', terms: upTo(3 + Math.min(2, s.step)) }) },
      { question: one(choose('සාරතී කියනවා, මේ රටාවේ එක ළඟ තියෙන ඕන ම සංඛ්‍යා දෙකක එකතුව සමචතුරස්‍ර සංඛ්‍යාවක් කියලා. එකඟද?', ['එකඟයි', 'එකඟ නැහැ'], 'එකඟ නැහැ', '3 + 5 බලන්න', 'හරි! 3 + 5 = 8, ඒක සමචතුරස්‍ර සංඛ්‍යාවක් නෙවෙයි')), show: { kind: 'strip', terms: [2, 3] } },
      { question: { text: 'PVC බට 66යි', steps: [pad('PVC බට ගොඩේ පහළ ම පේළියේ 11යි. ඉහළට යද්දී එක ගානේ අඩු වෙනවා, උඩ ම එකයි. බට කීයද?', '11+10+9+…+1 =', 66, '11 + 1 = 12, 10 + 2 = 12… එහෙම 5ක්, තව 6', 'හරි! බට 66යි'), pad('66 කියන්නේ කී වෙනි ත්‍රිකෝණ සංඛ්‍යාවද?', 'වෙනි', 11, 'පහළ පේළියේ බට ගණන බලන්න', 'නියමයි! 11 වෙනි එක')] }, show: { kind: 'heap', thing: 'pipe', n: 66, pile: 11 } },
    ],
  },
  ...CLUES.map(({ id, word, clues }): Level => ({
    id, page: '207-208', label: 'රහස් වචනය', start: 'සංඛ්‍යාව හොයමු, ඒකට ගැළපෙන අකුර පේනවා. A = 1, B = 2, C = 3…', title: `රහස් වචනය: ${word}`,
    rounds: clues.map(([text, n, hint], i) => ({ question: one(pad(text, '', n, hint, `හරි! ${n} = ${letter(n)}`)), show: (s) => ({ kind: 'word', numbers: clues.map((c) => c[1]), known: i + (s.solved ? 1 : 0) }) })),
  })),
]
