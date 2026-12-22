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
      { page: String(c.page), board: spaced(c.number), step: choose(`${AT_PLACES[c.place]} තියෙන ඉලක්කමෙන් දැක්වෙන අගය කීයද?`, values.map(spaced), spaced(values[1]), 'දකුණේ ඉඳන් ස්ථාන ගණන් කරන්න: එක, දහය, සියය, දහස…', `හරි! ${spaced(values[1])}`) },
      { page: String(c.page), board: spaced(c.number), step: choose('මේ සංඛ්‍යාව කියවන්නේ කොහොමද?', shuffle(nameOptions(c)), say(nameOf(c)), 'වමේ ඉඳන් කලාපයෙන් කලාපයට කියවන්න', 'හරියට ම කියෙව්වා!') },
    ]
  }),
  ...MISSIONS.map((m): Draft => ({ page: '8', board: '9  1  5  0  8', step: pad(`9, 1, 5, 0, 8: ${m.ask}`, '', answerTo(m), m.rule?.reminder ?? (m.want === 'largest' ? 'ලොකු ම ඉලක්කම වමට දාන්න' : 'පුංචි ඒවා වමට. හැබැයි 0න් පටන් ගන්න බැහැ'), `හරි! ${spaced(answerTo(m))}`) })),
])
const operations = of('operations', [
  ...[ADDITIONS[0], ADDITIONS[2], SUBTRACTIONS[1], SUBTRACTIONS[3]].map((j): Draft => {
    const sum = `${spaced(j.a)} ${j.sign === '+' ? '+' : '−'} ${spaced(j.b)}`
    return { page: j.page, board: sum, step: pad(j.money ? j.story : `${j.sign === '+' ? 'එකතු' : 'අඩු'} කරන්න: ${sum}`, '', resultOf(j), 'කොළයක එක යට එක ලියලා, එකස්ථානයේ ඉඳන් හදන්න', `හරි! ${spaced(resultOf(j))}`) }
  }),
  ...FIELDS.slice(0, 2).map((f): Draft => ({ page: f.page, board: `${f.across} × ${f.rows}`, step: pad(f.story, `${f.across} × ${f.rows} =`, f.across * f.rows, `${f.across} × 10 හොයලා, ${f.across} × ${f.rows - 10} එකතු කරන්න`, `හරි! ${spaced(f.across * f.rows)}`) })),
  ...MACHINES.flatMap((m) => m.tasks.map((t): Draft => {
    const sum = `${spaced(t.n)} ${t.op} ${spaced(t.by)}`
    return { page: m.page, board: sum, step: pad(t.story ?? `${sum} කීයද?`, `${sum} =`, answerOf(t), t.op === '×' ? 'ගුණ කරද්දී ඉලක්කම් වමට යනවා. 0 ගණන බලන්න' : 'බෙදද්දී ඉලක්කම් දකුණට යනවා. අගින් 0 අඩු වෙනවා', `හරි! ${spaced(answerOf(t))}`) }
  })),
  ...SHARINGS.filter((s) => s.total % s.friends === 0).map((s): Draft => ({ page: s.page, board: `${s.total} ÷ ${s.friends}`, step: pad(`${s.total} ÷ ${s.friends} කීයද?`, `${s.total} ÷ ${s.friends} =`, quotient(s), `${s.friends} කීයක් එකතු වුණාම ${s.total}ද?`, `හරි! ${quotient(s)}`) })),
])
const numberLine = of('number-line', [
  ...FEASTS.slice(0, 3).flatMap((f) => f.meals.map(({ left, right }): Draft => ({
    page: f.page, board: `${num(left)}  ?  ${num(right)}`,
    step: choose(`${num(left)} සහ ${num(right)} අතරට එන ලකුණ මොකක්ද?`, ['<', '=', '>'], signOf(left, right), 'සංඛ්‍යා රේඛාවේ දකුණට තියෙන සංඛ්‍යාව තමයි ලොකු', `හරි! ${num(left)} ${signOf(left, right)} ${num(right)}`),
  }))),
  { page: '64-65', step: choose(`මොස්කව් ${num(-12)} °C, ටෝකියෝ 5 °C, ලන්ඩන් ${num(-3)} °C. සීතල ම නගරය මොකක්ද?`, ['ටෝකියෝ', 'ලන්ඩන්', 'මොස්කව්'], 'මොස්කව්', 'බිංදුවට වඩා පහළින් ම තියෙන එක', 'හරි! මොස්කව්') },
  { page: '64-65', step: pad(`මොස්කව් ${num(-12)} °C. ටෝකියෝ 5 °C. වෙනස අංශක කීයද?`, '', 17, `${num(-12)} ඉඳන් 0ට 12යි, 0 ඉඳන් 5ට 5යි`, 'හරි! 17') },
  { page: '58-59', step: choose('අයිස් කන්දේ පතුල මුහුදු මට්ටමේ ඉඳන් මීටර 200ක් පහළින්. ඒක ලියන්නේ කොහොමද?', ['200', num(-200), '0'], num(-200), 'මුහුදු මට්ටම 0. ඊට පහළ ඒවා සෘණයි', `හරි! ${num(-200)}`) },
  { page: '65', step: pad('0ත් 5ත් අතර තියෙන නිඛිල කීයද?', '', 4, 'දෙපැත්තේ තියෙන 0යි 5යි ගණන් ගන්නේ නැහැ', 'හරි! 1, 2, 3, 4') },
  { page: '67', step: pad(`${num(-4)}ත් 0ත් අතර තියෙන නිඛිල කීයද?`, '', 3, 'දෙපැත්තේ තියෙන ඒවා ගණන් ගන්නේ නැහැ', `හරි! ${num(-3)}, ${num(-2)}, ${num(-1)}`) },
])

/** Openings that cannot be mistaken for a right or a straight angle. */
const clear = (sweep: number) => [90, 180].every((d) => sweep === d || Math.abs(sweep - d) > 12)
const kinds = KIND_LIST.map((k) => KINDS[k].name)
const angles = of('angles', [
  ...CHECKS.flatMap((c) => c.angles.filter((a) => clear(a.sweep)).map((angle): Draft => ({
    page: c.page, angle, step: choose('මේ කෝණය මොන වර්ගයේ එකක්ද?', kinds, KINDS[kindOf(angle.sweep)].name, 'කඩදාසි මුල්ල හිතේ තියලා බලන්න: ඍජු කෝණයට අඩුද, වැඩිද?', `හරි! ${KINDS[kindOf(angle.sweep)].name}`),
  }))),
  ...([['81-82', 'ඍජු කෝණයට වඩා අඩු', 'acute'], ['82-83', 'ඍජු කෝණ 2කට සමාන', 'straight'], ['84', 'ඍජු කෝණයට වැඩි, සරල කෝණයට අඩු', 'obtuse'], ['85-86', 'සරල කෝණයට වැඩි, ඍජු කෝණ 4කට අඩු', 'reflex']] as const).map(([page, what, kind]): Draft => ({
    page, step: choose(`${what} කෝණයකට කියන නම මොකක්ද?`, kinds, KINDS[kind].name, 'කඩදාසි මුල්ලෙන් මැනපු හැටි මතක් කරන්න', `හරි! ${KINDS[kind].name}`),
  })),
])
const time = of('time', [
  ...TO_24.map((t): Draft => { const q = to24(t); return { page: '115', step: askOf(q.steps[0], q.text) } }),
  ...TO_12.map((t): Draft => {
    const long = t % 60 > 0
    const other = (t + 43_200) % 86_400
    return { page: '117', board: digital(t, long), step: choose('පැය 12 ඔරලෝසුවෙන් කියන්නේ කොහොමද?', shuffle([spoken(t, long), spoken(other, long), spoken((t + 7200) % 86_400, long)]), spoken(t, long), '12:00ට කලින් නම් පෙ.ව. ඊට පස්සේ නම් 12ක් අඩු කරන්න', `හරි! ${spoken(t, long)}`) }
  }),
  ...DEEDS.map((q): Draft => ({ page: '99', step: askOf(q.steps[0], `${q.text} කියන්න හොඳ ම ඒකකය?`) })),
  ...CONVERSIONS.filter((c) => c.way === 'up' || c.way === 'down').flatMap((c) => c.amounts.slice(0, 5).map((a): Draft => {
    const n = Number(a)
    const [given, wanted, answer, sum] = c.way === 'up' ? [`${c.big} ${n}`, c.small, n * c.per, `${n} × ${c.per} =`] : [`${c.small} ${spaced(n)}`, c.big, n / c.per, `${spaced(n)} ÷ ${c.per} =`]
    return { page: c.page, step: pad(`${given}, ${wanted} කීයද?`, sum, answer, `${c.big} 1 = ${c.small} ${c.per}`, `හරි! ${wanted} ${spaced(answer)}`, wanted) }
  })),
])

const near = (page: string, unit: 10 | 100, list: number[]) => list.map((n): Draft => ({
  page, board: String(n), step: pad(`${n}, ආසන්න ${unit}ට වටයමු`, `${n} →`, rounded(n, unit), unit === 10 ? 'එකස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට, නැත්නම් උඩට' : 'දහස්ථානයේ ඉලක්කම 5ට අඩු නම් පහළට, නැත්නම් උඩට', `හරි! ${rounded(n, unit)}`),
}))
const estimation = of('estimation', [
  ...near('142', 10, [62, 37, 83, 25, 116, 239, 268, 451, 645, 995]), ...near('147-148', 100, [467, 236, 350, 959, 641, 148, 367, 550, 839, 989]),
  { page: '148', step: pad('මහවැලි ගඟේ දිග 335 km. ඒක ආසන්න 100ට වටයමු', '335 →', 300, 'දහස්ථානයේ ඉලක්කම 3යි', 'හරි! 300') },
  { page: '148', step: pad('සපත්තු කුට්ටමක මිල රු. 999යි. ඒක ආසන්න 100ට වටයමු', 'රු.', 1000, 'දහස්ථානයේ ඉලක්කම 9යි', 'හරි! රු. 1 000') },
])
const [YES, NO] = ['බෙදෙනවා', 'බෙදෙන්නේ නැහැ']
const HOW: Record<number, string> = { 2: 'එකස්ථානයේ ඉලක්කම ඉරට්ට ද?', 3: 'ඉලක්කම් දර්ශකය 3, 6 හෝ 9 ද?', 4: 'අග ඉලක්කම් දෙක 4න් බෙදෙනවද?', 5: 'එකස්ථානයේ ඉලක්කම 0 හෝ 5 ද?', 6: '2නුත් 3නුත් දෙකෙන් ම බෙදෙනවද?', 9: 'ඉලක්කම් දර්ශකය 9 ද?' }
const by = (page: string, d: number, list: number[]) => list.map((n): Draft => ({
  page, board: spaced(n), step: choose(`${spaced(n)}, ${d}න් ඉතිරි නැතුව බෙදෙනවද?`, [YES, NO], divides(d, n) ? YES : NO, HOW[d], `හරි! ${spaced(n)}, ${d}න් ${divides(d, n) ? YES : NO}`),
}))
const factors = of('factors', [
  ...by('173-174', 2, [1253, 1000]), ...by('172-175', 5, [95, 107, 540, 1224, 3030]), ...by('176-177', 3, [132, 405, 753, 2033]), ...by('177', 9, [149, 243, 7218]),
  ...by('183-184', 4, [132, 450, 1524, 3444, 71032]), ...by('181-182', 6, [154, 1032, 351, 2502, 4246]),
  ...[405, 2033, 7218].map((n): Draft => ({ page: '176-177', board: spaced(n), step: pad(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීයද?`, `${digitsOf(n).join(' + ')} →`, indexOf(n), 'එක ඉලක්කමක් ලැබෙනකල් එකතු කරගෙන යන්න', `හරි! ${indexOf(n)}`) })),
  { page: '163', step: choose('15, 95හි සාධකයක් ද?', ['ඔව්', 'නැහැ'], 'නැහැ', '15 × 6 = 90. 95ට තව කීයද?', 'හරි! 5ක් ඉතිරි වෙනවා') },
  { page: '185-186', step: pad('අමුත්තෝ 91යි. හැම මේසෙක ම සමාන ගණනක්. මේස 8ට වඩා වැඩියි, 91ට අඩුයි. මේස කීයද?', 'මේස', 13, '91හි සාධක: 1, 7, 13, 91', 'හරි! මේස 13යි') },
])
const [ODD, EVEN] = ['ඔත්තේ', 'ඉරට්ට']
const kindsOf = (n: number) => [isSquare(n) && 'සමචතුරස්‍ර', isTriangular(n) && 'ත්‍රිකෝණ'].filter(Boolean) as string[]
const numberTypes = of('number-types', [
  ...[332, 99, 448, 7035].map((n): Draft => ({ page: '191', board: spaced(n), step: choose(`${spaced(n)}, ඔත්තේ ද ඉරට්ට ද?`, [ODD, EVEN], isOdd(n) ? ODD : EVEN, 'එකස්ථානයේ ඉලක්කම විතරක් බලන්න', 'හරි!') })),
  { page: '195-196', board: '9', step: choose('9 ප්‍රථමක සංඛ්‍යාවක් ද?', ['ඔව්', 'නැහැ'], 'නැහැ', '9 = 3 × 3', 'හරි! 9 සංයුත සංඛ්‍යාවක්') },
  { page: '195-196', step: pad('එක ම ඉරට්ට ප්‍රථමක සංඛ්‍යාව කීයද?', '', 2, 'අඩු ම ප්‍රථමක සංඛ්‍යාව', 'හරි! 2') },
  { page: '196', step: pad('100ට අඩු විශාල ම ප්‍රථමක සංඛ්‍යාව කීයද?', '', 97, '99 = 9 × 11, 98 = 2 × 49. ඊළඟ එක?', 'හරි! 97') },
  ...[25, 16, 21, 15].map((n): Draft => ({ page: '197-199', board: String(n), step: choose(`${n} අයිති කුමන වර්ගයට ද?`, ['සමචතුරස්‍ර', 'ත්‍රිකෝණ'], kindsOf(n), '1, 4, 9… ද? 1, 3, 6… ද?', `හරි! ${kindsOf(n)[0]} සංඛ්‍යාවක්`) })),
  { page: '206', board: '2, 4, 6, 8, 10 …', step: pad('මේ රටාවේ 9 වෙනි පදය කීයද?', '', 18, 'පළමු එක 2 × 1, දෙවෙනි එක 2 × 2', 'හරි! 18') },
  { page: '206', board: '1, 3, 5, 7 …', step: pad('මේ රටාවේ ඊළඟ පදය කීයද?', '', 9, '7ට 2ක් එකතු කරන්න', 'හරි! 9') },
  { page: '206', board: '1, 3, 5, 7 …', step: pad('මේ රටාවේ 12 වෙනි පදය කීයද?', '', 23, '12 වෙනි ඉරට්ට සංඛ්‍යාව 24. ඊට 1ක් අඩුයි', 'හරි! 23') },
  { page: '199', board: '1, 3, 6, 10, 15 …', step: pad('මේ රටාවේ ඊළඟ පදය කීයද?', '', 21, '15ට 6ක් එකතු කරන්න', 'හරි! 21') },
])

export const POOL: Trial[] = [...placeValue, ...operations, ...numberLine, ...angles, ...time, ...estimation, ...factors, ...numberTypes]

export const ASKED = 8
/** Lamps that must be lit to open the gate. */
export const NEEDED = 6
export const finalStars = (lit: number) => (lit < NEEDED ? 0 : lit === ASKED ? 3 : lit === ASKED - 1 ? 2 : 1)

/** A new mix each time, with every lesson in it and no question twice. */
export function draw(lessons: string[], random: () => number = Math.random): Trial[] {
  const share = lessons.map((_, i) => Math.floor(ASKED / lessons.length) + (i < ASKED % lessons.length ? 1 : 0))
  return shuffle(shuffle(lessons, random).flatMap((lesson, i) => shuffle(POOL.filter((t) => t.lesson === lesson), random).slice(0, share[i])), random)
}
