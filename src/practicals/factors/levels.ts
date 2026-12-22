import type { Bulbs } from '../BulbScene'
import type { Card } from '../CardScene'
import type { Heap } from '../heap'
import { spaced } from '../place-value/zones'
import type { QuizLevel } from '../QuizLesson'
import type { QuizState } from '../Quiz'
import type { Question, Step } from '../question'
import type { Thing } from '../../three/things'
import { digitsOf, divides, factorsOf, indexOf, pairsOf, working } from './numbers'

export type Show = Heap | Bulbs | Card
  | { kind: 'tanks'; litres: number; times: number | null }
  | { kind: 'savings'; days: number }
  | { kind: 'venn'; number: number; gone: 'left' | 'both' | 'right' | 'out' | null; before: { number: number; gone: 'left' | 'both' | 'right' | 'out' }[] }
type Level = QuizLevel<Show>
type Round = Level['rounds'][number]

const pad = (ask: string, before: string, answer: number, hint: string, praise: string, after?: string): Step => ({ ask, before, answer, hint, praise, after })
const choose = (ask: string, options: string[], right: string | string[], hint: string, praise: string): Step => ({ ask, options, right: [right].flat(), hint, praise })
const pick = (ask: string, items: (number | string)[], fits: (n: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: items.map(String), right: items.filter((i) => fits(Number(i))).map(String), hint, praise })
const one = (step: Step): Question => ({ text: step.ask!, steps: [step] })
const YES = 'ඉතිරි නැතුව බෙදෙනවා'
const NO = 'ඉතිරි වෙනවා'

/** Bulbs with the numbers to choose from. Those chosen light up. */
const choices = (items: (number | string)[]) => (s: QuizState): Show => ({
  kind: 'bulbs', columns: items.length > 12 ? 6 : Math.ceil(items.length / (items.length > 4 ? 2 : 1)), count: items.length, lit: items.map((i) => s.chosen.includes(String(i))), colours: ['#ffd21f'], labels: items.map(String),
})
const picking = (step: Step): Round => ({ question: one(step), show: choices(step.pick!) })

/* ---- Trays, pp. 151-157: played in Trays.tsx ---- */
export const TRAYS: { id: string; page: string; thing: Thing; numbers: number[]; story: string }[] = [
  { id: '1', page: '151-153', thing: 'pot', numbers: [12], story: 'තවාන් තැටියක බඳුන්' },
  { id: '2', page: '154-155', thing: 'counter', numbers: [5, 8, 7, 15], story: 'බෝතල් මූඩි' },
  { id: '3', page: '156', thing: 'counter', numbers: [20, 36], story: 'බෝතල් මූඩි' },
  { id: '4', page: '156', thing: 'counter', numbers: [3, 9, 11, 18], story: 'බෝතල් මූඩි' },
  { id: '5', page: '157', thing: 'counter', numbers: [75, 96, 27, 43], story: 'බෝතල් මූඩි' },
]

/* ---- Sharing, pp. 157-163 ---- */
const share = (people: number): Round => {
  const each = Math.floor(15 / people)
  const rest = 15 - each * people
  return {
    question: {
      text: `වෙරළු ගෙඩි 15ක් ${people === 1 ? 'එක්කෙනෙක්ට' : `යාළුවෝ ${people} දෙනෙක් අතරේ`}`, steps: [
        pad(`වෙරළු ගෙඩි 15යි. ${people === 1 ? 'මම විතරක් නම්' : `අපි ${people} දෙනෙක් නම්`}, එක්කෙනෙක්ට කීයක් ලැබෙනවද?`, `15 ÷ ${people} =`, each, 'ගෙඩිය ගානේ වටේට බෙදාගෙන යන්න', `හරි! එක්කෙනෙක්ට ${each}යි`),
        pad('"ඉතිරි" බඳුනට කීයක් වැටුණද?', 'ඉතිරි', rest, `${each} × ${people} = ${each * people}. 15ට තව කීයක් ඕනද?`, rest ? `හරි! ${rest}ක් ඉතිරියි. ඒ නිසා ${people}, 15හි සාධකයක් නෙවෙයි` : `හරි! ඉතිරි නැහැ. ඒ නිසා ${people}, 15හි සාධකයක්`),
      ],
    },
    show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: s.step ? people : undefined }),
  }
}
const factorPick = (n: number, items: number[], all: boolean): Round => ({
  question: one(pick(`${n}හි සාධක ${all ? 'සියල්ල' : 'හතර'} තෝරමු`, items, (d) => divides(d, n), `${n} ඉතිරි නැතුව බෙදෙනවද බලන්න`, `නියමයි! ${items.filter((d) => divides(d, n)).join(', ')}`)),
  // The heap is laid out by the number chosen last, so that a wrong one leaves red ones over.
  show: (s) => ({ kind: 'heap', thing: 'counter', n, rows: s.solved ? pairsOf(n).at(-1)![0] : Number(s.chosen.at(-1) ?? 0) || undefined, sign: String(n) }),
})
const divided = (d: number): Round => ({
  question: one(pad(`30, ${d}න් බෙදමු`, `30 ÷ ${d} =`, 30 / d, `${d} කීයක් එකතු වුණාම 30ද?`, `හරි! ඉතිරි 0යි. ${d}, 30හි සාධකයක්`)),
  show: (s) => ({ kind: 'heap', thing: 'olive', n: 30, plates: s.step ? d : undefined }),
})
const PILLS = [
  { name: 'සුදු', colour: '#ffffff', times: 2 }, { name: 'රතු', colour: '#ff3d4d', times: 4 }, { name: 'කහ', colour: '#ffd21f', times: 3 }, { name: 'නිල්', colour: '#3f9bff', times: 1 },
]
/** p. 162: every hour from 8 in the morning to 8 the next morning, a row for each kind. */
const doses = (known: number): Show => ({
  kind: 'bulbs', columns: 25, count: 100, colours: PILLS.map((p) => p.colour), labels: Array.from({ length: 25 }, (_, h) => (h % 4 ? undefined : String((h + 8) % 24).padStart(2, '0'))),
  lit: Array.from({ length: 100 }, (_, i) => Math.floor(i / 25) < known && (i % 25) % (24 / PILLS[Math.floor(i / 25)].times) === 0),
})
const TANKS = [1000, 500, 250, 125]
export const SHARES: Level[] = [
  {
    id: '1', page: '157-159', label: 'වෙරළු 15 බෙදමු', start: 'හැමෝට ම එක ගානට බෙදමු', title: '15හි සාධක හොයාගත්තා!', rounds: [
      ...[1, 2, 3, 4, 5, 6, 10, 15].map(share),
      { ...factorPick(15, [1, 2, 3, 4, 5, 6, 10, 15], true), show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: Number(s.chosen.at(-1) ?? 0) || undefined }) },
      { question: one(choose('0, 15හි සාධකයක් ද?', ['ඔව්', 'නැහැ'], 'නැහැ', '0 දෙනෙක්ට බෙදන්න පුළුවන්ද?', 'හරි! 0 කිසි ම පූර්ණ සංඛ්‍යාවක සාධකයක් නෙවෙයි')), show: { kind: 'heap', thing: 'olive', n: 15 } },
      { question: one(choose('1, හැම පූර්ණ සංඛ්‍යාවක ම සාධකයක් ද?', ['ඔව්', 'නැහැ'], 'ඔව්', 'මම විතරක් නම් වෙරළු ඉතිරි වුණාද?', 'හරි! ඕන ම සංඛ්‍යාවක් 1නුත්, ඒ සංඛ්‍යාවෙනුත් බෙදෙනවා')), show: { kind: 'heap', thing: 'olive', n: 15, plates: 1 } },
    ],
  },
  { id: '2', page: '160', label: '30හි සාධක', start: '30, එක එක සංඛ්‍යාවෙන් බෙදලා බලමු', title: '30හි සාධක 8 ම හොයාගත්තා!', rounds: factorsOf(30).map(divided) },
  {
    id: '3', page: '160, 163', label: 'බෙදීමෙන් සාධක', start: 'සංඛ්‍යාවක් ඔබද්දී, ඒ ගානේ පේළි හැදෙනවා', title: 'සාධක හොයන්නෙක්!', rounds: [
      factorPick(18, [2, 3, 4, 5, 6, 9], false), factorPick(54, [2, 4, 6, 9, 12, 27], false), factorPick(96, [4, 5, 8, 9, 16, 32], false),
      { question: one(choose('15, 95හි සාධකයක් වෙනවද?', ['වෙනවා', 'වෙන්නේ නැහැ'], 'වෙන්නේ නැහැ', '15 × 6 = 90. 95ට තව කීයද?', 'හරි! 95, 15න් බෙදද්දී 5ක් ඉතිරි වෙනවා')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 95, rows: s.solved ? 15 : undefined, sign: '95' }) },
      factorPick(9, [1, 2, 3, 6, 9], true), factorPick(21, [1, 3, 6, 7, 14, 21], true), factorPick(45, [1, 3, 5, 7, 9, 15, 20, 45], true), factorPick(83, [1, 3, 7, 13, 83], true),
    ],
  },
  {
    id: '4', page: '161-162', label: 'දොස්තරගේ බෙහෙත් වේලාවන්', start: 'දවසකට පැය 24යි', title: 'වේලාවට බෙහෙත් බිව්වා!', rounds: [
      ...PILLS.map(({ name, times }, i): Round => ({
        question: one(pad(`${name} පාට පෙති දවසකට ${times} වරක්. පැය කීයකට වරක් ද?`, `${times} × ? = 24. පැය`, 24 / times, `පැය 24, ${times}න් බෙදන්න`, `හරි! ${times} × ${24 / times} = 24. පැය ${24 / times}කට වරක්`)),
        show: (s) => doses(i + (s.solved ? 1 : 0)),
      })),
      { question: one(choose('අද උදේ 8ට පෙති 4 ම එක පාර බිව්වා. ආයේ 4 ම එක පාර බොන්නේ කවද්ද?', ['අද හවස 2ට', 'අද රෑ 8ට', 'හෙට උදේ 8ට'], 'හෙට උදේ 8ට', 'බල්බ 4 ම එක තීරුවේ පත්තු වෙන තැන බලන්න', 'හරි! පැය 24කට පස්සේ, හෙට උදේ 8ට')), show: () => doses(4) },
    ],
  },
  {
    id: '5', page: '162-163', label: 'වතුර ටැංකි', start: 'එක නිවසකට දවසකට වතුර ලීටර 1000ක් ඕන', title: 'හොඳ ම ටැංකිය තේරුවා!', rounds: [
      ...TANKS.map((litres): Round => ({
        question: one(pad(`ලීටර ${litres} ටැංකියක් නම්, දවසකට කී වතාවක් පුරවන්න ඕනද?`, `1000 ÷ ${litres} =`, 1000 / litres, `${litres} කීයක් එකතු වුණාම 1000ද?`, `හරි! ${1000 / litres} වතාවක්`)),
        show: (s) => ({ kind: 'tanks', litres, times: s.solved ? 1000 / litres : null }),
      })),
      { question: one(choose('වතුර පුරවන්නේ විදුලි මෝටරයකින්. ගන්න හොඳ ම ටැංකිය මොකක්ද?', ['ලීටර 1000', 'ලීටර 500', 'ලීටර 250', 'ලීටර 125'], 'ලීටර 1000', 'මෝටරය අඩු ම වාර ගණනක් දාන එක හොයන්න', 'හරි! දවසකට එක වතාවයි. විදුලියත් ඉතිරියි, මෝටරයත් පරිස්සම්')), show: { kind: 'tanks', litres: 1000, times: 1 } },
    ],
  },
]

/* ---- Multiples, pp. 163-168 ---- */
const saved = (box: 'රෝස' | 'නිල්', days: number): Round => {
  const coin = box === 'රෝස' ? 2 : 5
  return { question: one(pad(`${box} පාට කැටේට දවසකට රු. ${coin}යි. ${days} වෙනි දවස ඉවර වෙද්දී කීයද?`, `${coin} × ${days} =`, coin * days, `රු. ${coin} කාසි ${days}ක්`, `හරි! ${coin} × ${days} = ${coin * days}. ඒක ${coin}හි ගුණාකාරයක්`)), show: { kind: 'savings', days } }
}
const reach = (box: 'රෝස' | 'නිල්'): Round => {
  const coin = box === 'රෝස' ? 2 : 5
  return { question: one(pad(`${box} පාට කැටේට රු. 100ක් එකතු වෙන්න දවස් කීයක් යනවද?`, `${coin} × ? = 100. දවස්`, 100 / coin, `100, ${coin}න් බෙදන්න`, `හරි! ${coin} × ${100 / coin} = 100`)), show: (s) => ({ kind: 'savings', days: s.solved ? 100 / coin : 0 }) }
}
/** pp. 166-167: the ten times table with the multiples of these numbers lit. */
const table = (of: number[]): Show => ({
  kind: 'bulbs', columns: 10, count: 100, colours: ['#ffd21f'], labels: Array.from({ length: 10 }, (_, i) => String(i + 1)),
  lit: Array.from({ length: 100 }, (_, i) => of.length > 0 && of.every((d) => divides(d, ((i % 10) + 1) * (Math.floor(i / 10) + 1)))),
})
const common = (of: number[], items: number[], answer: number, options: number[]): Round => ({
  question: {
    text: `${of.join(', ')} යන සංඛ්‍යා ${of.length === 2 ? 'දෙකෙහි' : 'තුනෙහි'} ම ගුණාකාර`, steps: [
      pick(`${of.join(', ')} කියන ${of.length === 2 ? 'දෙකේ' : 'තුනේ'} ම ගුණාකාර තෝරමු`, items, (n) => of.every((d) => divides(d, n)), `${of.join('නුත් ')}නුත් ඉතිරි නැතුව බෙදෙන්න ඕන`, 'හරි! වගුවේ පත්තු වෙන බල්බ බලන්න'),
      choose('ඒ සංඛ්‍යා ඔක්කොම කුමන සංඛ්‍යාවක ගුණාකාර ද?', options.map(String), String(answer), 'හොයාගත්ත අඩු ම සංඛ්‍යාව බලන්න', `නියමයි! ${answer}හි ගුණාකාර`),
    ],
  },
  show: (s) => table(s.step ? of : []),
})
const GIFTS: [string, number, Thing][] = [['අභ්‍යාස පොත්', 375, 'book'], ['පාට පෙට්ටි', 50, 'paver'], ['පැන්සල්', 100, 'pen'], ['පෑන්', 150, 'pen'], ['කවකටු පෙට්ටි', 25, 'paver']]
export const LIGHTS = [{ name: 'රතු', colour: '#ff3d4d', every: 2 }, { name: 'නිල්', colour: '#3f9bff', every: 3 }, { name: 'කහ', colour: '#ffd21f', every: 4 }, { name: 'කොළ', colour: '#3ddc6f', every: 6 }]
const SECONDS = Array.from({ length: 15 }, (_, i) => i + 1)
const lamps = (known: number, chosen: string[] = []): Show => ({
  kind: 'bulbs', columns: 15, count: 60, colours: LIGHTS.map((l) => l.colour), labels: SECONDS.map(String),
  lit: Array.from({ length: 60 }, (_, i) => {
    const [row, second] = [Math.floor(i / 15), (i % 15) + 1]
    return row < known ? divides(LIGHTS[row].every, second) : row === known && chosen.includes(String(second))
  }),
})
export const MULTIPLES: Level[] = [
  {
    id: '1', page: '163-165', label: 'නිමාලිගේ කැට දෙක', start: 'රෝස කැටේට දවසකට රු. 2යි, නිල් කැටේට රු. 5යි', title: 'කැට දෙක ම පිරෙනවා!', rounds: [
      saved('රෝස', 4), saved('නිල්', 4), saved('රෝස', 10), saved('නිල්', 10), saved('රෝස', 20), saved('නිල්', 20), reach('නිල්'), reach('රෝස'),
    ],
  },
  {
    id: '2', page: '165', label: 'ගුණාකාර', start: 'ගුණාකාරයක් ඒ සංඛ්‍යාවෙන් ඉතිරි නැතුව බෙදෙනවා', title: 'ගුණාකාර හොයාගත්තා!', rounds: [
      { question: one(pick('5 × 12 = 60. එහෙනම් 60 කුමන සංඛ්‍යාවල ගුණාකාරයක් ද?', [5, 7, 12, 50], (d) => divides(d, 60), '60 හැදුණේ මොන සංඛ්‍යා දෙක ගුණ කරලා ද?', 'හරි! 60, 5හිත් 12හිත් ගුණාකාරයක්')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '60' }) },
      picking(pick('3හි ගුණාකාර 5ක් තෝරමු', [3, 5, 6, 8, 9, 12, 14, 15], (n) => divides(3, n), '3න් 3ට ගණන් කරන්න: 3, 6, 9…', 'හරි! 3, 6, 9, 12, 15')),
      { question: one(pad('100ට අඩු 3හි විශාල ම ගුණාකාරය කීයද?', '3 × ? →', 99, '3 × 30 = 90. ඒකෙන් ඉස්සරහට 3 ගානේ යන්න', 'හරි! 3 × 33 = 99')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 99, rows: s.solved ? 3 : undefined }) },
      { question: one(choose('80, 3හි ගුණාකාරයක් ද?', ['ඔව්', 'නැහැ'], 'නැහැ', '3 × 26 = 78. 80ට තව කීයද?', 'හරි! 80, 3න් බෙදද්දී 2ක් ඉතිරි වෙනවා')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 80, rows: s.solved ? 3 : undefined, sign: '80' }) },
      { question: one(pick('48 ලැබෙන්නේ කුමන සංඛ්‍යාවල ගුණාකාර විදියට ද?', [2, 3, 4, 5, 6, 8, 9, 12, 16, 18, 24], (d) => divides(d, 48), '48, ඒ සංඛ්‍යාවෙන් ඉතිරි නැතුව බෙදෙන්න ඕන', 'නියමයි! 2, 3, 4, 6, 8, 12, 16, 24')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 48, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '48' }) },
    ],
  },
  {
    id: '3', page: '166', label: 'පාසල් උපකරණ බෙදමු', start: 'ගංවතුරෙන් අවතැන් වුණු ළමයි 25ට සමව බෙදමු', title: 'හැමෝට ම සමානව ලැබුණා!', rounds: [
      ...GIFTS.map(([name, n, what]): Round => ({
        question: one(pad(`${name} ${n}ක්, ළමයි 25 දෙනෙක්ට. එක්කෙනෙක්ට කීයද?`, `${n} ÷ 25 =`, n / 25, '25 × 2 = 50, 25 × 4 = 100', `හරි! 25 × ${n / 25} = ${n}`)), show: (s) => ({ kind: 'heap', thing: what, n, plates: s.solved ? 25 : undefined, sign: String(n) }),
      })),
      picking(pick('25හි ගුණාකාර 5 තෝරමු', [25, 40, 50, 100, 110, 150, 375], (n) => divides(25, n), 'දැන් බෙදපු උපකරණ ගණන් මතකද?', 'හරි! 25, 50, 100, 150, 375')),
    ],
  },
  {
    id: '4', page: '166-167', label: 'ගුණන වගුවේ රටා', start: 'දෙකේ ම ගුණාකාර මොනවද?', title: 'වගුවේ රහස් හොයාගත්තා!', rounds: [
      common([2, 3], [4, 6, 9, 12, 15, 18, 20, 24], 6, [5, 6, 9]), common([2, 4], [4, 6, 8, 10, 12, 16, 18, 20], 4, [2, 4, 8]), common([2, 3, 4], [6, 12, 18, 20, 24, 30, 36, 48], 12, [6, 9, 12]),
    ],
  },
  {
    id: '5', page: '167-168', label: 'සැරසිලි බල්බ', start: 'තත්පර 15ක් ඇතුළේ එක එක පාට පත්තු වෙන්නේ කවද්ද?', title: 'බල්බ වැල පත්තු වුණා!', rounds: [
      ...LIGHTS.map(({ name, every }, i): Round => ({
        question: {
          text: `${name} බල්බය තත්පර ${every}කට වරක්`, steps: [
            pick(`${name} බල්බය තත්පර ${every}කට වරක් පත්තු වෙනවා. ඒ තත්පර තෝරමු`, SECONDS, (n) => divides(every, n), `${every}න් ${every}ට ගණන් කරන්න`, `හරි! ${SECONDS.filter((n) => divides(every, n)).join(', ')}`),
          ],
        },
        show: (s) => lamps(i + (s.solved ? 1 : 0), s.chosen),
      })),
      { question: one(pad('බල්බ 4 ම එක පාර පත්තු වෙන්නේ කී වෙනි තත්පරේද?', 'තත්පර', 12, 'පාට 4 ම තියෙන තීරුව හොයන්න', 'නියමයි! 12, මේ හතරේ ම ගුණාකාරයක්')), show: () => lamps(4) },
    ],
  },
]

/* ---- Dividing by 2, 5 and 10, pp. 169-175 ---- */
const PILES: [string, Thing, number][] = [['වම්බටු', 'brinjal', 19], ['ටොෆි', 'toffee', 15], ['පොත්', 'book', 6], ['පෑන්', 'pen', 10], ['අඹ', 'mango', 18], ['අයිස්ක්‍රීම්', 'icecream', 13], ['මාළු', 'fish', 17], ['මල්', 'flower', 12], ['කැරට්', 'carrot', 14], ['කුරුම්බා', 'coconut', 11]]
/** Through the left gate if `d` divides it. */
const gate = (n: number, d: number, [left, right]: [string, string], text: string, hint: string, signs: [string, string] = [`÷ ${d}`, '…'], tail = 1): Round => {
  const fits = divides(d, n)
  return {
    question: one(choose(text, [left, right], fits ? left : right, hint, `හරි! ${tail === 1 ? `අන්තිම ඉලක්කම ${n % 10}යි` : `අග ඉලක්කම් දෙක ${String(n % 100).padStart(2, '0')}යි`}`)),
    show: (s) => ({ kind: 'card', number: String(n), tail, gates: { left: signs[0], right: signs[1], gone: s.solved ? (fits ? 'left' : 'right') : undefined } }),
  }
}
const EVEN = 'එකස්ථානයේ ඉලක්කම බලන්න. 0, 2, 4, 6, 8 නම් 2න් බෙදෙනවා'
const FIVE = 'එකස්ථානයේ ඉලක්කම 0 හෝ 5 නම් විතරයි 5න් බෙදෙන්නේ'
const NONE = 'එකකින්වත් නැහැ'
const by = (n: number, ds: number[], hint: string, tail: number, notes = false): Step & { show: Round['show'] } => {
  const right = ds.filter((d) => divides(d, n)).map((d) => `${d}න්`)
  return { ask: `${spaced(n)} ඉතිරි නැතුව බෙදෙන්නේ මොන සංඛ්‍යා වලින් ද?`, pick: [...ds.map((d) => `${d}න්`), NONE], right: right.length ? right : [NONE], hint, praise: right.length ? `හරි! ${right.join(', ')} බෙදෙනවා` : 'හරි! එකකින්වත් බෙදෙන්නේ නැහැ', show: { kind: 'card', number: String(n), tail, notes: notes ? working(n) : [] } }
}
const byRound = (n: number, ds: number[], hint: string): Round => { const { show, ...step } = by(n, ds, hint, 1); return { question: one(step), show } }
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const TWOS: Level[] = [
  {
    id: '1', page: '169-171', label: 'දෙකේ ගොඩවල්', start: 'දෙක දෙක ළං කරලා බලමු', title: '2න් බෙදෙන රහස හොයාගත්තා!', rounds: [
      ...PILES.map(([name, what, n]): Round => ({
        question: one(choose(`${name} ${n}ක්. 2න් බෙදුවාම?`, [YES, NO], divides(2, n) ? YES : NO, `${n} කියන්නේ 2 කීයක්ද? තනියෙන් එකක් ඉතිරි වෙනවද?`, divides(2, n) ? `හරි! ජෝඩු ${n / 2}යි, ඉතිරි නැහැ` : `හරි! ජෝඩු ${(n - 1) / 2}යි, 1ක් තනියි`)),
        show: (s) => ({ kind: 'heap', thing: what, n, rows: s.solved ? 2 : undefined, sign: String(n) }),
      })),
      picking(pick('2න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තියෙන්න පුළුවන් ඉලක්කම්?', DIGITS, (d) => divides(2, d), '6, 10, 18, 12, 14 බෙදුණා. ඒවායේ අන්තිම ඉලක්කම් බලන්න', 'නියමයි! 0, 2, 4, 6, 8')),
    ],
  },
  {
    id: '2', page: '173-174', label: 'ක්‍රීඩකයෝ පෙළගස්වමු', start: '2න් බෙදෙන අංක ක්‍රීඩාගාරයට, අනික් අය ක්‍රීඩා පිටියට', title: 'ක්‍රීඩකයෝ ලෑස්තියි!', rounds: [1253, 1000, 1179, 7514, 125, 348, 912, 777, 1176].map((n) => gate(n, 2, ['ක්‍රීඩාගාරයට', 'ක්‍රීඩා පිටියට'], `අංක ${spaced(n)} ක්‍රීඩකයා කොහෙටද?`, EVEN)),
  },
  {
    id: '3', page: '174-175', label: 'සාමාජික අංක', start: '2න් බෙදෙන අංක ගැහැණු ළමයින්ට, අනික් ඒවා පිරිමි ළමයින්ට', title: 'හැමෝ ම තමන්ගේ කණ්ඩායමේ!', rounds: [
      ...[25248, 32585, 12973, 14951, 72506, 32624, 10272, 12926, 30500, 17163, 20007, 13254].map((n) => gate(n, 2, ['ගැහැණු කණ්ඩායම', 'පිරිමි කණ්ඩායම'], `සාමාජික අංකය ${spaced(n)}. කොයි කණ්ඩායමේද?`, EVEN)),
      {
        question: {
          text: 'නාමල්ගේ ජයග්‍රහණය', steps: [
            pad('නාමල්ට ලොතරැයියෙන් රු. 16 536 000යි. රු. 8 900 000ක් වෙන් කළා. ඉතිරි කීයද?', 'රු.', 7636000, '16 536 000 − 8 900 000', 'හරි! රු. 7 636 000'),
            choose('ඒ මුදල දරුවෝ දෙන්නාට සමව බෙදන්න පුළුවන්ද?', ['පුළුවන්', 'බැහැ'], 'පුළුවන්', EVEN, 'හරි! එකස්ථානයේ 0 නිසා 2න් බෙදෙනවා'),
          ],
        },
        show: (s) => ({ kind: 'card', number: s.step ? '7636000' : '16536000', tail: s.step ? 1 : undefined }),
      },
    ],
  },
  {
    id: '4', page: '172-175', label: '5න් බෙදමු', start: 'අන්තිම ඉලක්කම දිහා බලන් ඉන්න', title: '5හි රහස හොයාගත්තා!', rounds: [
      { question: one(pad('පොත් 145යි. තෑගි පාර්සලයකට පොත් 5 ගානේ. පාර්සල් කීයද?', '145 ÷ 5 =', 29, '100 ÷ 5 = 20යි, 45 ÷ 5 = 9යි', 'හරි! ගනේෂුයි ඉසුරුයි පාර්සල් 29ක් හදනවා')), show: (s) => ({ kind: 'heap', thing: 'book', n: 145, plates: s.solved ? 29 : undefined, sign: '145' }) },
      ...[20, 35, 85, 90, 42, 54, 87].map((n) => gate(n, 5, [YES, NO], `${n}, 5න් බෙදුවාම?`, '5න් 5ට ගණන් කරන්න: 5, 10, 15, 20…')),
      picking(pick('5න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', DIGITS, (d) => divides(5, d), '20, 35, 85, 90 බෙදුණා', 'නියමයි! 0 හෝ 5')),
      ...[95, 107, 540, 1224, 3030].map((n) => gate(n, 5, [YES, NO], `${spaced(n)}, 5න් බෙදුවාම?`, FIVE)),
    ],
  },
  {
    id: '5', page: '173, 175', label: '2න්, 5න්, 10න්', start: 'අන්තිම ඉලක්කමෙන් ම තුන ම කියන්න පුළුවන්', title: '2, 5, 10 තුන ම දන්නවා!', rounds: [
      { question: one(pad('10, 20, 30 … 100. 10හි ගුණාකාර ඔක්කොගේ ම එකස්ථානයේ ඉලක්කම කීයද?', 'ඉලක්කම', 0, 'අන්තිම ඉලක්කම බලන්න', 'හරි! 0 නම් 10න් බෙදෙනවා')), show: { kind: 'card', number: '100', tail: 1 } },
      ...[425, 3010, 15267, 28244, 2343123].map((n) => byRound(n, [2, 5, 10], '0 නම් තුනෙන් ම, 5 නම් 5න්, 2, 4, 6, 8 නම් 2න්')),
      {
        question: {
          text: 'ගයාන්ගේ කැටේ රු. 525යි', steps: [
            choose('ගයාන්ගේ කැටේ රු. 525යි, ඔක්කොම එක ම වර්ගයේ කාසි. මොන කාසි ද?', ['රු. 2', 'රු. 5', 'රු. 10'], 'රු. 5', '525 අන්තිම ඉලක්කම 5යි', 'හරි! 5න් විතරයි බෙදෙන්නේ'),
            pad('රු. 5 කාසි කීයක් තියෙනවද?', '525 ÷ 5 =', 105, '500 ÷ 5 = 100යි, 25 ÷ 5 = 5යි', 'නියමයි! කාසි 105යි'),
          ],
        },
        show: { kind: 'card', number: '525', tail: 1 },
      },
      picking(pick('10න් බෙදෙන සියලු සංඛ්‍යා තව මොන සංඛ්‍යා වලින් බෙදෙනවද?', [2, 3, 4, 5, 7], (d) => divides(d, 10), '10, 20, 30 හැම එකක් ම බෙදෙන්න ඕන', 'හරි! 2න් සහ 5න්')),
    ],
  },
]

/* ---- Dividing by 3 and 9, pp. 176-179 ---- */
const index = (n: number): Step => pad(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීයද? ඉලක්කම් ඔක්කොම එකතු කරන්න`, `${digitsOf(n).join(' + ')} →`, indexOf(n), 'එක ඉලක්කමක් ලැබෙනකල් එකතු කරගෙන යන්න', `හරි! දර්ශකය ${indexOf(n)}`)
const byIndex = (n: number, d: 3 | 9): Round => ({
  question: {
    text: `${spaced(n)}, ${d}න් බෙදෙනවද?`, steps: [index(n), choose(`දර්ශකය ${indexOf(n)}යි. ${spaced(n)}, ${d}න් බෙදෙනවද?`, [YES, NO], divides(d, n) ? YES : NO, d === 3 ? 'දර්ශකය 3, 6, 9 නම් 3න් බෙදෙනවා' : 'දර්ශකය 9 නම් විතරයි 9න් බෙදෙන්නේ', divides(d, n) ? `හරි! ${spaced(n)} ÷ ${d} = ${spaced(n / d)}` : 'හරි! ඉතිරි වෙනවා')],
  },
  show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }),
})
const claim = (text: string, true_: boolean, hint: string, praise: string, number: string): Round => ({ question: one(choose(text, ['හරි', 'වැරදියි'], true_ ? 'හරි' : 'වැරදියි', hint, praise)), show: (s) => ({ kind: 'card', number, notes: s.solved ? working(Number(number)) : [] }) })
const TRIPLES = [256, 132, 4805, 1916, 25245, 1260, 2034]
export const THREES: Level[] = [
  {
    id: '1', page: '176-177', label: 'වාසනා අංකය', start: 'ඉලක්කම් ඔක්කොම එකතු කරමු', title: '3හි රහස හොයාගත්තා!', rounds: [
      {
        question: {
          text: 'උපන් දිනය 2012-05-14', steps: [
            pad('උපන් දිනය 2012-05-14. ඉලක්කම් ඔක්කොම එකතු කරමු', '2+0+1+2+0+5+1+4 =', 15, 'එකින් එක එකතු කරගෙන යන්න', 'හරි! 15. තාම ඉලක්කම් දෙකයි'),
            pad('එක ඉලක්කමක් වෙනකල් ආයේ එකතු කරමු', '1 + 5 =', 6, '1ට 5ක්', 'නියමයි! වාසනා අංකය 6. ඒකට ඉලක්කම් දර්ශකය කියනවා'),
          ],
        },
        show: (s) => ({ kind: 'card', number: '20120514', notes: ['2+0+1+2+0+5+1+4 = 15', '1+5 = 6'].slice(0, s.step) }),
      },
      ...[21, 25, 132, 405, 753, 2033].map((n) => byIndex(n, 3)),
      picking(pick('3න් බෙදෙන සංඛ්‍යාවල දර්ශකය වෙන්න පුළුවන්?', [1, 2, 3, 4, 5, 6, 7, 8, 9], (d) => divides(3, d), '21, 132, 405, 753 දර්ශක බලන්න', 'නියමයි! 3, 6 හෝ 9')),
    ],
  },
  { id: '2', page: '177', label: '9න් බෙදමු', start: 'දර්ශකය 9 වෙනවද බලමු', title: '9හි රහස හොයාගත්තා!', rounds: [27, 34, 149, 243, 7218].map((n) => byIndex(n, 9)) },
  {
    id: '3', page: '178', label: '3න් ද, 9න් ද?', start: 'මුලින් දර්ශකය, ඊට පස්සේ තීරණය', title: '3යි 9යි වෙන් කරන්න පුළුවන්!', rounds: [2526, 17500, 19188, 72242, 151608].map((n): Round => {
      const { show: _, ...step } = by(n, [3, 9], '3, 6, 9 නම් 3න්. 9 නම් 9නුත් බෙදෙනවා', 0)
      return { question: { text: step.ask!, steps: [index(n), step] }, show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }) }
    }),
  },
  {
    id: '4', page: '178-179', label: 'රඹුටන් සහ ගුණාකාර', start: 'බෙදලා බලන්නේ නැතුව ම කියමු', title: 'දර්ශකයේ මාස්ටර්!', rounds: [
      { question: one(choose('නිපුන් ළඟ රඹුටන් 156යි. තුන් දෙනෙක්ට සමව බෙදන්න පුළුවන්ද?', ['පුළුවන්', 'බැහැ'], 'පුළුවන්', '1 + 5 + 6 = 12, 1 + 2 = 3', 'හරි! දර්ශකය 3යි')), show: (s) => (s.solved ? { kind: 'heap', thing: 'rambutan', n: 156, plates: 3, sign: '156' } : { kind: 'card', number: '156' }) },
      { question: one(choose('පාසල් 9කට රු. 752 400ක්. සමව බෙදන්න පුළුවන්ද?', ['පුළුවන්', 'බැහැ'], 'පුළුවන්', '7 + 5 + 2 + 4 + 0 + 0 = 18', 'හරි! දර්ශකය 9යි. එක පාසලකට රු. 83 600')), show: (s) => ({ kind: 'card', number: '752400', notes: s.solved ? working(752400) : [] }) },
      picking(pick('3හි ගුණාකාර තෝරමු', TRIPLES, (n) => divides(3, n), 'දර්ශකය 3, 6 හෝ 9 වෙන්න ඕන', 'හරි! 132, 25245, 1260, 2034')),
      picking(pick('9හි ගුණාකාර තෝරමු', TRIPLES, (n) => divides(9, n), 'දර්ශකය 9 වෙන්න ඕන', 'හරි! 25245, 1260, 2034')),
      claim('එකස්ථානයේ ඉලක්කම 3, 6 හෝ 9 නම් ඒ සංඛ්‍යාව 3න් බෙදෙනවා', false, '13 බෙදිලා බලන්න', 'හරි! 13, 16, 19 බෙදෙන්නේ නැහැ', '13'),
      claim('ඉලක්කම් දර්ශකය 9 වුණු සංඛ්‍යාවක් 9හි ගුණාකාරයක්', true, '27, 243 මතකද?', 'හරි!', '243'),
      claim('9න් බෙදෙන සංඛ්‍යා සියල්ල ම 3න් බෙදෙනවා', true, '9 කියන්නේ 3 × 3', 'හරි! 9, 3හි ගුණාකාරයක් නිසා', '27'),
      claim('3න් බෙදෙන සංඛ්‍යා සියල්ල ම 9න් බෙදෙනවා', false, '21 ගැන හිතන්න', 'හරි! 21, 3න් බෙදුණත් 9න් බෙදෙන්නේ නැහැ', '21'),
      claim('එකස්ථානයේ ඉලක්කම 9 නම් ඒ සංඛ්‍යාව 9න් බෙදෙනවා', false, '149 මතකද?', 'හරි! 149 බෙදුණේ නැහැ', '149'),
    ],
  },
]

/* ---- Dividing by 4 and 6, pp. 180-184 ---- */
const PAIR = 'අග ඉලක්කම් දෙක 4න් බෙදෙනවද බලන්න. 00 නම් බෙදෙනවා'
const fours = (n: number): Round => ({
  question: {
    text: `${spaced(n)}, 4න් බෙදෙනවද?`, steps: [
      pad(`${spaced(n)}: අග ඉලක්කම් දෙකෙන් හැදෙන සංඛ්‍යාව කීයද?`, 'අග දෙක', n % 100, 'දකුණු පැත්තේ අන්තිම ඉලක්කම් දෙක', `හරි! ${String(n % 100).padStart(2, '0')}`),
      choose(`${String(n % 100).padStart(2, '0')} බලලා කියමු. ${spaced(n)}, 4න් බෙදෙනවද?`, [YES, NO], divides(4, n) ? YES : NO, PAIR, divides(4, n) ? `හරි! ${spaced(n)} ÷ 4 = ${spaced(n / 4)}` : 'හරි! ඉතිරි වෙනවා'),
    ],
  },
  show: (s) => ({ kind: 'card', number: String(n), tail: s.step ? 2 : undefined, gates: { left: '÷ 4', right: '…', gone: s.solved ? (divides(4, n) ? 'left' : 'right') : undefined } }),
})
const SIX = '2නුත් 3නුත් දෙකෙන් ම බෙදෙනවා නම් 6නුත් බෙදෙනවා'
const sixes = (n: number): Round => {
  const { show: _, ...step } = by(n, [2, 3], 'එකස්ථානයෙන් 2 ගැනත්, දර්ශකයෙන් 3 ගැනත් කියන්න පුළුවන්', 0)
  return {
    question: { text: `${spaced(n)}, 6න් බෙදෙනවද?`, steps: [step, choose(`එහෙනම් ${spaced(n)}, 6න් බෙදෙනවද?`, [YES, NO], divides(6, n) ? YES : NO, SIX, divides(6, n) ? `හරි! ${spaced(n)} ÷ 6 = ${spaced(n / 6)}` : 'හරි! 2න් සහ 3න් දෙකෙන් ම බෙදෙන්න ඕන')] },
    show: (s) => ({ kind: 'card', number: String(n), tail: 1, notes: s.step ? working(n).slice(-1) : [], gates: { left: '÷ 6', right: '…', gone: s.solved ? (divides(6, n) ? 'left' : 'right') : undefined } }),
  }
}
export const CIRCUIT = [45, 310, 222, 42, 131, 47, 83, 525, 215, 603, 918, 125, 410, 612, 75, 980, 444, 710, 44, 555, 36, 108, 663, 200]
export const SIXES: Level[] = [
  { id: '1', page: '180-181', label: 'අග ඉලක්කම් දෙක', start: '4න් බෙදෙනවද කියන්න අග ඉලක්කම් දෙක ඇති', title: '4හි රහස හොයාගත්තා!', rounds: [204, 2312, 39201, 24100, 18900, 432109, 1309418].map(fours) },
  {
    id: '2', page: '183-184', label: '4න් බෙදමු', start: 'අග ඉලක්කම් දෙක විතරක් බලන්න', title: '4න් බෙදන්න දක්ෂයි!', rounds: [
      ...[132, 450, 200, 383, 1524, 3444, 9996, 71032, 150002].map((n) => gate(n, 4, [YES, NO], `${spaced(n)}, 4න් බෙදුවාම?`, PAIR, undefined, 2)),
      { question: one(choose('නිවැරදි කවුද?', ['A: 2න් බෙදෙන සංඛ්‍යා සියල්ල ම 4න් බෙදෙනවා', 'B: 4න් බෙදෙන සංඛ්‍යා සියල්ල ම 2න් බෙදෙනවා'], 'B: 4න් බෙදෙන සංඛ්‍යා සියල්ල ම 2න් බෙදෙනවා', '6 ගැන හිතන්න. 2න් බෙදෙනවා, 4න්?', 'හරි! 4, 2හි ගුණාකාරයක් නිසා')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 6, rows: 2, plates: undefined, sign: s.solved ? '6 = 2 × 3' : '6' }) },
      picking(pick('246_ කියන සංඛ්‍යාව 4න් බෙදෙනවා. හිස්තැනට ගැළපෙන ඉලක්කම්?', DIGITS, (d) => divides(4, 2460 + d), '60, 61, 62… 4න් බෙදෙන්නේ මොනවද?', 'නියමයි! 2460, 2464, 2468')),
    ],
  },
  { id: '3', page: '181-182', label: '6න් බෙදමු', start: '2යි 3යි දෙක ම බලන්න ඕන', title: '6හි රහස හොයාගත්තා!', rounds: [154, 263, 201, 1032, 351, 2502, 14202, 3120, 720, 4246].map(sixes) },
  {
    id: '4', page: '184', label: 'බල්බ පරිපථය', start: 'හිතලා හදමු', title: 'පරිපථය පත්තු වුණා!', rounds: [
      {
        question: one({ ask: '3, 4, 5, 6 එක පාරක් ගානේ යොදාගෙන, 6න් බෙදෙන ඉලක්කම් 4ක සංඛ්‍යාවක් හදමු', before: 'මගේ සංඛ්‍යාව', fits: (n) => divides(6, n) && [...String(n)].sort().join('') === '3456', hint: '3 + 4 + 5 + 6 = 18 නිසා 3න් බෙදෙනවා. 2නුත් බෙදෙන්න අන්තිමට මොකක්ද තියන්න ඕන?', praise: 'නියමයි! ඒක 6න් බෙදෙනවා' }),
        show: (s) => ({ kind: 'card', number: '3456', notes: s.solved ? ['3+4+5+6 = 18', '1+8 = 9'] : [] }),
      },
      {
        question: { text: '4න් සහ 5න්', steps: [
          pick('4නුත් 5නුත් දෙකෙන් ම බෙදෙන සංඛ්‍යා තෝරමු', [10, 20, 30, 40, 50, 60, 80, 90, 100], (n) => divides(20, n), 'අන්තිමට 0 තියෙන, 4නුත් බෙදෙන ඒවා', 'හරි! 20, 40, 60, 80, 100'),
          choose('ඒ සංඛ්‍යාවල විශේෂය මොකක්ද?', ['20හි ගුණාකාර', '15හි ගුණාකාර', '9හි ගුණාකාර'], '20හි ගුණාකාර', 'අඩු ම එක බලන්න', 'නියමයි! 4 × 5 = 20'),
        ] },
        show: choices([10, 20, 30, 40, 50, 60, 80, 90, 100]),
      },
      picking(pick('6න් බෙදෙන සංඛ්‍යාවල බල්බ පත්තු වෙනවා. ඒවා තෝරමු', CIRCUIT, (n) => divides(6, n), 'ඉරට්ට ද? ඊට පස්සේ දර්ශකය බලන්න', 'නියමයි! බල්බ වලින් හැදුණු හැඩේ බලන්න')),
    ],
  },
]

/* ---- Riddles, pp. 185-186 ---- */
const VENN = [1, 10, 30, 35, 12, 2, 15, 3, 60, 5, 6]
const SIDES = { left: '5හි ගුණාකාරයක් විතරයි', right: '30හි සාධකයක් විතරයි', both: 'දෙකට ම අයිතියි', out: 'එකකටවත් අයිති නැහැ' }
export const sideOf = (n: number) => (divides(5, n) ? (divides(n, 30) ? 'both' : 'left') : divides(n, 30) ? 'right' : 'out')
export const RIDDLES: Level[] = [
  {
    id: '1', page: '185-186', label: 'මම කවුද?', start: 'සාධකයි ගුණාකාරයි දෙක ම පාවිච්චි කරමු', title: 'ප්‍රහේලිකා ඔක්කොම විසඳුවා!', rounds: [
      picking(pick('20හි ගුණාකාර තෝරමු', [100, 5, 20, 150, 160, 10, 70, 80], (n) => divides(20, n), '20, 40, 60, 80…', 'හරි! 100, 20, 160, 80')),
      { question: one(pick('32හි සාධක තෝරමු', [1, 12, 8, 2, 96, 16, 64, 32], (d) => divides(d, 32), 'සාධකයක් 32ට වඩා ලොකු වෙන්න බැහැ', 'හරි! 1, 2, 8, 16, 32. තව එකක් තියෙනවා: 4')), show: (s) => ({ kind: 'heap', thing: 'counter', n: 32, rows: Number(s.chosen.at(-1) ?? 0) <= 32 ? Number(s.chosen.at(-1) ?? 0) || undefined : undefined, sign: '32' }) },
      { question: one({ ask: 'මම 3හි ගුණාකාරයක්. 60හි සාධකයක් වෙන ඔත්තේ සංඛ්‍යාවක්. මම කවුද?', before: 'මම', fits: (n) => n === 3 || n === 15, hint: '60හි සාධක: 1, 2, 3, 4, 5, 6, 10, 12, 15…', praise: 'නියමයි! 3 හෝ 15' }), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: s.solved ? 3 : undefined, sign: '60' }) },
      { question: one(pad('පන්තිය තුන් දෙනා ගානේත්, හත් දෙනා ගානේත් කණ්ඩායම් කළාම කවුරුත් ඉතිරි වුණේ නැහැ. ළමයි 40ට අඩුයි. කීදෙනෙක්ද?', 'ළමයි', 21, '3හිත් 7හිත් ගුණාකාරයක්', 'හරි! 3 × 7 = 21')), show: (s) => ({ kind: 'heap', thing: 'child', n: 21, rows: s.solved ? 3 : undefined }) },
      {
        question: { text: 'විවාහ උත්සවයට අමුත්තෝ 91යි', steps: [
          pad('අමුත්තෝ 91යි. හැම මේසෙක ම සමාන ගණනක්. මේස 8ට වඩා වැඩියි. මේස කීයද?', 'මේස', 13, '91හි සාධක: 1, 7, 13, 91', 'හරි! මේස 13යි'),
          pad('එක මේසෙක කීදෙනෙක්ද?', '91 ÷ 13 =', 7, '13 × 7', 'නියමයි! එක මේසෙක 7 දෙනයි'),
        ] }, show: (s) => ({ kind: 'heap', thing: 'child', n: 91, plates: s.step ? 13 : undefined }),
      },
      { question: one(pad('කිරිටොපි 105ක් දරුවන්ට සමව බෙදුවාම, එක්කෙනෙක්ට 20ත් 30ත් අතර ගණනක් ලැබුණා. දරුවෝ කීදෙනෙක්ද?', 'දරුවෝ', 5, '105 ÷ 5 = 21, 105 ÷ 3 = 35', 'හරි! 5 දෙනෙක්ට 21 ගානේ')), show: (s) => ({ kind: 'heap', thing: 'toffee', n: 105, plates: s.solved ? 5 : undefined, sign: '105' }) },
      { question: one(pad('නිශාන් අඹ 100ක් යාළුවන්ට සමව බෙදුවා. 2ක් ඉතිරි වුණා. යාළුවෝ 12ට අඩුයි. කීදෙනෙක්ද?', 'යාළුවෝ', 7, '100 − 2 = 98. 98හි සාධක හොයන්න. (2 දෙනෙක් නම් 2ක් ඉතිරි වෙන්නේ නැහැ)', 'නියමයි! 7 × 14 = 98')), show: (s) => ({ kind: 'heap', thing: 'mango', n: 100, plates: s.solved ? 7 : undefined, sign: '100' }) },
    ],
  },
  {
    id: '2', page: '186', label: 'රවුම් දෙක', start: 'වම් රවුම 5හි ගුණාකාර. දකුණු රවුම 30හි සාධක', title: 'හැම සංඛ්‍යාව ම හරි තැන!', rounds: VENN.map((n, i): Round => ({
      question: one(choose(`${n} කොහෙටද?`, Object.values(SIDES), SIDES[sideOf(n)], `${n}, 5න් බෙදෙනවද? 30, ${n}න් බෙදෙනවද?`, `හරි! ${n}`)),
      show: (s) => ({ kind: 'venn', number: n, gone: s.solved ? sideOf(n) : null, before: VENN.slice(0, i).map((b) => ({ number: b, gone: sideOf(b) })) }),
    })),
  },
]
