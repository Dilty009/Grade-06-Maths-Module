import { count, L, pageBefore } from '../../lang'
import { CHECKS } from '../angles/figures'
import { KIND_LIST, KINDS, kindOf, type Opening } from '../angles/angle'
import { digitsOf, divides, indexOf } from '../factors/numbers'
import { FEASTS, signOf } from '../number-line/croc'
import { num } from '../number-line/line'
import { isOdd, isSquare, isTriangular } from '../number-types/kinds'
import { FIELDS } from '../operations/field'
import { ADDITIONS, resultOf, SUBTRACTIONS } from '../operations/harvest'
import { quotient, SHARINGS } from '../operations/share'
import { answerOf, MACHINES } from '../operations/shift'
import { shuffle } from '../place-value/logic'
import { answerTo, MISSIONS } from '../place-value/missions'
import { AT_PLACES, CARGOES, nameOf, nameOptions, say, spaced, valueOptions } from '../place-value/zones'
import { choose, pad, type Step } from '../question'
import { rounded } from '../rounding/numbers'
import { CONVERSIONS } from '../time/convert'
import { DEEDS, digital, spoken, TO_12, TO_24, to24 } from '../time/clock'

/** One question of a final challenge. Every one is taken from an example of the pupils' textbook. */
export interface Trial {
  lesson: string
  page: string
  step: Step
  /** Written on the board, in figures. */
  board?: string
  /** Drawn on the table. */
  angle?: Opening
}
type Draft = Omit<Trial, 'lesson'>
const of = (lesson: string, drafts: Draft[]): Trial[] => drafts.map((d) => ({ ...d, lesson }))
const askOf = (step: Step, text: string): Step => ({ ...step, ask: step.ask ?? text })

const placeValue = of('place-value', [
  ...CARGOES.flatMap((c): Draft[] => {
    const values = valueOptions(c)
    return [
      { page: String(c.page), board: spaced(c.number), step: choose(L(`${AT_PLACES[c.place]} තියෙන ඉලක්කමෙන් දැක්වෙන අගය කීයද?`, `What is the value represented by the digit at the ${AT_PLACES[c.place]}?`), values.map(spaced), spaced(values[1]), L('දකුණේ ඉඳන් ස්ථාන ගණන් කරන්න: එක, දහය, සියය, දහස…', 'Count the places from the right: ones, tens, hundreds, thousands…'), L(`හරි! ${spaced(values[1])}`, `Correct! ${spaced(values[1])}`)) },
      { page: String(c.page), board: spaced(c.number), step: choose(L('මේ සංඛ්‍යාව කියවන්නේ කොහොමද?', 'How do you read this number?'), shuffle(nameOptions(c)), say(nameOf(c)), L('වමේ ඉඳන් කලාපයෙන් කලාපයට කියවන්න', 'Read zone by zone from the left'), L('හරියට ම කියෙව්වා!', 'You read it correctly!')) },
    ]
  }),
  ...MISSIONS.map((m): Draft => ({ page: '8', board: '9  1  5  0  8', step: pad(`9, 1, 5, 0, 8: ${m.ask}`, '', answerTo(m), m.rule?.reminder ?? (m.want === 'largest' ? L('ලොකු ම ඉලක්කම වමට දාන්න', 'Put the largest digit on the left') : L('පුංචි ඒවා වමට. හැබැයි 0න් පටන් ගන්න බැහැ', 'The small ones go to the left. But a number cannot start with 0')), L(`හරි! ${spaced(answerTo(m))}`, `Correct! ${spaced(answerTo(m))}`)) })),
])
const operations = of('operations', [
  ...[ADDITIONS[0], ADDITIONS[2], SUBTRACTIONS[1], SUBTRACTIONS[3]].map((j): Draft => {
    const sum = `${spaced(j.a)} ${j.sign === '+' ? '+' : '−'} ${spaced(j.b)}`
    return { page: j.page, board: sum, step: pad(j.money ? j.story : L(`${j.sign === '+' ? 'එකතු' : 'අඩු'} කරන්න: ${sum}`, `${j.sign === '+' ? 'Add' : 'Subtract'}: ${sum}`), '', resultOf(j), L('කොළයක එක යට එක ලියලා, එකස්ථානයේ ඉඳන් හදන්න', 'Write one below the other on paper and start from the ones place'), L(`හරි! ${spaced(resultOf(j))}`, `Correct! ${spaced(resultOf(j))}`)) }
  }),
  ...FIELDS.slice(0, 2).map((f): Draft => ({ page: f.page, board: `${f.across} × ${f.rows}`, step: pad(f.story, `${f.across} × ${f.rows} =`, f.across * f.rows, L(`${f.across} × 10 හොයලා, ${f.across} × ${f.rows - 10} එකතු කරන්න`, `Find ${f.across} × 10, then add ${f.across} × ${f.rows - 10}`), L(`හරි! ${spaced(f.across * f.rows)}`, `Correct! ${spaced(f.across * f.rows)}`)) })),
  ...MACHINES.flatMap((m) => m.tasks.map((t): Draft => {
    const sum = `${spaced(t.n)} ${t.op} ${spaced(t.by)}`
    return { page: m.page, board: sum, step: pad(t.story ?? L(`${sum} කීයද?`, `What is ${sum}?`), `${sum} =`, answerOf(t), t.op === '×' ? L('ගුණ කරද්දී ඉලක්කම් වමට යනවා. 0 ගණන බලන්න', 'When you multiply, the digits move to the left. Look at the number of zeros') : L('බෙදද්දී ඉලක්කම් දකුණට යනවා. අගින් 0 අඩු වෙනවා', 'When you divide, the digits move to the right. Zeros at the end go away'), L(`හරි! ${spaced(answerOf(t))}`, `Correct! ${spaced(answerOf(t))}`)) }
  })),
  ...SHARINGS.filter((s) => s.total % s.friends === 0).map((s): Draft => ({ page: s.page, board: `${s.total} ÷ ${s.friends}`, step: pad(L(`${s.total} ÷ ${s.friends} කීයද?`, `What is ${s.total} ÷ ${s.friends}?`), `${s.total} ÷ ${s.friends} =`, quotient(s), L(`${s.friends} කීයක් එකතු වුණාම ${s.total}ද?`, `How many lots of ${s.friends} make ${s.total}?`), L(`හරි! ${quotient(s)}`, `Correct! ${quotient(s)}`)) })),
])
const numberLine = of('number-line', [
  ...FEASTS.slice(0, 3).flatMap((f) => f.meals.map(({ left, right }): Draft => ({
    page: f.page, board: `${num(left)}  ?  ${num(right)}`,
    step: choose(L(`${num(left)} සහ ${num(right)} අතරට එන ලකුණ මොකක්ද?`, `Which symbol goes between ${num(left)} and ${num(right)}?`), ['<', '=', '>'], signOf(left, right), L('සංඛ්‍යා රේඛාවේ දකුණට තියෙන සංඛ්‍යාව තමයි ලොකු', 'The number on the right side of the number line is the larger one'), L(`හරි! ${num(left)} ${signOf(left, right)} ${num(right)}`, `Correct! ${num(left)} ${signOf(left, right)} ${num(right)}`)),
  }))),
  { page: '64-65', step: choose(L(`මොස්කව් ${num(-12)} °C, ටෝකියෝ 5 °C, ලන්ඩන් ${num(-3)} °C. සීතල ම නගරය මොකක්ද?`, `Moscow ${num(-12)} °C, Tokyo 5 °C, London ${num(-3)} °C. Which is the coldest city?`), [L('ටෝකියෝ', 'Tokyo'), L('ලන්ඩන්', 'London'), L('මොස්කව්', 'Moscow')], L('මොස්කව්', 'Moscow'), L('බිංදුවට වඩා පහළින් ම තියෙන එක', 'The one that is farthest below zero'), L('හරි! මොස්කව්', 'Correct! Moscow')) },
  { page: '64-65', step: pad(L(`මොස්කව් ${num(-12)} °C. ටෝකියෝ 5 °C. වෙනස අංශක කීයද?`, `Moscow ${num(-12)} °C. Tokyo 5 °C. What is the difference in degrees?`), '', 17, L(`${num(-12)} ඉඳන් 0ට 12යි, 0 ඉඳන් 5ට 5යි`, `From ${num(-12)} to 0 is 12, and from 0 to 5 is 5`), L('හරි! 17', 'Correct! 17')) },
  { page: '58-59', step: choose(L('අයිස් කන්දේ පතුල මුහුදු මට්ටමේ ඉඳන් මීටර 200ක් පහළින්. ඒක ලියන්නේ කොහොමද?', 'The bottom of the iceberg is 200 metres below the sea level. How do you write that?'), ['200', num(-200), '0'], num(-200), L('මුහුදු මට්ටම 0. ඊට පහළ ඒවා සෘණයි', 'The sea level is 0. What is below it is negative'), L(`හරි! ${num(-200)}`, `Correct! ${num(-200)}`)) },
  { page: '65', step: pad(L('0ත් 5ත් අතර තියෙන නිඛිල කීයද?', 'How many integers are there between 0 and 5?'), '', 4, L('දෙපැත්තේ තියෙන 0යි 5යි ගණන් ගන්නේ නැහැ', 'The 0 and the 5 at the two ends are not counted'), L('හරි! 1, 2, 3, 4', 'Correct! 1, 2, 3, 4')) },
  { page: '67', step: pad(L(`${num(-4)}ත් 0ත් අතර තියෙන නිඛිල කීයද?`, `How many integers are there between ${num(-4)} and 0?`), '', 3, L('දෙපැත්තේ තියෙන ඒවා ගණන් ගන්නේ නැහැ', 'The ones at the two ends are not counted'), L(`හරි! ${num(-3)}, ${num(-2)}, ${num(-1)}`, `Correct! ${num(-3)}, ${num(-2)}, ${num(-1)}`)) },
])

/** Openings that cannot be mistaken for a right or a straight angle. */
const clear = (sweep: number) => [90, 180].every((d) => sweep === d || Math.abs(sweep - d) > 12)
const kinds = KIND_LIST.map((k) => KINDS[k].name)
const angles = of('angles', [
  ...CHECKS.flatMap((c) => c.angles.filter((a) => clear(a.sweep)).map((angle): Draft => ({
    page: c.page, angle, step: choose(L('මේ කෝණය මොන වර්ගයේ එකක්ද?', 'What type of angle is this?'), kinds, KINDS[kindOf(angle.sweep)].name, L('කඩදාසි මුල්ල හිතේ තියලා බලන්න: ඍජු කෝණයට අඩුද, වැඩිද?', 'Think of the paper corner: is it less or more than a right angle?'), L(`හරි! ${KINDS[kindOf(angle.sweep)].name}`, `Correct! ${KINDS[kindOf(angle.sweep)].name}`)),
  }))),
  ...([['81-82', L('ඍජු කෝණයට වඩා අඩු', 'less than a right angle'), 'acute'], ['82-83', L('ඍජු කෝණ 2කට සමාන', 'equal to two right angles'), 'straight'], ['84', L('ඍජු කෝණයට වැඩි, සරල කෝණයට අඩු', 'greater than a right angle and less than a straight angle'), 'obtuse'], ['85-86', L('සරල කෝණයට වැඩි, ඍජු කෝණ 4කට අඩු', 'greater than a straight angle and less than four right angles'), 'reflex']] as const).map(([page, what, kind]): Draft => ({
    page, step: choose(L(`${what} කෝණයකට කියන නම මොකක්ද?`, `What do we call an angle that is ${what}?`), kinds, KINDS[kind].name, L('කඩදාසි මුල්ලෙන් මැනපු හැටි මතක් කරන්න', 'Remember how you measured with the paper corner'), L(`හරි! ${KINDS[kind].name}`, `Correct! ${KINDS[kind].name}`)),
  })),
])
const time = of('time', [
  ...TO_24.map((t): Draft => { const q = to24(t); return { page: '115', step: askOf(q.steps[0], q.text) } }),
  ...TO_12.map((t): Draft => {
    const long = t % 60 > 0
    const other = (t + 43_200) % 86_400
    return { page: '117', board: digital(t, long), step: choose(L('පැය 12 ඔරලෝසුවෙන් කියන්නේ කොහොමද?', 'How do you say it in the 12 - hour clock?'), shuffle([spoken(t, long), spoken(other, long), spoken((t + 7200) % 86_400, long)]), spoken(t, long), L('12:00ට කලින් නම් පෙ.ව. ඊට පස්සේ නම් 12ක් අඩු කරන්න', 'Before 12:00 it is a.m. After that, take away 12'), L(`හරි! ${spoken(t, long)}`, `Correct! ${spoken(t, long)}`)) }
  }),
  ...DEEDS.map((q): Draft => ({ page: '99', step: askOf(q.steps[0], L(`${q.text} කියන්න හොඳ ම ඒකකය?`, `What is the most suitable unit for this? ${q.text}`)) })),
  ...CONVERSIONS.filter((c) => c.way === 'up' || c.way === 'down').flatMap((c) => c.amounts.slice(0, 5).map((a): Draft => {
    const n = Number(a)
    const [given, wanted, answer, sum] = c.way === 'up' ? [L(`${c.big} ${n}`, count(n, c.big)), c.small, n * c.per, `${n} × ${c.per} =`] : [L(`${c.small} ${spaced(n)}`, `${spaced(n)} ${c.small}`), c.big, n / c.per, `${spaced(n)} ÷ ${c.per} =`]
    return { page: c.page, step: pad(L(`${given}, ${wanted} කීයද?`, `How many ${wanted} are there in ${given}?`), sum, answer, L(`${c.big} 1 = ${c.small} ${c.per}`, `${count(1, c.big)} = ${c.per} ${c.small}`), L(`හරි! ${wanted} ${spaced(answer)}`, `Correct! ${count(answer, wanted)}`), wanted) }
  })),
])

const near = (page: string, unit: 10 | 100, list: number[]) => list.map((n): Draft => ({
  page, board: String(n), step: pad(L(`${n}, ආසන්න ${unit}ට වටයමු`, `Round off ${n} to the nearest ${unit}`), `${n} →`, rounded(n, unit), unit === 10 ? L('එකස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට, නැත්නම් උඩට', 'If the digit at the ones place is less than 5, go down. If not, go up') : L('දහස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට, නැත්නම් උඩට', 'If the digit at the tens place is less than 5, go down. If not, go up'), L(`හරි! ${rounded(n, unit)}`, `Correct! ${rounded(n, unit)}`)),
}))
const estimation = of('estimation', [
  ...near(pageBefore('142'), 10, [62, 37, 83, 25, 116, 239, 268, 451, 645, 995]), ...near(pageBefore('147-148'), 100, [467, 236, 350, 959, 641, 148, 367, 550, 839, 989]),
  { page: pageBefore('148'), step: pad(L('මහවැලි ගඟේ දිග 335 km. ඒක ආසන්න 100ට වටයමු', 'The Mahaweli River is 335 km long. Round it off to the nearest 100'), '335 →', 300, L('දහස්ථානයේ ඉලක්කම 3යි', 'The digit at the tens place is 3'), L('හරි! 300', 'Correct! 300')) },
  { page: pageBefore('148'), step: pad(L('සපත්තු කුට්ටමක මිල රු. 999යි. ඒක ආසන්න 100ට වටයමු', 'A pair of shoes costs Rs. 999. Round it off to the nearest 100'), L('රු.', 'Rs.'), 1000, L('දහස්ථානයේ ඉලක්කම 9යි', 'The digit at the tens place is 9'), L('හරි! රු. 1 000', 'Correct! Rs. 1 000')) },
])
const [YES, NO] = [L('බෙදෙනවා', 'It is divisible'), L('බෙදෙන්නේ නැහැ', 'It is not divisible')]
const HOW: Record<number, string> = { 2: L('එකස්ථානයේ ඉලක්කම ඉරට්ට ද?', 'Is the digit at the ones place even?'), 3: L('ඉලක්කම් දර්ශකය 3, 6 හෝ 9 ද?', 'Is the digital index 3, 6 or 9?'), 4: L('අග ඉලක්කම් දෙක 4න් බෙදෙනවද?', 'Are the last two digits divisible by 4?'), 5: L('එකස්ථානයේ ඉලක්කම 0 හෝ 5 ද?', 'Is the digit at the ones place 0 or 5?'), 6: L('2නුත් 3නුත් දෙකෙන් ම බෙදෙනවද?', 'Is it divisible by both 2 and 3?'), 9: L('ඉලක්කම් දර්ශකය 9 ද?', 'Is the digital index 9?') }
const by = (page: string, d: number, list: number[]) => list.map((n): Draft => ({
  page: pageBefore(page), board: spaced(n), step: choose(L(`${spaced(n)}, ${d}න් ඉතිරි නැතුව බෙදෙනවද?`, `Is ${spaced(n)} divisible by ${d} without a remainder?`), [YES, NO], divides(d, n) ? YES : NO, HOW[d], L(`හරි! ${spaced(n)}, ${d}න් ${divides(d, n) ? YES : NO}`, `Correct! ${spaced(n)} is ${divides(d, n) ? '' : 'not '}divisible by ${d}`)),
}))
const factors = of('factors', [
  ...by('173-174', 2, [1253, 1000]), ...by('172-175', 5, [95, 107, 540, 1224, 3030]), ...by('176-177', 3, L([132, 405, 753, 2033], [132, 753, 2033])), ...by('177', 9, [149, 243, 7218]),
  ...by('183-184', 4, [132, 450, 1524, 3444, 71032]), ...by('181-182', 6, [154, 1032, 351, 2502, 4246]),
  ...[L(405, 753), 2033, 7218].map((n): Draft => ({ page: pageBefore('176-177'), board: spaced(n), step: pad(L(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීයද?`, `What is the digital index of ${spaced(n)}?`), `${digitsOf(n).join(' + ')} →`, indexOf(n), L('එක ඉලක්කමක් ලැබෙනකල් එකතු කරගෙන යන්න', 'Keep adding until you get a single digit'), L(`හරි! ${indexOf(n)}`, `Correct! ${indexOf(n)}`)) })),
  { page: pageBefore('163'), step: choose(L('15, 95හි සාධකයක් ද?', 'Is 15 a factor of 95?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('නැහැ', 'No'), L('15 × 6 = 90. 95ට තව කීයද?', '15 × 6 = 90. How many more to make 95?'), L('හරි! 5ක් ඉතිරි වෙනවා', 'Correct! The remainder is 5')) },
  { page: L('185-186', '185'), step: pad(L('විවාහ උත්සවයකට 91 දෙනෙක් ආවා. හැම මේසයක් වටේ ම සමාන පිරිසක් වාඩි වුණා. මේස 8කට වඩා තිබුණා. මේස කීයක් තිබුණ ද?', '91 guests attended a wedding. The same number of guests were seated at each table. There were more than 8 tables and less than 91. How many tables were there?'), L('මේස', 'Tables'), 13, L('මේස ගණන 91හි සාධකයක්. සාධක: 1, 7, 13, 91. මේස 91ක් නම්, එක මේසයකට එක්කෙනයි', 'The number of tables is a factor of 91. Factors: 1, 7, 13, 91. With 91 tables, there would be only one person at each'), L('හරි! මේස 13යි', 'Correct! 13 tables')) },
])
const [ODD, EVEN] = [L('ඔත්තේ', 'Odd'), L('ඉරට්ට', 'Even')]
const kindsOf = (n: number) => [isSquare(n) && L('සමචතුරස්‍ර', 'Square'), isTriangular(n) && L('ත්‍රිකෝණ', 'Triangular')].filter(Boolean) as string[]
const numberTypes = of('number-types', [
  ...[332, 99, 448, 7035].map((n): Draft => ({ page: '191', board: spaced(n), step: choose(L(`${spaced(n)}, ඔත්තේ ද ඉරට්ට ද?`, `Is ${spaced(n)} odd or even?`), [ODD, EVEN], isOdd(n) ? ODD : EVEN, L('එකස්ථානයේ ඉලක්කම විතරක් බලන්න', 'Look only at the digit at the ones place'), L('හරි!', 'Correct!')) })),
  { page: '195-196', board: '9', step: choose(L('9 ප්‍රථමක සංඛ්‍යාවක් ද?', 'Is 9 a prime number?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('නැහැ', 'No'), '9 = 3 × 3', L('හරි! 9 සංයුත සංඛ්‍යාවක්', 'Correct! 9 is a composite number')) },
  { page: '195-196', step: pad(L('එක ම ඉරට්ට ප්‍රථමක සංඛ්‍යාව කීයද?', 'What is the only even prime number?'), '', 2, L('අඩු ම ප්‍රථමක සංඛ්‍යාව', 'The smallest prime number'), L('හරි! 2', 'Correct! 2')) },
  { page: '196', step: pad(L('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කීයද?', 'What is the largest prime number less than 100?'), '', 97, L('99 = 9 × 11, 98 = 2 × 49. ඊළඟ එක?', '99 = 9 × 11, 98 = 2 × 49. What comes next?'), L('හරි! 97', 'Correct! 97')) },
  ...[25, 16, 21, 15].map((n): Draft => ({ page: '197-199', board: String(n), step: choose(L(`${n} අයිති කුමන වර්ගයට ද?`, `What type of number is ${n}?`), [L('සමචතුරස්‍ර', 'Square'), L('ත්‍රිකෝණ', 'Triangular')], kindsOf(n), L('1, 4, 9… ද? 1, 3, 6… ද?', 'Is it in 1, 4, 9…? Or in 1, 3, 6…?'), L(`හරි! ${kindsOf(n)[0]} සංඛ්‍යාවක්`, `Correct! A ${kindsOf(n)[0].toLowerCase()} number`)) })),
  { page: '206', board: '2, 4, 6, 8, 10 …', step: pad(L('මේ රටාවේ 9 වෙනි පදය කීයද?', 'What is the 9th term of this pattern?'), '', 18, L('පළමු එක 2 × 1, දෙවෙනි එක 2 × 2', 'The first one is 2 × 1, the second one is 2 × 2'), L('හරි! 18', 'Correct! 18')) },
  { page: '206', board: '1, 3, 5, 7 …', step: pad(L('මේ රටාවේ ඊළඟ පදය කීයද?', 'What is the next term of this pattern?'), '', 9, L('7ට 2ක් එකතු කරන්න', 'Add 2 to 7'), L('හරි! 9', 'Correct! 9')) },
  { page: '206', board: '1, 3, 5, 7 …', step: pad(L('මේ රටාවේ 12 වෙනි පදය කීයද?', 'What is the 12th term of this pattern?'), '', 23, L('12 වෙනි ඉරට්ට සංඛ්‍යාව 24. ඊට 1ක් අඩුයි', 'The 12th even number is 24. This is 1 less'), L('හරි! 23', 'Correct! 23')) },
  { page: '199', board: '1, 3, 6, 10, 15 …', step: pad(L('මේ රටාවේ ඊළඟ පදය කීයද?', 'What is the next term of this pattern?'), '', 21, L('15ට 6ක් එකතු කරන්න', 'Add 6 to 15'), L('හරි! 21', 'Correct! 21')) },
])

export const POOL: Trial[] = [...placeValue, ...operations, ...numberLine, ...angles, ...time, ...estimation, ...factors, ...numberTypes]

export const ASKED = 8
/** Lamps that must be lit to open the gate. */
export const NEEDED = 6
export const finalStars = (lit: number) => (lit < NEEDED ? 0 : lit === ASKED ? 3 : lit === ASKED - 1 ? 2 : 1)

/** A new mix each time, with every lesson in it and no question twice. */
export function draw(lessons: string[], random: () => number = Math.random, asked = ASKED): Trial[] {
  const share = lessons.map((_, i) => Math.floor(asked / lessons.length) + (i < asked % lessons.length ? 1 : 0))
  return shuffle(shuffle(lessons, random).flatMap((lesson, i) => shuffle(POOL.filter((t) => t.lesson === lesson), random).slice(0, share[i])), random)
}

/** The grand challenge: as many questions from each country, one country after the other. */
export const GRAND_ASKED = 12
/** Jewels that make the crown. As in a country, three quarters of the questions. */
export const GRAND_NEEDED = 9
export const grandStars = (set: number) => (set < GRAND_NEEDED ? 0 : set === GRAND_ASKED ? 3 : set > GRAND_NEEDED ? 2 : 1)
export const drawGrand = (countries: string[][], random: () => number = Math.random) => countries.flatMap((lessons) => draw(lessons, random, GRAND_ASKED / countries.length))
