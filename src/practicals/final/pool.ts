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
      { page: String(c.page), board: spaced(c.number), step: choose(L(`මෙම සංඛ්‍යාවේ ${AT_PLACES[c.place]} ඇති ඉලක්කමෙන් දැක්වෙන අගය කීය ද?`, `What is the value represented by the digit at the ${AT_PLACES[c.place]}?`), values.map(spaced), spaced(values[1]), L('දකුණේ සිට ස්ථාන ගණන් කරන්න: එක, දහය, සියය, දහස…', 'Count the places from the right: ones, tens, hundreds, thousands…'), L(`නිවැරදියි! ${spaced(values[1])}`, `Correct! ${spaced(values[1])}`)) },
      { page: String(c.page), board: spaced(c.number), step: choose(L('මෙම සංඛ්‍යාව කියවන නිවැරදි ආකාරය තෝරන්න', 'How do you read this number?'), shuffle(nameOptions(c)), say(nameOf(c)), L('වමේ සිට කලාපයෙන් කලාපයට කියවන්න', 'Read zone by zone from the left'), L('නිවැරදි ව කියවා ඇත!', 'You read it correctly!')) },
    ]
  }),
  ...MISSIONS.map((m): Draft => ({ page: '8', board: '9  1  5  0  8', step: pad(`9, 1, 5, 0, 8: ${m.ask}`, '', answerTo(m), m.rule?.reminder ?? (m.want === 'largest' ? L('විශාල ම ඉලක්කම වම් පසින් ම යොදන්න', 'Put the largest digit on the left') : L('කුඩා ඉලක්කම් වම් පසට යොදන්න. එහෙත් සංඛ්‍යාවක් 0න් ආරම්භ කළ නොහැකි ය', 'The small ones go to the left. But a number cannot start with 0')), L(`නිවැරදියි! ${spaced(answerTo(m))}`, `Correct! ${spaced(answerTo(m))}`)) })),
])
const operations = of('operations', [
  ...[ADDITIONS[0], ADDITIONS[2], SUBTRACTIONS[1], SUBTRACTIONS[3]].map((j): Draft => {
    const sum = `${spaced(j.a)} ${j.sign === '+' ? '+' : '−'} ${spaced(j.b)}`
    return { page: j.page, board: sum, step: pad(j.money ? j.story : L(`${j.sign === '+' ? 'එකතු' : 'අඩු'} කරන්න: ${sum}`, `${j.sign === '+' ? 'Add' : 'Subtract'}: ${sum}`), '', resultOf(j), L('කඩදාසියක සංඛ්‍යා එක යට එක ලියා, එකස්ථානයේ සිට සුළු කරන්න', 'Write one below the other on paper and start from the ones place'), L(`නිවැරදියි! ${spaced(resultOf(j))}`, `Correct! ${spaced(resultOf(j))}`)) }
  }),
  ...FIELDS.slice(0, 2).map((f): Draft => ({ page: f.page, board: `${f.across} × ${f.rows}`, step: pad(f.story, `${f.across} × ${f.rows} =`, f.across * f.rows, L(`${f.across} × 10 සොයා, එයට ${f.across} × ${f.rows - 10} එකතු කරන්න`, `Find ${f.across} × 10, then add ${f.across} × ${f.rows - 10}`), L(`නිවැරදියි! ${spaced(f.across * f.rows)}`, `Correct! ${spaced(f.across * f.rows)}`)) })),
  ...MACHINES.flatMap((m) => m.tasks.map((t): Draft => {
    const sum = `${spaced(t.n)} ${t.op} ${spaced(t.by)}`
    return { page: m.page, board: sum, step: pad(t.story ?? L(`${sum} හි අගය කීය ද?`, `What is ${sum}?`), `${sum} =`, answerOf(t), t.op === '×' ? L('ගුණ කරන විට ඉලක්කම් වමට ගමන් කරයි. 0 ගණන බලන්න', 'When you multiply, the digits move to the left. Look at the number of zeros') : L('බෙදන විට ඉලක්කම් දකුණට ගමන් කරයි. අගින් 0 ගණන අඩු වේ', 'When you divide, the digits move to the right. Zeros at the end go away'), L(`නිවැරදියි! ${spaced(answerOf(t))}`, `Correct! ${spaced(answerOf(t))}`)) }
  })),
  ...SHARINGS.filter((s) => s.total % s.friends === 0).map((s): Draft => ({ page: s.page, board: `${s.total} ÷ ${s.friends}`, step: pad(L(`${s.total} ÷ ${s.friends} හි අගය කීය ද?`, `What is ${s.total} ÷ ${s.friends}?`), `${s.total} ÷ ${s.friends} =`, quotient(s), L(`${s.total} තුළ ${s.friends} ඒවා කීයක් තිබේ ද?`, `How many lots of ${s.friends} make ${s.total}?`), L(`නිවැරදියි! ${quotient(s)}`, `Correct! ${quotient(s)}`)) })),
])
const numberLine = of('number-line', [
  ...FEASTS.slice(0, 3).flatMap((f) => f.meals.map(({ left, right }): Draft => ({
    page: f.page, board: `${num(left)}  ?  ${num(right)}`,
    step: choose(L(`${num(left)} සහ ${num(right)} අතරට යෙදිය යුතු ලකුණ කුමක් ද?`, `Which symbol goes between ${num(left)} and ${num(right)}?`), ['<', '=', '>'], signOf(left, right), L('සංඛ්‍යා රේඛාවේ වඩාත් දකුණු පසින් ඇති සංඛ්‍යාව විශාල ය', 'The number on the right side of the number line is the larger one'), L(`නිවැරදියි! ${num(left)} ${signOf(left, right)} ${num(right)}`, `Correct! ${num(left)} ${signOf(left, right)} ${num(right)}`)),
  }))),
  { page: '64-65', step: choose(L(`නගර තුනක උෂ්ණත්ව: මොස්කව් ${num(-12)} °C, ටෝකියෝ 5 °C, ලන්ඩන් ${num(-3)} °C. අඩු ම උෂ්ණත්වය ඇති නගරය කුමක් ද?`, `Moscow ${num(-12)} °C, Tokyo 5 °C, London ${num(-3)} °C. Which is the coldest city?`), [L('ටෝකියෝ', 'Tokyo'), L('ලන්ඩන්', 'London'), L('මොස්කව්', 'Moscow')], L('මොස්කව්', 'Moscow'), L('බිංදුවට වඩා පහළින් ම ඇති උෂ්ණත්වය බලන්න', 'The one that is farthest below zero'), L('නිවැරදියි! මොස්කව්', 'Correct! Moscow')) },
  { page: '64-65', step: pad(L(`මොස්කව් නගරයේ උෂ්ණත්වය ${num(-12)} °C කි. ටෝකියෝ නගරයේ උෂ්ණත්වය 5 °C කි. උෂ්ණත්ව දෙක අතර වෙනස අංශක කීය ද?`, `Moscow ${num(-12)} °C. Tokyo 5 °C. What is the difference in degrees?`), '', 17, L(`${num(-12)} සිට 0ට අංශක 12කි. 0 සිට 5ට අංශක 5කි`, `From ${num(-12)} to 0 is 12, and from 0 to 5 is 5`), L('නිවැරදියි! 17', 'Correct! 17')) },
  { page: '58-59', step: choose(L('අයිස් කන්දක පතුල ඇත්තේ මුහුදු මට්ටමේ සිට මීටර 200ක් පහළින් ය. එම පිහිටීම දැක්වෙන සංඛ්‍යාව කුමක් ද?', 'The bottom of the iceberg is 200 metres below the sea level. How do you write that?'), ['200', num(-200), '0'], num(-200), L('මුහුදු මට්ටම 0 වේ. ඊට පහළ අගයන් සෘණ වේ', 'The sea level is 0. What is below it is negative'), L(`නිවැරදියි! ${num(-200)}`, `Correct! ${num(-200)}`)) },
  { page: '65', step: pad(L('0 සහ 5 අතර ඇති නිඛිල ගණන කීය ද?', 'How many integers are there between 0 and 5?'), '', 4, L('දෙපස ඇති 0 සහ 5 ගණන් නොගන්න', 'The 0 and the 5 at the two ends are not counted'), L('නිවැරදියි! 1, 2, 3, 4', 'Correct! 1, 2, 3, 4')) },
  { page: '67', step: pad(L(`${num(-4)} සහ 0 අතර ඇති නිඛිල ගණන කීය ද?`, `How many integers are there between ${num(-4)} and 0?`), '', 3, L('දෙපස ඇති සංඛ්‍යා දෙක ගණන් නොගන්න', 'The ones at the two ends are not counted'), L(`නිවැරදියි! ${num(-3)}, ${num(-2)}, ${num(-1)}`, `Correct! ${num(-3)}, ${num(-2)}, ${num(-1)}`)) },
])

/** Openings that cannot be mistaken for a right or a straight angle. */
const clear = (sweep: number) => [90, 180].every((d) => sweep === d || Math.abs(sweep - d) > 12)
const kinds = KIND_LIST.map((k) => KINDS[k].name)
const angles = of('angles', [
  ...CHECKS.flatMap((c) => c.angles.filter((a) => clear(a.sweep)).map((angle): Draft => ({
    page: c.page, angle, step: choose(L('මෙම කෝණය අයත් වන වර්ගය කුමක් ද?', 'What type of angle is this?'), kinds, KINDS[kindOf(angle.sweep)].name, L('කඩදාසි මුල්ල සිහිපත් කරන්න. කෝණය, ඍජු කෝණයකට වඩා අඩු ද, වැඩි ද?', 'Think of the paper corner: is it less or more than a right angle?'), L(`නිවැරදියි! ${KINDS[kindOf(angle.sweep)].name}`, `Correct! ${KINDS[kindOf(angle.sweep)].name}`)),
  }))),
  ...([['81-82', L('ඍජු කෝණයකට වඩා අඩු', 'less than a right angle'), 'acute'], ['82-83', L('ඍජු කෝණ 2කට සමාන', 'equal to two right angles'), 'straight'], ['84', L('ඍජු කෝණයකට වඩා වැඩි, සරල කෝණයකට වඩා අඩු', 'greater than a right angle and less than a straight angle'), 'obtuse'], ['85-86', L('සරල කෝණයකට වඩා වැඩි, ඍජු කෝණ 4කට වඩා අඩු', 'greater than a straight angle and less than four right angles'), 'reflex']] as const).map(([page, what, kind]): Draft => ({
    page, step: choose(L(`${what} කෝණයක් හඳුන්වන නම කුමක් ද?`, `What do we call an angle that is ${what}?`), kinds, KINDS[kind].name, L('කඩදාසි මුල්ලෙන් කෝණ පරීක්ෂා කළ ආකාරය සිහිපත් කරන්න', 'Remember how you measured with the paper corner'), L(`නිවැරදියි! ${KINDS[kind].name}`, `Correct! ${KINDS[kind].name}`)),
  })),
])
const time = of('time', [
  ...TO_24.map((t): Draft => { const q = to24(t); return { page: '115', step: askOf(q.steps[0], q.text) } }),
  ...TO_12.map((t): Draft => {
    const long = t % 60 > 0
    const other = (t + 43_200) % 86_400
    return { page: '117', board: digital(t, long), step: choose(L('මෙම වේලාව, පැය 12 ඔරලෝසුවට අනුව දක්වන ආකාරය තෝරන්න', 'How do you say it in the 12 - hour clock?'), shuffle([spoken(t, long), spoken(other, long), spoken((t + 7200) % 86_400, long)]), spoken(t, long), L('12:00ට පෙර නම් පෙ.ව. වේ. ඊට පසු නම් පැය ගණනින් 12ක් අඩු කරන්න', 'Before 12:00 it is a.m. After that, take away 12'), L(`නිවැරදියි! ${spoken(t, long)}`, `Correct! ${spoken(t, long)}`)) }
  }),
  ...DEEDS.map((q): Draft => ({ page: '99', step: askOf(q.steps[0], L(`${q.text}`, `What is the most suitable unit for this? ${q.text}`)) })),
  ...CONVERSIONS.filter((c) => c.way === 'up' || c.way === 'down').flatMap((c) => c.amounts.slice(0, 5).map((a): Draft => {
    const n = Number(a)
    const [given, wanted, answer, sum] = c.way === 'up' ? [L(`${c.big} ${n}`, count(n, c.big)), c.small, n * c.per, `${n} × ${c.per} =`] : [L(`${c.small} ${spaced(n)}`, `${spaced(n)} ${c.small}`), c.big, n / c.per, `${spaced(n)} ÷ ${c.per} =`]
    return { page: c.page, step: pad(L(`${given}, ${wanted}වලින් දක්වන්න`, `How many ${wanted} are there in ${given}?`), sum, answer, L(`${c.big} 1 = ${c.small} ${c.per}`, `${count(1, c.big)} = ${c.per} ${c.small}`), L(`නිවැරදියි! ${wanted} ${spaced(answer)}`, `Correct! ${count(answer, wanted)}`), wanted) }
  })),
])

const near = (page: string, unit: 10 | 100, list: number[]) => list.map((n): Draft => ({
  page, board: String(n), step: pad(L(`${n}, ආසන්න ${unit}ට වටයන්න`, `Round off ${n} to the nearest ${unit}`), `${n} →`, rounded(n, unit), unit === 10 ? L('එකස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට ද, 5 හෝ 5ට වැඩි නම් ඉහළට ද වටයන්න', 'If the digit at the ones place is less than 5, go down. If not, go up') : L('දහයස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට ද, 5 හෝ 5ට වැඩි නම් ඉහළට ද වටයන්න', 'If the digit at the tens place is less than 5, go down. If not, go up'), L(`නිවැරදියි! ${rounded(n, unit)}`, `Correct! ${rounded(n, unit)}`)),
}))
const estimation = of('estimation', [
  ...near(pageBefore('142'), 10, [62, 37, 83, 25, 116, 239, 268, 451, 645, 995]), ...near(pageBefore('147-148'), 100, [467, 236, 350, 959, 641, 148, 367, 550, 839, 989]),
  { page: pageBefore('148'), step: pad(L('මහවැලි ගඟේ දිග 335 km කි. එම දිග ආසන්න 100ට වටයන්න', 'The Mahaweli River is 335 km long. Round it off to the nearest 100'), '335 →', 300, L('දහයස්ථානයේ ඉලක්කම 3 වේ', 'The digit at the tens place is 3'), L('නිවැරදියි! 300', 'Correct! 300')) },
  { page: pageBefore('148'), step: pad(L('සපත්තු කුට්ටමක මිල රු. 999කි. එම මිල ආසන්න 100ට වටයන්න', 'A pair of shoes costs Rs. 999. Round it off to the nearest 100'), L('රු.', 'Rs.'), 1000, L('දහයස්ථානයේ ඉලක්කම 9 වේ', 'The digit at the tens place is 9'), L('නිවැරදියි! රු. 1 000', 'Correct! Rs. 1 000')) },
])
const [YES, NO] = [L('බෙදේ', 'It is divisible'), L('නොබෙදේ', 'It is not divisible')]
const HOW: Record<number, string> = { 2: L('එකස්ථානයේ ඉලක්කම ඉරට්ට සංඛ්‍යාවක් ද?', 'Is the digit at the ones place even?'), 3: L('ඉලක්කම් දර්ශකය 3, 6 හෝ 9 ද?', 'Is the digital index 3, 6 or 9?'), 4: L('අග ඉලක්කම් දෙකෙන් සෑදෙන සංඛ්‍යාව 4න් බෙදේ ද?', 'Are the last two digits divisible by 4?'), 5: L('එකස්ථානයේ ඉලක්කම 0 හෝ 5 ද?', 'Is the digit at the ones place 0 or 5?'), 6: L('එය 2න් ද 3න් ද යන දෙකෙන් ම බෙදේ ද?', 'Is it divisible by both 2 and 3?'), 9: L('ඉලක්කම් දර්ශකය 9 ද?', 'Is the digital index 9?') }
const by = (page: string, d: number, list: number[]) => list.map((n): Draft => ({
  page: pageBefore(page), board: spaced(n), step: choose(L(`${spaced(n)}, ${d}න් ඉතිරියක් නොමැති ව බෙදේ ද?`, `Is ${spaced(n)} divisible by ${d} without a remainder?`), [YES, NO], divides(d, n) ? YES : NO, HOW[d], L(`නිවැරදියි! ${spaced(n)}, ${d}න් ${divides(d, n) ? YES : NO}`, `Correct! ${spaced(n)} is ${divides(d, n) ? '' : 'not '}divisible by ${d}`)),
}))
const factors = of('factors', [
  ...by('173-174', 2, [1253, 1000]), ...by('172-175', 5, [95, 107, 540, 1224, 3030]), ...by('176-177', 3, L([132, 405, 753, 2033], [132, 753, 2033])), ...by('177', 9, [149, 243, 7218]),
  ...by('183-184', 4, [132, 450, 1524, 3444, 71032]), ...by('181-182', 6, [154, 1032, 351, 2502, 4246]),
  ...[L(405, 753), 2033, 7218].map((n): Draft => ({ page: pageBefore('176-177'), board: spaced(n), step: pad(L(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීය ද?`, `What is the digital index of ${spaced(n)}?`), `${digitsOf(n).join(' + ')} →`, indexOf(n), L('තනි ඉලක්කමක් ලැබෙන තෙක් ඉලක්කම් එකතු කරන්න', 'Keep adding until you get a single digit'), L(`නිවැරදියි! ${indexOf(n)}`, `Correct! ${indexOf(n)}`)) })),
  { page: pageBefore('163'), step: choose(L('15, 95හි සාධකයක් ද?', 'Is 15 a factor of 95?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('නැත', 'No'), L('15 × 6 = 90. 95 ලබා ගැනීමට තවත් කීයක් එකතු කළ යුතු ද?', '15 × 6 = 90. How many more to make 95?'), L('නිවැරදියි! 95, 15න් බෙදූ විට 5ක් ඉතිරි වේ', 'Correct! The remainder is 5')) },
  { page: L('185-186', '185'), step: pad(L('විවාහ උත්සවයකට අමුත්තෝ 91 දෙනෙක් පැමිණියහ. සෑම මේසයක් වටා ම සමාන පිරිසක් අසුන් ගත්හ. මේස ගණන 8ට වැඩි ය, 91ට අඩු ය. මේස ගණන කීය ද?', '91 guests attended a wedding. The same number of guests were seated at each table. There were more than 8 tables and less than 91. How many tables were there?'), L('මේස', 'Tables'), 13, L('මේස ගණන 91හි සාධකයකි. 91හි සාධක: 1, 7, 13, 91', 'The number of tables is a factor of 91. Factors: 1, 7, 13, 91. With 91 tables, there would be only one person at each'), L('නිවැරදියි! මේස 13කි', 'Correct! 13 tables')) },
])
const [ODD, EVEN] = [L('ඔත්තේ', 'Odd'), L('ඉරට්ට', 'Even')]
const kindsOf = (n: number) => [isSquare(n) && L('සමචතුරස්‍ර', 'Square'), isTriangular(n) && L('ත්‍රිකෝණ', 'Triangular')].filter(Boolean) as string[]
const numberTypes = of('number-types', [
  ...[332, 99, 448, 7035].map((n): Draft => ({ page: '191', board: spaced(n), step: choose(L(`${spaced(n)}, ඔත්තේ සංඛ්‍යාවක් ද, ඉරට්ට සංඛ්‍යාවක් ද?`, `Is ${spaced(n)} odd or even?`), [ODD, EVEN], isOdd(n) ? ODD : EVEN, L('එකස්ථානයේ ඉලක්කම පමණක් බලන්න', 'Look only at the digit at the ones place'), L('නිවැරදියි!', 'Correct!')) })),
  { page: '195-196', board: '9', step: choose(L('9 ප්‍රථමක සංඛ්‍යාවක් ද?', 'Is 9 a prime number?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('නැත', 'No'), '9 = 3 × 3', L('නිවැරදියි! 9 සංයුත සංඛ්‍යාවකි', 'Correct! 9 is a composite number')) },
  { page: '195-196', step: pad(L('ප්‍රථමක සංඛ්‍යා අතරින් ඉරට්ට වන එක ම සංඛ්‍යාව කුමක් ද?', 'What is the only even prime number?'), '', 2, L('එය කුඩා ම ප්‍රථමක සංඛ්‍යාව වේ', 'The smallest prime number'), L('නිවැරදියි! 2', 'Correct! 2')) },
  { page: '196', step: pad(L('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කුමක් ද?', 'What is the largest prime number less than 100?'), '', 97, L('99 = 9 × 11, 98 = 2 × 49. මීළඟට 97 පරීක්ෂා කරන්න', '99 = 9 × 11, 98 = 2 × 49. What comes next?'), L('නිවැරදියි! 97', 'Correct! 97')) },
  ...[25, 16, 21, 15].map((n): Draft => ({ page: '197-199', board: String(n), step: choose(L(`${n}, පහත කුමන වර්ගයේ සංඛ්‍යාවක් ද?`, `What type of number is ${n}?`), [L('සමචතුරස්‍ර', 'Square'), L('ත්‍රිකෝණ', 'Triangular')], kindsOf(n), L('එය ඇත්තේ 1, 4, 9… රටාවේ ද, 1, 3, 6… රටාවේ ද?', 'Is it in 1, 4, 9…? Or in 1, 3, 6…?'), L(`නිවැරදියි! ${kindsOf(n)[0]} සංඛ්‍යාවකි`, `Correct! A ${kindsOf(n)[0].toLowerCase()} number`)) })),
  { page: '206', board: '2, 4, 6, 8, 10 …', step: pad(L('මෙම සංඛ්‍යා රටාවේ 9 වන පදය කීය ද?', 'What is the 9th term of this pattern?'), '', 18, L('පළමු පදය 2 × 1 ද, දෙවන පදය 2 × 2 ද වේ', 'The first one is 2 × 1, the second one is 2 × 2'), L('නිවැරදියි! 18', 'Correct! 18')) },
  { page: '206', board: '1, 3, 5, 7 …', step: pad(L('මෙම සංඛ්‍යා රටාවේ මීළඟ පදය කීය ද?', 'What is the next term of this pattern?'), '', 9, L('7ට 2ක් එකතු කරන්න', 'Add 2 to 7'), L('නිවැරදියි! 9', 'Correct! 9')) },
  { page: '206', board: '1, 3, 5, 7 …', step: pad(L('මෙම සංඛ්‍යා රටාවේ 12 වන පදය කීය ද?', 'What is the 12th term of this pattern?'), '', 23, L('12 වන ඉරට්ට සංඛ්‍යාව 24 වේ. මෙය ඊට වඩා 1ක් අඩු ය', 'The 12th even number is 24. This is 1 less'), L('නිවැරදියි! 23', 'Correct! 23')) },
  { page: '199', board: '1, 3, 6, 10, 15 …', step: pad(L('මෙම සංඛ්‍යා රටාවේ මීළඟ පදය කීය ද?', 'What is the next term of this pattern?'), '', 21, L('15ට 6ක් එකතු කරන්න', 'Add 6 to 15'), L('නිවැරදියි! 21', 'Correct! 21')) },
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
