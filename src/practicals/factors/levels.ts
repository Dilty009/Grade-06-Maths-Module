import { L, pageBefore } from '../../lang'
import { choices, type Bulbs } from '../bulbs'
import type { Card } from '../CardScene'
import type { Heap } from '../heap'
import { spaced } from '../place-value/zones'
import type { QuizLevel } from '../QuizLesson'
import { choose, one, pad, pick, type Step } from '../question'
import type { Thing } from '../../three/things'
import { digitsOf, divides, factorsOf, indexOf, pairsOf, working } from './numbers'

export type Show = Heap | Bulbs | Card
  | { kind: 'tanks'; litres: number; times: number | null }
  | { kind: 'savings'; days: number }
  | { kind: 'venn'; number: number; gone: 'left' | 'both' | 'right' | 'out' | null; before: { number: number; gone: 'left' | 'both' | 'right' | 'out' }[] }
type Level = QuizLevel<Show>
type Round = Level['rounds'][number]

const YES = L('ඉතිරි නැතුව බෙදෙනවා', 'Divided without a remainder')
const NO = L('ඉතිරි වෙනවා', 'There is a remainder')

const picking = (step: Step): Round => ({ question: one(step), show: choices(step.pick!) })

/* ---- Trays, pp. 151-157: played in Trays.tsx ---- */
export interface Tray { id: string; page: string; thing: Thing; numbers: number[]; story: string }
export const TRAYS: Tray[] = [
  { id: '1', page: pageBefore('151-153'), thing: 'pot', numbers: [12], story: L('තවාන් තැටියක බඳුන්', 'Pots in a nursery tray') },
  { id: '2', page: pageBefore('154-155'), thing: 'counter', numbers: [5, 8, 7, 15], story: L('බෝතල් මූඩි', 'Bottle caps') },
  { id: '3', page: pageBefore('156'), thing: 'counter', numbers: [20, 36], story: L('බෝතල් මූඩි', 'Bottle caps') },
  { id: '4', page: pageBefore('156'), thing: 'counter', numbers: [3, 9, 11, 18], story: L('බෝතල් මූඩි', 'Bottle caps') },
  { id: '5', page: pageBefore('157'), thing: 'counter', numbers: [75, 96, 27, 43], story: L('බෝතල් මූඩි', 'Bottle caps') },
]

/* ---- Sharing, pp. 157-163 ---- */
const share = (people: number): Round => {
  const each = Math.floor(15 / people)
  const rest = 15 - each * people
  return {
    question: {
      text: L(`වෙරළු ගෙඩි 15ක් ${people === 1 ? 'එක්කෙනෙක්ට' : `යාළුවෝ ${people} දෙනෙක් අතරේ`}`, `15 veralu fruits ${people === 1 ? 'for one member' : `among ${people} members`}`), steps: [
        pad(L(`වෙරළු ගෙඩි 15යි. ${people === 1 ? 'මම විතරක් නම්' : `අපි ${people} දෙනෙක් නම්`}, එක්කෙනෙක්ට කීයක් ලැබෙනවද?`, `There are 15 veralu fruits. ${people === 1 ? 'If I am the only member' : `If there are ${people} members in our group`}, how many does each one receive?`), `15 ÷ ${people} =`, each, L('ගෙඩිය ගානේ වටේට බෙදාගෙන යන්න', 'Go round giving one fruit at a time'), L(`හරි! එක්කෙනෙක්ට ${each}යි`, `Correct! Each one receives ${each}`)),
        pad(L('"ඉතිරි" බඳුනට කීයක් වැටුණද?', 'How many fell into the container labelled “Remaining”?'), L('ඉතිරි', 'Remaining'), rest, L(`${each} × ${people} = ${each * people}. 15ට තව කීයක් ඕනද?`, `${each} × ${people} = ${each * people}. How many more to make 15?`), rest ? L(`හරි! ${rest}ක් ඉතිරියි. ඒ නිසා ${people}, 15හි සාධකයක් නෙවෙයි`, `Correct! ${rest} remaining. So ${people} is not a factor of 15`) : L(`හරි! ඉතිරි නැහැ. ඒ නිසා ${people}, 15හි සාධකයක්`, `Correct! Nothing is remaining. So ${people} is a factor of 15`)),
      ],
    },
    show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: s.step ? people : undefined }),
  }
}
const factorPick = (n: number, items: number[], all: boolean): Round => ({
  question: one(pick(L(`${n}හි සාධක ${all ? 'සියල්ල' : 'හතර'} තෝරමු`, `Choose ${all ? 'all the' : 'four'} factors of ${n}`), items, (d) => divides(d, n), L(`${n} ඉතිරි නැතුව බෙදෙනවද බලන්න`, `See whether ${n} can be divided without a remainder`), L(`නියමයි! ${items.filter((d) => divides(d, n)).join(', ')}`, `Excellent! ${items.filter((d) => divides(d, n)).join(', ')}`))),
  // The heap is laid out by the number chosen last, so that a wrong one leaves red ones over.
  show: (s) => ({ kind: 'heap', thing: 'counter', n, rows: s.solved ? pairsOf(n).at(-1)![0] : Number(s.chosen.at(-1) ?? 0) || undefined, sign: String(n) }),
})
const divided = (d: number): Round => ({
  question: one(pad(L(`30, ${d}න් බෙදමු`, `Let us divide 30 by ${d}`), `30 ÷ ${d} =`, 30 / d, L(`${d} කීයක් එකතු වුණාම 30ද?`, `How many lots of ${d} make 30?`), L(`හරි! ඉතිරි 0යි. ${d}, 30හි සාධකයක්`, `Correct! The remainder is 0. ${d} is a factor of 30`))),
  show: (s) => ({ kind: 'heap', thing: 'olive', n: 30, plates: s.step ? d : undefined }),
})
const PILLS = [
  { name: L('සුදු', 'white'), colour: '#ffffff', times: 2 }, { name: L('රතු', 'red'), colour: '#ff3d4d', times: 4 }, { name: L('කහ', 'yellow'), colour: '#ffd21f', times: 3 }, { name: L('නිල්', 'blue'), colour: '#3f9bff', times: 1 },
]
/** p. 162: every hour from 8 in the morning to 8 the next morning, a row for each kind. */
const doses = (known: number): Show => ({
  kind: 'bulbs', columns: 25, count: 100, colours: PILLS.map((p) => p.colour), labels: Array.from({ length: 25 }, (_, h) => (h % 4 ? undefined : String((h + 8) % 24).padStart(2, '0'))),
  lit: Array.from({ length: 100 }, (_, i) => Math.floor(i / 25) < known && (i % 25) % (24 / PILLS[Math.floor(i / 25)].times) === 0),
})
const TANKS = [1000, 500, 250, 125]
export const SHARES: Level[] = [
  {
    id: '1', page: pageBefore('157-159'), label: L('වෙරළු 15 බෙදමු', 'Share 15 veralu'), start: L('හැමෝට ම එක ගානට බෙදමු', 'Let us give everyone an equal number'), title: L('15හි සාධක හොයාගත්තා!', 'You found the factors of 15!'), rounds: [
      ...[1, 2, 3, 4, 5, 6, 10, 15].map(share),
      { ...factorPick(15, [1, 2, 3, 4, 5, 6, 10, 15], true), show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: Number(s.chosen.at(-1) ?? 0) || undefined }) },
      { question: one(choose(L('0, 15හි සාධකයක් ද?', 'Is 0 a factor of 15?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('නැහැ', 'No'), L('0 දෙනෙක්ට බෙදන්න පුළුවන්ද?', 'Can you share among 0 people?'), L('හරි! 0 කිසි ම පූර්ණ සංඛ්‍යාවක සාධකයක් නෙවෙයි', 'Correct! “0” is not considered a factor of any whole number'))), show: { kind: 'heap', thing: 'olive', n: 15 } },
      { question: one(choose(L('1, හැම පූර්ණ සංඛ්‍යාවක ම සාධකයක් ද?', 'Is 1 a factor of any whole number?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('ඔව්', 'Yes'), L('මම විතරක් නම් වෙරළු ඉතිරි වුණාද?', 'When I was the only member, was any veralu remaining?'), L('හරි! ඕන ම සංඛ්‍යාවක් 1නුත්, ඒ සංඛ්‍යාවෙනුත් බෙදෙනවා', 'Correct! Any whole number is divisible by one and by the number itself'))), show: { kind: 'heap', thing: 'olive', n: 15, plates: 1 } },
    ],
  },
  { id: '2', page: pageBefore('160'), label: L('30හි සාධක', 'Factors of 30'), start: L('30, එක එක සංඛ්‍යාවෙන් බෙදලා බලමු', 'Let us divide 30 by one number after another'), title: L('30හි සාධක 8 ම හොයාගත්තා!', 'You found all 8 factors of 30!'), rounds: factorsOf(30).map(divided) },
  {
    id: '3', page: pageBefore('160, 163'), label: L('බෙදීමෙන් සාධක', 'Factors by division'), start: L('සංඛ්‍යාවක් ඔබද්දී, ඒ ගානේ පේළි හැදෙනවා', 'When you press a number, that many rows are made'), title: L('සාධක හොයන්නෙක්!', 'You are a factor finder!'), rounds: [
      factorPick(18, [2, 3, 4, 5, 6, 9], false), factorPick(54, [2, 4, 6, 9, 12, 27], false), factorPick(96, [4, 5, 8, 9, 16, 32], false),
      { question: one(choose(L('15, 95හි සාධකයක් වෙනවද?', 'Is 15 a factor of 95 or not?'), [L('වෙනවා', 'It is'), L('වෙන්නේ නැහැ', 'It is not')], L('වෙන්නේ නැහැ', 'It is not'), L('15 × 6 = 90. 95ට තව කීයද?', '15 × 6 = 90. How many more to make 95?'), L('හරි! 95, 15න් බෙදද්දී 5ක් ඉතිරි වෙනවා', 'Correct! When 95 is divided by 15, the remainder is 5'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 95, rows: s.solved ? 15 : undefined, sign: '95' }) },
      factorPick(9, [1, 2, 3, 6, 9], true), factorPick(21, [1, 3, 6, 7, 14, 21], true), factorPick(45, [1, 3, 5, 7, 9, 15, 20, 45], true), factorPick(83, [1, 3, 7, 13, 83], true),
    ],
  },
  {
    id: '4', page: pageBefore('161-162'), label: L('දොස්තරගේ බෙහෙත් වේලාවන්', 'The physician\'s pills'), start: L('දවසකට පැය 24යි', 'There are 24 hours in a day'), title: L('වේලාවට බෙහෙත් බිව්වා!', 'All the pills were taken on time!'), rounds: [
      ...PILLS.map(({ name, times }, i): Round => ({
        question: one(pad(L(`${name} පාට පෙති දවසකට ${times} වරක්. පැය කීයකට වරක් ද?`, `The ${name} pill is taken ${['', 'once', 'twice', 'thrice', '4 times'][times]} a day. Every how many hours is that?`), L(`${times} × ? = 24. පැය`, `${times} × ? = 24. Hours`), 24 / times, L(`පැය 24, ${times}න් බෙදන්න`, `Divide 24 hours by ${times}`), L(`හරි! ${times} × ${24 / times} = 24. පැය ${24 / times}කට වරක්`, `Correct! ${times} × ${24 / times} = 24. Every ${24 / times} hours`))),
        show: (s) => doses(i + (s.solved ? 1 : 0)),
      })),
      { question: one(choose(L('අද උදේ 8ට පෙති 4 ම එක පාර බිව්වා. ආයේ 4 ම එක පාර බොන්නේ කවද්ද?', 'The four pills were taken at once at 8 a.m. today. When will the four pills have to be taken together again?'), [L('අද හවස 2ට', 'At 2 p.m. today'), L('අද රෑ 8ට', 'At 8 p.m. today'), L('හෙට උදේ 8ට', 'At 8 a.m. tomorrow')], L('හෙට උදේ 8ට', 'At 8 a.m. tomorrow'), L('බල්බ 4 ම එක තීරුවේ පත්තු වෙන තැන බලන්න', 'Look for the column where all 4 bulbs are lit'), L('හරි! පැය 24කට පස්සේ, හෙට උදේ 8ට', 'Correct! After 24 hours, at 8 a.m. tomorrow'))), show: () => doses(4) },
    ],
  },
  {
    id: '5', page: pageBefore('162-163'), label: L('වතුර ටැංකි', 'Water tanks'), start: L('එක නිවසකට දවසකට වතුර ලීටර 1000ක් ඕන', 'A house needs 1000 l of water for daily usage'), title: L('හොඳ ම ටැංකිය තේරුවා!', 'You chose the most suitable tank!'), rounds: [
      ...TANKS.map((litres): Round => ({
        question: one(pad(L(`ලීටර ${litres} ටැංකියක් නම්, දවසකට කී වතාවක් පුරවන්න ඕනද?`, `With a ${litres} l tank, how many times should it be filled every day?`), `1000 ÷ ${litres} =`, 1000 / litres, L(`${litres} කීයක් එකතු වුණාම 1000ද?`, `How many lots of ${litres} make 1000?`), L(`හරි! ${1000 / litres} වතාවක්`, `Correct! ${1000 / litres === 1 ? 'Once' : `${1000 / litres} times`}`))),
        show: (s) => ({ kind: 'tanks', litres, times: s.solved ? 1000 / litres : null }),
      })),
      { question: one(choose(L('වතුර පුරවන්නේ විදුලි මෝටරයකින්. ගන්න හොඳ ම ටැංකිය මොකක්ද?', 'An electric motor fills the tank from the well. Which tank is the most suitable and profitable to buy?'), [L('ලීටර 1000', '1000 l'), L('ලීටර 500', '500 l'), L('ලීටර 250', '250 l'), L('ලීටර 125', '125 l')], L('ලීටර 1000', '1000 l'), L('මෝටරය අඩු ම වාර ගණනක් දාන එක හොයන්න', 'Find the one for which the motor is switched on the fewest times'), L('හරි! දවසකට එක වතාවයි. විදුලියත් ඉතිරියි, මෝටරයත් පරිස්සම්', 'Correct! Only once a day. It saves electricity and takes care of the motor'))), show: { kind: 'tanks', litres: 1000, times: 1 } },
    ],
  },
]

/* ---- Multiples, pp. 163-168 ---- */
const saved = (box: string, days: number): Round => {
  const coin = box === L('රෝස', 'pink') ? 2 : 5
  return { question: one(pad(L(`${box} පාට කැටේට දවසකට රු. ${coin}යි. ${days} වෙනි දවස ඉවර වෙද්දී කීයද?`, `Rs. ${coin} is put into the ${box} colour till every day. How much is in it at the end of day ${days}?`), `${coin} × ${days} =`, coin * days, L(`රු. ${coin} කාසි ${days}ක්`, `${days} coins of Rs. ${coin}`), L(`හරි! ${coin} × ${days} = ${coin * days}. ඒක ${coin}හි ගුණාකාරයක්`, `Correct! ${coin} × ${days} = ${coin * days}. That is a multiple of ${coin}`))), show: { kind: 'savings', days } }
}
const reach = (box: string): Round => {
  const coin = box === L('රෝස', 'pink') ? 2 : 5
  return { question: one(pad(L(`${box} පාට කැටේට රු. 100ක් එකතු වෙන්න දවස් කීයක් යනවද?`, `How many days will it take to save Rs. 100 in the ${box} colour till?`), L(`${coin} × ? = 100. දවස්`, `${coin} × ? = 100. Days`), 100 / coin, L(`100, ${coin}න් බෙදන්න`, `Divide 100 by ${coin}`), L(`හරි! ${coin} × ${100 / coin} = 100`, `Correct! ${coin} × ${100 / coin} = 100`))), show: (s) => ({ kind: 'savings', days: s.solved ? 100 / coin : 0 }) }
}
/** pp. 166-167: the ten times table with the multiples of these numbers lit. */
const table = (of: number[]): Show => ({
  kind: 'bulbs', columns: 10, count: 100, colours: ['#ffd21f'], labels: Array.from({ length: 10 }, (_, i) => String(i + 1)),
  lit: Array.from({ length: 100 }, (_, i) => of.length > 0 && of.every((d) => divides(d, ((i % 10) + 1) * (Math.floor(i / 10) + 1)))),
})
const common = (of: number[], items: number[], answer: number, options: number[]): Round => ({
  question: {
    text: L(`${of.join(', ')} යන සංඛ්‍යා ${of.length === 2 ? 'දෙකෙහි' : 'තුනෙහි'} ම ගුණාකාර`, `Multiples of ${of.length === 2 ? `both ${of.join(' and ')}` : `all of ${of.slice(0, -1).join(', ')} and ${of.at(-1)}`}`), steps: [
      pick(L(`${of.join(', ')} කියන ${of.length === 2 ? 'දෙකේ' : 'තුනේ'} ම ගුණාකාර තෝරමු`, `Choose the numbers that are multiples of ${of.length === 2 ? `both ${of.join(' and ')}` : `all of ${of.slice(0, -1).join(', ')} and ${of.at(-1)}`}`), items, (n) => of.every((d) => divides(d, n)), L(`${of.join('නුත් ')}නුත් ඉතිරි නැතුව බෙදෙන්න ඕන`, `They must be divisible by ${of.slice(0, -1).join(', ')} and ${of.at(-1)} without a remainder`), L('හරි! වගුවේ පත්තු වෙන බල්බ බලන්න', 'Correct! Look at the bulbs lit in the table')),
      choose(L('ඒ සංඛ්‍යා ඔක්කොම කුමන සංඛ්‍යාවක ගුණාකාර ද?', 'Multiples of which number are all those numbers?'), options.map(String), String(answer), L('හොයාගත්ත අඩු ම සංඛ්‍යාව බලන්න', 'Look at the smallest number you found'), L(`නියමයි! ${answer}හි ගුණාකාර`, `Excellent! Multiples of ${answer}`)),
    ],
  },
  show: (s) => table(s.step ? of : []),
})
const GIFTS: [string, number, Thing][] = [[L('අභ්‍යාස පොත්', 'exercise books'), 375, 'book'], [L('පාට පෙට්ටි', 'colour boxes'), 50, 'paver'], [L('පැන්සල්', 'pencils'), 100, 'pen'], [L('පෑන්', 'pens'), 150, 'pen'], [L('කවකටු පෙට්ටි', 'boxes of instruments'), 25, 'paver']]
export const LIGHTS = [{ name: L('රතු', 'red'), colour: '#ff3d4d', every: 2 }, { name: L('නිල්', 'blue'), colour: '#3f9bff', every: 3 }, { name: L('කහ', 'yellow'), colour: '#ffd21f', every: 4 }, { name: L('කොළ', 'green'), colour: '#3ddc6f', every: 6 }]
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
    id: '1', page: pageBefore('163-165'), label: L('නිමාලිගේ කැට දෙක', 'Nimali\'s two tills'), start: L('රෝස කැටේට දවසකට රු. 2යි, නිල් කැටේට රු. 5යි', 'Rs. 2 a day into the pink till, Rs. 5 a day into the blue till'), title: L('කැට දෙක ම පිරෙනවා!', 'Both tills are filling up!'), rounds: [
      saved(L('රෝස', 'pink'), 4), saved(L('නිල්', 'blue'), 4), saved(L('රෝස', 'pink'), 10), saved(L('නිල්', 'blue'), 10), saved(L('රෝස', 'pink'), 20), saved(L('නිල්', 'blue'), 20), reach(L('නිල්', 'blue')), reach(L('රෝස', 'pink')),
    ],
  },
  {
    id: '2', page: pageBefore('165'), label: L('ගුණාකාර', 'Multiples'), start: L('ගුණාකාරයක් ඒ සංඛ්‍යාවෙන් ඉතිරි නැතුව බෙදෙනවා', 'A multiple of a number is divisible by that number without a remainder'), title: L('ගුණාකාර හොයාගත්තා!', 'You found the multiples!'), rounds: [
      { question: one(pick(L('5 × 12 = 60. එහෙනම් 60 කුමන සංඛ්‍යාවල ගුණාකාරයක් ද?', '5 × 12 = 60. So, 60 is a multiple of which numbers?'), [5, 7, 12, 50], (d) => divides(d, 60), L('60 හැදුණේ මොන සංඛ්‍යා දෙක ගුණ කරලා ද?', 'Which two numbers were multiplied to get 60?'), L('හරි! 60, 5හිත් 12හිත් ගුණාකාරයක්', 'Correct! 60 is a multiple of 5 as well as 12'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '60' }) },
      picking(pick(L('3හි ගුණාකාර 5ක් තෝරමු', 'Choose five multiples of 3'), [3, 5, 6, 8, 9, 12, 14, 15], (n) => divides(3, n), L('3න් 3ට ගණන් කරන්න: 3, 6, 9…', 'Count in threes: 3, 6, 9…'), L('හරි! 3, 6, 9, 12, 15', 'Correct! 3, 6, 9, 12, 15'))),
      { question: one(pad(L('100ට අඩු 3හි විශාල ම ගුණාකාරය කීයද?', 'What is the largest multiple of 3 less than 100?'), '3 × ? →', 99, L('3 × 30 = 90. ඒකෙන් ඉස්සරහට 3 ගානේ යන්න', '3 × 30 = 90. Go on in threes from there'), L('හරි! 3 × 33 = 99', 'Correct! 3 × 33 = 99'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 99, rows: s.solved ? 3 : undefined }) },
      { question: one(choose(L('80, 3හි ගුණාකාරයක් ද?', 'Is 80 a multiple of 3 or not?'), [L('ඔව්', 'Yes'), L('නැහැ', 'No')], L('නැහැ', 'No'), L('3 × 26 = 78. 80ට තව කීයද?', '3 × 26 = 78. How many more to make 80?'), L('හරි! 80, 3න් බෙදද්දී 2ක් ඉතිරි වෙනවා', 'Correct! When 80 is divided by 3, the remainder is 2'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 80, rows: s.solved ? 3 : undefined, sign: '80' }) },
      { question: one(pick(L('48 ලැබෙන්නේ කුමන සංඛ්‍යාවල ගුණාකාර විදියට ද?', '48 is a multiple of which of these numbers?'), [2, 3, 4, 5, 6, 8, 9, 12, 16, 18, 24], (d) => divides(d, 48), L('48, ඒ සංඛ්‍යාවෙන් ඉතිරි නැතුව බෙදෙන්න ඕන', '48 must be divisible by the number without a remainder'), L('නියමයි! 2, 3, 4, 6, 8, 12, 16, 24', 'Excellent! 2, 3, 4, 6, 8, 12, 16, 24'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 48, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '48' }) },
    ],
  },
  {
    id: '3', page: pageBefore('166'), label: L('පාසල් උපකරණ බෙදමු', 'Share school equipment'), start: L('ගංවතුරෙන් අවතැන් වුණු ළමයි 25ට සමව බෙදමු', 'Share equally among 25 children displaced due to flood'), title: L('හැමෝට ම සමානව ලැබුණා!', 'Everyone received an equal share!'), rounds: [
      ...GIFTS.map(([name, n, what]): Round => ({
        question: one(pad(L(`${name} ${n}ක්, ළමයි 25 දෙනෙක්ට. එක්කෙනෙක්ට කීයද?`, `${n} ${name} for 25 children. How many does each child receive?`), `${n} ÷ 25 =`, n / 25, '25 × 2 = 50, 25 × 4 = 100', L(`හරි! 25 × ${n / 25} = ${n}`, `Correct! 25 × ${n / 25} = ${n}`))), show: (s) => ({ kind: 'heap', thing: what, n, plates: s.solved ? 25 : undefined, sign: String(n) }),
      })),
      picking(pick(L('25හි ගුණාකාර 5 තෝරමු', 'Choose five multiples of 25'), [25, 40, 50, 100, 110, 150, 375], (n) => divides(25, n), L('දැන් බෙදපු උපකරණ ගණන් මතකද?', 'Remember the numbers of items you just shared?'), L('හරි! 25, 50, 100, 150, 375', 'Correct! 25, 50, 100, 150, 375'))),
    ],
  },
  {
    id: '4', page: pageBefore('166-167'), label: L('ගුණන වගුවේ රටා', 'Multiplication table patterns'), start: L('දෙකේ ම ගුණාකාර මොනවද?', 'What are the multiples of both numbers?'), title: L('වගුවේ රහස් හොයාගත්තා!', 'You found the secrets of the table!'), rounds: [
      common([2, 3], [4, 6, 9, 12, 15, 18, 20, 24], 6, [5, 6, 9]), common([2, 4], [4, 6, 8, 10, 12, 16, 18, 20], 4, [2, 4, 8]), common([2, 3, 4], [6, 12, 18, 20, 24, 30, 36, 48], 12, [6, 9, 12]),
    ],
  },
  {
    id: '5', page: pageBefore('167-168'), label: L('සැරසිලි බල්බ', 'Decoration bulbs'), start: L('තත්පර 15ක් ඇතුළේ එක එක පාට පත්තු වෙන්නේ කවද්ද?', 'In which of the 15 seconds does each colour light up?'), title: L('බල්බ වැල පත්තු වුණා!', 'The string of bulbs is lit!'), rounds: [
      ...LIGHTS.map(({ name, every }, i): Round => ({
        question: {
          text: L(`${name} බල්බය තත්පර ${every}කට වරක්`, `The ${name} bulb: every ${every} seconds`), steps: [
            pick(L(`${name} බල්බය තත්පර ${every}කට වරක් පත්තු වෙනවා. ඒ තත්පර තෝරමු`, `The ${name} bulb lights up every ${every} seconds. Choose those seconds`), SECONDS, (n) => divides(every, n), L(`${every}න් ${every}ට ගණන් කරන්න`, `Count in lots of ${every}`), L(`හරි! ${SECONDS.filter((n) => divides(every, n)).join(', ')}`, `Correct! ${SECONDS.filter((n) => divides(every, n)).join(', ')}`)),
          ],
        },
        show: (s) => lamps(i + (s.solved ? 1 : 0), s.chosen),
      })),
      { question: one(pad(L('බල්බ 4 ම එක පාර පත්තු වෙන්නේ කී වෙනි තත්පරේද?', 'In which second do all 4 bulbs light up at the same time?'), L('තත්පර', 'Second'), 12, L('පාට 4 ම තියෙන තීරුව හොයන්න', 'Find the column with all 4 colours'), L('නියමයි! 12, මේ හතරේ ම ගුණාකාරයක්', 'Excellent! 12 is a multiple of all four'))), show: () => lamps(4) },
    ],
  },
]

/* ---- Dividing by 2, 5 and 10, pp. 169-175 ---- */
const PILES: [string, Thing, number][] = [[L('වම්බටු', 'brinjals'), 'brinjal', 19], [L('ටොෆි', 'toffees'), 'toffee', 15], [L('පොත්', 'books'), 'book', 6], [L('පෑන්', 'pens'), 'pen', 10], [L('අඹ', 'mangoes'), 'mango', 18], [L('අයිස්ක්‍රීම්', 'ice creams'), 'icecream', 13], [L('මාළු', 'fish'), 'fish', 17], [L('මල්', 'flowers'), 'flower', 12], [L('කැරට්', 'carrots'), 'carrot', 14], [L('කුරුම්බා', 'coconuts'), 'coconut', 11]]
/** Through the left gate if `d` divides it. */
const gate = (n: number, d: number, [left, right]: [string, string], text: string, hint: string, signs: [string, string] = [`÷ ${d}`, '…'], tail = 1): Round => {
  const fits = divides(d, n)
  return {
    question: one(choose(text, [left, right], fits ? left : right, hint, L(`හරි! ${tail === 1 ? `අන්තිම ඉලක්කම ${n % 10}යි` : `අග ඉලක්කම් දෙක ${String(n % 100).padStart(2, '0')}යි`}`, `Correct! ${tail === 1 ? `The last digit is ${n % 10}` : `The last two digits are ${String(n % 100).padStart(2, '0')}`}`))),
    show: (s) => ({ kind: 'card', number: String(n), tail, gates: { left: signs[0], right: signs[1], gone: s.solved ? (fits ? 'left' : 'right') : undefined } }),
  }
}
const EVEN = L('එකස්ථානයේ ඉලක්කම බලන්න. 0, 2, 4, 6, 8 නම් 2න් බෙදෙනවා', 'Look at the digit at the ones place. If it is 0, 2, 4, 6 or 8, the number is divisible by 2')
const FIVE = L('එකස්ථානයේ ඉලක්කම 0 හෝ 5 නම් විතරයි 5න් බෙදෙන්නේ', 'Only a number with 0 or 5 at the ones place is divisible by 5')
const NONE = L('එකකින්වත් නැහැ', 'None of them')
const by = (n: number, ds: number[], hint: string, tail: number, notes = false): Step & { show: Round['show'] } => {
  const right = ds.filter((d) => divides(d, n)).map((d) => L(`${d}න්`, `by ${d}`))
  return { ask: L(`${spaced(n)} ඉතිරි නැතුව බෙදෙන්නේ මොන සංඛ්‍යා වලින් ද?`, `By which numbers is ${spaced(n)} divisible without a remainder?`), pick: [...ds.map((d) => L(`${d}න්`, `by ${d}`)), NONE], right: right.length ? right : [NONE], hint, praise: right.length ? L(`හරි! ${right.join(', ')} බෙදෙනවා`, `Correct! It is divisible ${right.join(' and ')}`) : L('හරි! එකකින්වත් බෙදෙන්නේ නැහැ', 'Correct! It is not divisible by any of them'), show: { kind: 'card', number: String(n), tail, notes: notes ? working(n) : [] } }
}
const byRound = (n: number, ds: number[], hint: string): Round => { const { show, ...step } = by(n, ds, hint, 1); return { question: one(step), show } }
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const TWOS: Level[] = [
  {
    id: '1', page: pageBefore('169-171'), label: L('දෙකේ ගොඩවල්', 'Groups of two'), start: L('දෙක දෙක ළං කරලා බලමු', 'Let us put them together in twos'), title: L('2න් බෙදෙන රහස හොයාගත්තා!', 'You found the secret of dividing by 2!'), rounds: [
      ...PILES.map(([name, what, n]): Round => ({
        question: one(choose(L(`${name} ${n}ක්. 2න් බෙදුවාම?`, `There are ${n} ${name}. What happens when we divide them by 2?`), [YES, NO], divides(2, n) ? YES : NO, L(`${n} කියන්නේ 2 කීයක්ද? තනියෙන් එකක් ඉතිරි වෙනවද?`, `How many twos are there in ${n}? Is one left alone?`), divides(2, n) ? L(`හරි! ජෝඩු ${n / 2}යි, ඉතිරි නැහැ`, `Correct! ${n / 2} pairs, nothing remaining`) : L(`හරි! ජෝඩු ${(n - 1) / 2}යි, 1ක් තනියි`, `Correct! ${(n - 1) / 2} pairs, and 1 is left alone`))),
        show: (s) => ({ kind: 'heap', thing: what, n, rows: s.solved ? 2 : undefined, sign: String(n) }),
      })),
      picking(pick(L('2න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තියෙන්න පුළුවන් ඉලක්කම්?', 'Which digits can be at the ones place of the numbers divisible by 2?'), DIGITS, (d) => divides(2, d), L('6, 10, 18, 12, 14 බෙදුණා. ඒවායේ අන්තිම ඉලක්කම් බලන්න', '6, 10, 18, 12 and 14 were divisible. Look at their last digits'), L('නියමයි! 0, 2, 4, 6, 8', 'Excellent! 0, 2, 4, 6, 8'))),
    ],
  },
  {
    id: '2', page: pageBefore('173-174'), label: L('ක්‍රීඩකයෝ පෙළගස්වමු', 'Position the players'), start: L('2න් බෙදෙන අංක ක්‍රීඩාගාරයට, අනික් අය ක්‍රීඩා පිටියට', 'Numbers divisible by two go to the stadium, the others go to the playground'), title: L('ක්‍රීඩකයෝ ලෑස්තියි!', 'The players are ready!'), rounds: [1253, 1000, 1179, 7514, 125, 348, 912, 777, 1176].map((n) => gate(n, 2, [L('ක්‍රීඩාගාරයට', 'To the stadium'), L('ක්‍රීඩා පිටියට', 'To the playground')], L(`අංක ${spaced(n)} ක්‍රීඩකයා කොහෙටද?`, `Where does player number ${spaced(n)} go?`), EVEN)),
  },
  {
    id: '3', page: pageBefore('174-175'), label: L('සාමාජික අංක', 'Membership numbers'), start: L('2න් බෙදෙන අංක ගැහැණු ළමයින්ට, අනික් ඒවා පිරිමි ළමයින්ට', 'Numbers divisible by 2 are for girls, the others are for boys'), title: L('හැමෝ ම තමන්ගේ කණ්ඩායමේ!', 'Everyone is in their own group!'), rounds: [
      ...[25248, 32585, 12973, 14951, 72506, 32624, 10272, 12926, 30500, 17163, 20007, 13254].map((n) => gate(n, 2, [L('ගැහැණු කණ්ඩායම', 'Girls group'), L('පිරිමි කණ්ඩායම', 'Boys group')], L(`සාමාජික අංකය ${spaced(n)}. කොයි කණ්ඩායමේද?`, `Membership number ${spaced(n)}. Which group is it?`), EVEN)),
      {
        question: {
          text: L('නාමල්ගේ ජයග්‍රහණය', 'Namal\'s first prize'), steps: [
            pad(L('නාමල්ට ලොතරැයියෙන් රු. 16 536 000යි. රු. 8 900 000ක් වෙන් කළා. ඉතිරි කීයද?', 'Namal won Rs. 16 536 000 in a lottery. Rs. 8 900 000 was set aside. How much is remaining?'), L('රු.', 'Rs.'), 7636000, '16 536 000 − 8 900 000', L('හරි! රු. 7 636 000', 'Correct! Rs. 7 636 000')),
            choose(L('ඒ මුදල දරුවෝ දෙන්නාට සමව බෙදන්න පුළුවන්ද?', 'Can the remaining amount be shared equally between the two children?'), [L('පුළුවන්', 'Yes, it can'), L('බැහැ', 'No, it cannot')], L('පුළුවන්', 'Yes, it can'), EVEN, L('හරි! එකස්ථානයේ 0 නිසා 2න් බෙදෙනවා', 'Correct! There is 0 at the ones place, so it is divisible by 2')),
          ],
        },
        show: (s) => ({ kind: 'card', number: s.step ? '7636000' : '16536000', tail: s.step ? 1 : undefined }),
      },
    ],
  },
  {
    id: '4', page: pageBefore('172-175'), label: L('5න් බෙදමු', 'Divide by 5'), start: L('අන්තිම ඉලක්කම දිහා බලන් ඉන්න', 'Keep an eye on the last digit'), title: L('5හි රහස හොයාගත්තා!', 'You found the secret of 5!'), rounds: [
      { question: one(pad(L('පොත් 145යි. තෑගි පාර්සලයකට පොත් 5 ගානේ. පාර්සල් කීයද?', 'There are 145 books. 5 books go into one gift parcel. How many gift parcels can be prepared?'), '145 ÷ 5 =', 29, L('100 ÷ 5 = 20යි, 45 ÷ 5 = 9යි', '100 ÷ 5 = 20 and 45 ÷ 5 = 9'), L('හරි! ගනේෂුයි ඉසුරුයි පාර්සල් 29ක් හදනවා', 'Correct! Ganesh and Isuru can prepare 29 gift parcels'))), show: (s) => ({ kind: 'heap', thing: 'book', n: 145, plates: s.solved ? 29 : undefined, sign: '145' }) },
      ...[20, 35, 85, 90, 42, 54, 87].map((n) => gate(n, 5, [YES, NO], L(`${n}, 5න් බෙදුවාම?`, `What happens when ${n} is divided by 5?`), L('5න් 5ට ගණන් කරන්න: 5, 10, 15, 20…', 'Count in fives: 5, 10, 15, 20…'))),
      picking(pick(L('5න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තියෙන ඉලක්කම්?', 'Which digits are at the ones place of the numbers divisible by 5?'), DIGITS, (d) => divides(5, d), L('20, 35, 85, 90 බෙදුණා', '20, 35, 85 and 90 were divisible'), L('නියමයි! 0 හෝ 5', 'Excellent! 0 or 5'))),
      ...[95, 107, 540, 1224, 3030].map((n) => gate(n, 5, [YES, NO], L(`${spaced(n)}, 5න් බෙදුවාම?`, `What happens when ${spaced(n)} is divided by 5?`), FIVE)),
    ],
  },
  {
    id: '5', page: pageBefore('173, 175'), label: L('2න්, 5න්, 10න්', 'By 2, 5 and 10'), start: L('අන්තිම ඉලක්කමෙන් ම තුන ම කියන්න පුළුවන්', 'The last digit alone tells you about all three'), title: L('2, 5, 10 තුන ම දන්නවා!', 'You know all about 2, 5 and 10!'), rounds: [
      { question: one(pad(L('10, 20, 30 … 100. 10හි ගුණාකාර ඔක්කොගේ ම එකස්ථානයේ ඉලක්කම කීයද?', '10, 20, 30 … 100. What is the digit at the ones place of all the multiples of 10?'), L('ඉලක්කම', 'Digit'), 0, L('අන්තිම ඉලක්කම බලන්න', 'Look at the last digit'), L('හරි! 0 නම් 10න් බෙදෙනවා', 'Correct! If it is 0, the number is divisible by 10'))), show: { kind: 'card', number: '100', tail: 1 } },
      ...[425, 3010, 15267, 28244, 2343123].map((n) => byRound(n, [2, 5, 10], L('0 නම් තුනෙන් ම, 5 නම් 5න්, 2, 4, 6, 8 නම් 2න්', 'If it is 0, by all three. If it is 5, by 5. If it is 2, 4, 6 or 8, by 2'))),
      {
        question: {
          text: L('ගයාන්ගේ කැටේ රු. 525යි', 'Rs. 525 in Gayan\'s till'), steps: [
            choose(L('ගයාන්ගේ කැටේ රු. 525යි, ඔක්කොම එක ම වර්ගයේ කාසි. මොන කාසි ද?', 'Rs. 525 had been collected in Gayan\'s till, all in the same type of coins. What could that coin type be?'), [L('රු. 2', 'Rs. 2'), L('රු. 5', 'Rs. 5'), L('රු. 10', 'Rs. 10')], L('රු. 5', 'Rs. 5'), L('525 අන්තිම ඉලක්කම 5යි', 'The last digit of 525 is 5'), L('හරි! 5න් විතරයි බෙදෙන්නේ', 'Correct! It is divisible only by 5')),
            pad(L('රු. 5 කාසි කීයක් තියෙනවද?', 'How many Rs. 5 coins were there?'), '525 ÷ 5 =', 105, L('500 ÷ 5 = 100යි, 25 ÷ 5 = 5යි', '500 ÷ 5 = 100 and 25 ÷ 5 = 5'), L('නියමයි! කාසි 105යි', 'Excellent! 105 coins')),
          ],
        },
        show: { kind: 'card', number: '525', tail: 1 },
      },
      picking(pick(L('10න් බෙදෙන සියලු සංඛ්‍යා තව මොන සංඛ්‍යා වලින් බෙදෙනවද?', 'The numbers divisible by 10 are also divisible by which other numbers?'), [2, 3, 4, 5, 7], (d) => divides(d, 10), L('10, 20, 30 හැම එකක් ම බෙදෙන්න ඕන', '10, 20, 30… every one of them must be divisible'), L('හරි! 2න් සහ 5න්', 'Correct! By 2 and 5'))),
    ],
  },
]

/* ---- Dividing by 3 and 9, pp. 176-179 ---- */
const index = (n: number): Step => pad(L(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීයද? ඉලක්කම් ඔක්කොම එකතු කරන්න`, `What is the digital index of ${spaced(n)}? Add all the digits`), `${digitsOf(n).join(' + ')} →`, indexOf(n), L('එක ඉලක්කමක් ලැබෙනකල් එකතු කරගෙන යන්න', 'Keep adding until you get a single digit'), L(`හරි! දර්ශකය ${indexOf(n)}`, `Correct! The digital index is ${indexOf(n)}`))
const byIndex = (n: number, d: 3 | 9): Round => ({
  question: {
    text: L(`${spaced(n)}, ${d}න් බෙදෙනවද?`, `Is ${spaced(n)} divisible by ${d}?`), steps: [index(n), choose(L(`දර්ශකය ${indexOf(n)}යි. ${spaced(n)}, ${d}න් බෙදෙනවද?`, `The digital index is ${indexOf(n)}. Is ${spaced(n)} divisible by ${d}?`), [YES, NO], divides(d, n) ? YES : NO, d === 3 ? L('දර්ශකය 3, 6, 9 නම් 3න් බෙදෙනවා', 'If the digital index is 3, 6 or 9, the number is divisible by 3') : L('දර්ශකය 9 නම් විතරයි 9න් බෙදෙන්නේ', 'Only a number with the digital index 9 is divisible by 9'), divides(d, n) ? L(`හරි! ${spaced(n)} ÷ ${d} = ${spaced(n / d)}`, `Correct! ${spaced(n)} ÷ ${d} = ${spaced(n / d)}`) : L('හරි! ඉතිරි වෙනවා', 'Correct! There is a remainder'))],
  },
  show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }),
})
const claim = (text: string, true_: boolean, hint: string, praise: string, number: string): Round => ({ question: one(choose(text, [L('හරි', 'True'), L('වැරදියි', 'False')], true_ ? L('හරි', 'True') : L('වැරදියි', 'False'), hint, praise)), show: (s) => ({ kind: 'card', number, notes: s.solved ? working(Number(number)) : [] }) })
const TRIPLES = [256, 132, 4805, 1916, 25245, 1260, 2034]
export const THREES: Level[] = [
  {
    id: '1', page: pageBefore('176-177'), label: L('වාසනා අංකය', 'Lucky number'), start: L('ඉලක්කම් ඔක්කොම එකතු කරමු', 'Let us add all the digits'), title: L('3හි රහස හොයාගත්තා!', 'You found the secret of 3!'), rounds: [
      {
        question: {
          text: L('උපන් දිනය 2012-05-14', 'Birthday: 2012.05.14'), steps: [
            pad(L('උපන් දිනය 2012-05-14. ඉලක්කම් ඔක්කොම එකතු කරමු', 'Birthday: 2012.05.14. Add all the digits'), '2+0+1+2+0+5+1+4 =', 15, L('එකින් එක එකතු කරගෙන යන්න', 'Add them one by one'), L('හරි! 15. තාම ඉලක්කම් දෙකයි', 'Correct! 15. It still has two digits')),
            pad(L('එක ඉලක්කමක් වෙනකල් ආයේ එකතු කරමු', 'Add again until you get a single digit'), '1 + 5 =', 6, L('1ට 5ක්', '1 and 5 more'), L('නියමයි! වාසනා අංකය 6. ඒකට ඉලක්කම් දර්ශකය කියනවා', 'Excellent! The lucky number is 6. We call it the digital index')),
          ],
        },
        show: (s) => ({ kind: 'card', number: '20120514', notes: ['2+0+1+2+0+5+1+4 = 15', '1+5 = 6'].slice(0, s.step) }),
      },
      ...L([21, 25, 132, 405, 753, 2033], [21, 25, 132, 753, 2033]).map((n) => byIndex(n, 3)),
      picking(pick(L('3න් බෙදෙන සංඛ්‍යාවල දර්ශකය වෙන්න පුළුවන්?', 'Which digital indexes can the numbers divisible by 3 have?'), [1, 2, 3, 4, 5, 6, 7, 8, 9], (d) => divides(3, d), L('21, 132, 405, 753 දර්ශක බලන්න', 'Look at the digital indexes of 21, 132 and 753'), L('නියමයි! 3, 6 හෝ 9', 'Excellent! 3, 6 or 9'))),
    ],
  },
  { id: '2', page: pageBefore('177'), label: L('9න් බෙදමු', 'Divide by 9'), start: L('දර්ශකය 9 වෙනවද බලමු', 'Let us see whether the digital index is 9'), title: L('9හි රහස හොයාගත්තා!', 'You found the secret of 9!'), rounds: [27, 34, 149, 243, 7218].map((n) => byIndex(n, 9)) },
  {
    id: '3', page: pageBefore('178'), label: L('3න් ද, 9න් ද?', 'By 3? By 9?'), start: L('මුලින් දර්ශකය, ඊට පස්සේ තීරණය', 'First the digital index, then decide'), title: L('3යි 9යි වෙන් කරන්න පුළුවන්!', 'You can tell 3 and 9 apart!'), rounds: [2526, 17500, 19188, 72242, 151608].map((n): Round => {
      const { show: _, ...step } = by(n, [3, 9], L('3, 6, 9 නම් 3න්. 9 නම් 9නුත් බෙදෙනවා', 'If it is 3, 6 or 9, by 3. If it is 9, by 9 as well'), 0)
      return { question: { text: step.ask!, steps: [index(n), step] }, show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }) }
    }),
  },
  {
    id: '4', page: pageBefore('178-179'), label: L('රඹුටන් සහ ගුණාකාර', 'Rambutans and multiples'), start: L('බෙදලා බලන්නේ නැතුව ම කියමු', 'Let us tell without dividing'), title: L('දර්ශකයේ මාස්ටර්!', 'Master of the digital index!'), rounds: [
      { question: one(choose(L('නිපුන් ළඟ රඹුටන් 156යි. තුන් දෙනෙක්ට සමව බෙදන්න පුළුවන්ද?', 'Nipun has 156 rambutans. Can this amount be divided equally among 3 people?'), [L('පුළුවන්', 'Yes, it can'), L('බැහැ', 'No, it cannot')], L('පුළුවන්', 'Yes, it can'), '1 + 5 + 6 = 12, 1 + 2 = 3', L('හරි! දර්ශකය 3යි', 'Correct! The digital index is 3'))), show: (s) => (s.solved ? { kind: 'heap', thing: 'rambutan', n: 156, plates: 3, sign: '156' } : { kind: 'card', number: '156' }) },
      { question: one(choose(L('පාසල් 9කට රු. 752 400ක්. සමව බෙදන්න පුළුවන්ද?', 'A donation of Rs. 752 400 is received for 9 primary schools. Can it be equally divided among the 9 schools?'), [L('පුළුවන්', 'Yes, it can'), L('බැහැ', 'No, it cannot')], L('පුළුවන්', 'Yes, it can'), '7 + 5 + 2 + 4 + 0 + 0 = 18', L('හරි! දර්ශකය 9යි. එක පාසලකට රු. 83 600', 'Correct! The digital index is 9. Rs. 83 600 for each school'))), show: (s) => ({ kind: 'card', number: '752400', notes: s.solved ? working(752400) : [] }) },
      picking(pick(L('3හි ගුණාකාර තෝරමු', 'Choose the multiples of 3'), TRIPLES, (n) => divides(3, n), L('දර්ශකය 3, 6 හෝ 9 වෙන්න ඕන', 'The digital index must be 3, 6 or 9'), L('හරි! 132, 25245, 1260, 2034', 'Correct! 132, 25245, 1260, 2034'))),
      picking(pick(L('9හි ගුණාකාර තෝරමු', 'Choose the multiples of 9'), TRIPLES, (n) => divides(9, n), L('දර්ශකය 9 වෙන්න ඕන', 'The digital index must be 9'), L('හරි! 25245, 1260, 2034', 'Correct! 25245, 1260, 2034'))),
      claim(L('එකස්ථානයේ ඉලක්කම 3, 6 හෝ 9 නම් ඒ සංඛ්‍යාව 3න් බෙදෙනවා', 'Any number with 3, 6 or 9 in the ones place is divisible by 3'), false, L('13 බෙදිලා බලන්න', 'Try dividing 13'), L('හරි! 13, 16, 19 බෙදෙන්නේ නැහැ', 'Correct! 13, 16 and 19 are not divisible'), '13'),
      claim(L('ඉලක්කම් දර්ශකය 9 වුණු සංඛ්‍යාවක් 9හි ගුණාකාරයක්', 'A number with the digital index 9 is a multiple of 9'), true, L('27, 243 මතකද?', 'Remember 27 and 243?'), L('හරි!', 'Correct!'), '243'),
      claim(L('9න් බෙදෙන සංඛ්‍යා සියල්ල ම 3න් බෙදෙනවා', 'All the numbers that are divisible by 9 are divisible by 3'), true, L('9 කියන්නේ 3 × 3', '9 is 3 × 3'), L('හරි! 9, 3හි ගුණාකාරයක් නිසා', 'Correct! Because 9 is a multiple of 3'), '27'),
      claim(L('3න් බෙදෙන සංඛ්‍යා සියල්ල ම 9න් බෙදෙනවා', 'All the numbers that are divisible by 3 are divisible by 9'), false, L('21 ගැන හිතන්න', 'Think about 21'), L('හරි! 21, 3න් බෙදුණත් 9න් බෙදෙන්නේ නැහැ', 'Correct! 21 is divisible by 3, but not by 9'), '21'),
      claim(L('එකස්ථානයේ ඉලක්කම 9 නම් ඒ සංඛ්‍යාව 9න් බෙදෙනවා', 'If the ones place digit of a number is 9, then that number is divisible by 9'), false, L('149 මතකද?', 'Remember 149?'), L('හරි! 149 බෙදුණේ නැහැ', 'Correct! 149 was not divisible'), '149'),
    ],
  },
]

/* ---- Dividing by 4 and 6, pp. 180-184 ---- */
const PAIR = L('අග ඉලක්කම් දෙක 4න් බෙදෙනවද බලන්න. 00 නම් බෙදෙනවා', 'See whether the last two digits are divisible by 4. If they are 00, the number is divisible')
const fours = (n: number): Round => ({
  question: {
    text: L(`${spaced(n)}, 4න් බෙදෙනවද?`, `Is ${spaced(n)} divisible by 4?`), steps: [
      pad(L(`${spaced(n)}: අග ඉලක්කම් දෙකෙන් හැදෙන සංඛ්‍යාව කීයද?`, `${spaced(n)}: what number is formed by the last two digits?`), L('අග දෙක', 'Last two'), n % 100, L('දකුණු පැත්තේ අන්තිම ඉලක්කම් දෙක', 'The two digits at the right end'), L(`හරි! ${String(n % 100).padStart(2, '0')}`, `Correct! ${String(n % 100).padStart(2, '0')}`)),
      choose(L(`${String(n % 100).padStart(2, '0')} බලලා කියමු. ${spaced(n)}, 4න් බෙදෙනවද?`, `Look at ${String(n % 100).padStart(2, '0')}. Is ${spaced(n)} divisible by 4?`), [YES, NO], divides(4, n) ? YES : NO, PAIR, divides(4, n) ? L(`හරි! ${spaced(n)} ÷ 4 = ${spaced(n / 4)}`, `Correct! ${spaced(n)} ÷ 4 = ${spaced(n / 4)}`) : L('හරි! ඉතිරි වෙනවා', 'Correct! There is a remainder')),
    ],
  },
  show: (s) => ({ kind: 'card', number: String(n), tail: s.step ? 2 : undefined, gates: { left: '÷ 4', right: '…', gone: s.solved ? (divides(4, n) ? 'left' : 'right') : undefined } }),
})
const SIX = L('2නුත් 3නුත් දෙකෙන් ම බෙදෙනවා නම් 6නුත් බෙදෙනවා', 'The numbers that are divisible by both 2 and 3 are also divisible by 6')
const sixes = (n: number): Round => {
  const { show: _, ...step } = by(n, [2, 3], L('එකස්ථානයෙන් 2 ගැනත්, දර්ශකයෙන් 3 ගැනත් කියන්න පුළුවන්', 'The ones place tells you about 2, and the digital index tells you about 3'), 0)
  return {
    question: { text: L(`${spaced(n)}, 6න් බෙදෙනවද?`, `Is ${spaced(n)} divisible by 6?`), steps: [step, choose(L(`එහෙනම් ${spaced(n)}, 6න් බෙදෙනවද?`, `So, is ${spaced(n)} divisible by 6?`), [YES, NO], divides(6, n) ? YES : NO, SIX, divides(6, n) ? L(`හරි! ${spaced(n)} ÷ 6 = ${spaced(n / 6)}`, `Correct! ${spaced(n)} ÷ 6 = ${spaced(n / 6)}`) : L('හරි! 2න් සහ 3න් දෙකෙන් ම බෙදෙන්න ඕන', 'Correct! It must be divisible by both 2 and 3'))] },
    show: (s) => ({ kind: 'card', number: String(n), tail: 1, notes: s.step ? working(n).slice(-1) : [], gates: { left: '÷ 6', right: '…', gone: s.solved ? (divides(6, n) ? 'left' : 'right') : undefined } }),
  }
}
export const CIRCUIT = [45, 310, 222, 42, 131, 47, 83, 525, 215, 603, 918, 125, 410, 612, 75, 980, 444, 710, 44, 555, 36, 108, 663, 200]
export const SIXES: Level[] = [
  { id: '1', page: pageBefore('180-181'), label: L('අග ඉලක්කම් දෙක', 'The last two digits'), start: L('4න් බෙදෙනවද කියන්න අග ඉලක්කම් දෙක ඇති', 'The last two digits are enough to tell whether a number is divisible by 4'), title: L('4හි රහස හොයාගත්තා!', 'You found the secret of 4!'), rounds: [204, 2312, 39201, 24100, 18900, 432109, 1309418].map(fours) },
  {
    id: '2', page: pageBefore('183-184'), label: L('4න් බෙදමු', 'Divide by 4'), start: L('අග ඉලක්කම් දෙක විතරක් බලන්න', 'Look only at the last two digits'), title: L('4න් බෙදන්න දක්ෂයි!', 'You are good at dividing by 4!'), rounds: [
      ...[132, 450, 200, 383, 1524, 3444, 9996, 71032, 150002].map((n) => gate(n, 4, [YES, NO], L(`${spaced(n)}, 4න් බෙදුවාම?`, `What happens when ${spaced(n)} is divided by 4?`), PAIR, undefined, 2)),
      { question: one(choose(L('නිවැරදි කවුද?', 'Which student makes the correct statement?'), [L('A: 2න් බෙදෙන සංඛ්‍යා සියල්ල ම 4න් බෙදෙනවා', 'A: All the numbers divisible by 2 are divisible by 4'), L('B: 4න් බෙදෙන සංඛ්‍යා සියල්ල ම 2න් බෙදෙනවා', 'B: All the numbers divisible by 4 are divisible by 2')], L('B: 4න් බෙදෙන සංඛ්‍යා සියල්ල ම 2න් බෙදෙනවා', 'B: All the numbers divisible by 4 are divisible by 2'), L('6 ගැන හිතන්න. 2න් බෙදෙනවා, 4න්?', 'Think about 6. It is divisible by 2, but by 4?'), L('හරි! 4, 2හි ගුණාකාරයක් නිසා', 'Correct! Because 4 is a multiple of 2'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 6, rows: 2, plates: undefined, sign: s.solved ? '6 = 2 × 3' : '6' }) },
      picking(pick(L('246_ කියන සංඛ්‍යාව 4න් බෙදෙනවා. හිස්තැනට ගැළපෙන ඉලක්කම්?', 'The number 246_ is divisible by 4. Which digits can be filled in the blank?'), DIGITS, (d) => divides(4, 2460 + d), L('60, 61, 62… 4න් බෙදෙන්නේ මොනවද?', '60, 61, 62… Which of them are divisible by 4?'), L('නියමයි! 2460, 2464, 2468', 'Excellent! 2460, 2464, 2468'))),
    ],
  },
  { id: '3', page: pageBefore('181-182'), label: L('6න් බෙදමු', 'Divide by 6'), start: L('2යි 3යි දෙක ම බලන්න ඕන', 'You have to look at both 2 and 3'), title: L('6හි රහස හොයාගත්තා!', 'You found the secret of 6!'), rounds: [154, 263, 201, 1032, 351, 2502, 14202, 3120, 720, 4246].map(sixes) },
  {
    id: '4', page: pageBefore('184'), label: L('බල්බ පරිපථය', 'Circuit of bulbs'), start: L('හිතලා හදමු', 'Think and build'), title: L('පරිපථය පත්තු වුණා!', 'The circuit is lit!'), rounds: [
      {
        question: one({ ask: L('3, 4, 5, 6 එක පාරක් ගානේ යොදාගෙන, 6න් බෙදෙන ඉලක්කම් 4ක සංඛ්‍යාවක් හදමු', 'Use the digits 3, 4, 5, 6 once each and write a 4-digit number that is divisible by 6'), before: L('මගේ සංඛ්‍යාව', 'My number'), fits: (n) => divides(6, n) && [...String(n)].sort().join('') === '3456', hint: L('3 + 4 + 5 + 6 = 18 නිසා 3න් බෙදෙනවා. 2නුත් බෙදෙන්න අන්තිමට මොකක්ද තියන්න ඕන?', '3 + 4 + 5 + 6 = 18, so it is divisible by 3. To be divisible by 2 as well, which digits can be last?'), praise: L('නියමයි! ඒක 6න් බෙදෙනවා', 'Excellent! It is divisible by 6') }),
        show: (s) => ({ kind: 'card', number: '3456', notes: s.solved ? ['3+4+5+6 = 18', '1+8 = 9'] : [] }),
      },
      {
        question: { text: L('4න් සහ 5න්', 'By 4 and 5'), steps: [
          pick(L('4නුත් 5නුත් දෙකෙන් ම බෙදෙන සංඛ්‍යා තෝරමු', 'Choose the numbers that are divisible by both 4 and 5'), [10, 20, 30, 40, 50, 60, 80, 90, 100], (n) => divides(20, n), L('අන්තිමට 0 තියෙන, 4නුත් බෙදෙන ඒවා', 'Those that end in 0 and are divisible by 4'), L('හරි! 20, 40, 60, 80, 100', 'Correct! 20, 40, 60, 80, 100')),
          choose(L('ඒ සංඛ්‍යාවල විශේෂය මොකක්ද?', 'What is the special characteristic of these numbers?'), [L('20හි ගුණාකාර', 'Multiples of 20'), L('15හි ගුණාකාර', 'Multiples of 15'), L('9හි ගුණාකාර', 'Multiples of 9')], L('20හි ගුණාකාර', 'Multiples of 20'), L('අඩු ම එක බලන්න', 'Look at the smallest one'), L('නියමයි! 4 × 5 = 20', 'Excellent! 4 × 5 = 20')),
        ] },
        show: choices([10, 20, 30, 40, 50, 60, 80, 90, 100]),
      },
      picking(pick(L('6න් බෙදෙන සංඛ්‍යාවල බල්බ පත්තු වෙනවා. ඒවා තෝරමු', 'The bulbs of the numbers divisible by 6 are lit. Choose them'), CIRCUIT, (n) => divides(6, n), L('ඉරට්ට ද? ඊට පස්සේ දර්ශකය බලන්න', 'Is it even? Then look at the digital index'), L('නියමයි! බල්බ වලින් හැදුණු හැඩේ බලන්න', 'Excellent! Look at the figure formed by the bulbs'))),
    ],
  },
]

/* ---- Riddles, pp. 185-186 ---- */
const VENN = [1, 10, 30, 35, 12, 2, 15, 3, 60, 5, 6]
const SIDES = { left: L('5හි ගුණාකාරයක් විතරයි', 'Only a multiple of 5'), right: L('30හි සාධකයක් විතරයි', 'Only a factor of 30'), both: L('දෙකට ම අයිතියි', 'Belongs to both'), out: L('එකකටවත් අයිති නැහැ', 'Belongs to neither') }
export const sideOf = (n: number) => (divides(5, n) ? (divides(n, 30) ? 'both' : 'left') : divides(n, 30) ? 'right' : 'out')
export const RIDDLES: Level[] = [
  {
    id: '1', page: L('185-186', '184-185'), label: L('මම කවුද?', 'Who am I?'), start: L('සාධකයි ගුණාකාරයි දෙක ම පාවිච්චි කරමු', 'Let us use both factors and multiples'), title: L('ප්‍රහේලිකා ඔක්කොම විසඳුවා!', 'You solved all the riddles!'), rounds: [
      picking(pick(L('20හි ගුණාකාර තෝරමු', 'Choose the multiples of 20'), [100, 5, 20, 150, 160, 10, 70, 80], (n) => divides(20, n), '20, 40, 60, 80…', L('හරි! 100, 20, 160, 80', 'Correct! 100, 20, 160, 80'))),
      // p. 185 asks for the factors of 32, the English book (p. 184) for its multiples.
      { question: one(pick(L('32හි සාධක තෝරමු', 'Choose the multiples of 32'), [1, 12, 8, 2, 96, 16, 64, 32], L((d) => divides(d, 32), (n) => divides(32, n)), L('සාධකයක් 32ට වඩා ලොකු වෙන්න බැහැ', 'A multiple of 32 cannot be smaller than 32'), L('හරි! 1, 2, 8, 16, 32. තව එකක් තියෙනවා: 4', 'Correct! 96, 64, 32'))), show: L<Round['show']>((s) => ({ kind: 'heap', thing: 'counter', n: 32, rows: Number(s.chosen.at(-1) ?? 0) <= 32 ? Number(s.chosen.at(-1) ?? 0) || undefined : undefined, sign: '32' }), choices([1, 12, 8, 2, 96, 16, 64, 32])) },
      { question: one({ ask: L('මම 3හි ගුණාකාරයක්. 60හි සාධකයක් වෙන ඔත්තේ සංඛ්‍යාවක්. මම කවුද?', 'I am a multiple of 3. Also, I am a factor of 60 and an odd number. Who am I?'), before: L('මම', 'I am'), fits: (n) => n === 3 || n === 15, hint: L('60හි සාධක: 1, 2, 3, 4, 5, 6, 10, 12, 15…', 'Factors of 60: 1, 2, 3, 4, 5, 6, 10, 12, 15…'), praise: L('නියමයි! 3 හෝ 15', 'Excellent! 3 or 15') }), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: s.solved ? 3 : undefined, sign: '60' }) },
      { question: one(pad(L('පන්තිය තුන් දෙනා ගානේත්, හත් දෙනා ගානේත් කණ්ඩායම් කළාම කවුරුත් ඉතිරි වුණේ නැහැ. ළමයි 40ට අඩුයි. කීදෙනෙක්ද?', 'A class was divided into groups of three, and then into groups of seven. No student was left out. There are less than 40 students. How many are there?'), L('ළමයි', 'Students'), 21, L('3හිත් 7හිත් ගුණාකාරයක්', 'It is a multiple of both 3 and 7'), L('හරි! 3 × 7 = 21', 'Correct! 3 × 7 = 21'))), show: (s) => ({ kind: 'heap', thing: 'child', n: 21, rows: s.solved ? 3 : undefined }) },
      {
        question: { text: L('විවාහ උත්සවයට අමුත්තෝ 91යි', '91 guests at a wedding'), steps: [
          pad(L('විවාහ උත්සවයකට 91 දෙනෙක් ආවා. හැම මේසයක් වටේ ම සමාන පිරිසක් වාඩි වුණා. මේස 8කට වඩා තිබුණා. මේස කීයක් තිබුණ ද?', '91 guests attended a wedding. The same number of guests were seated at each table. There are more than eight tables. How many tables were there?'), L('මේස', 'Tables'), 13, L('මේස ගණන 91හි සාධකයක්. සාධක: 1, 7, 13, 91. මේස 91ක් නම්, එක මේසයකට එක්කෙනයි', 'The number of tables is a factor of 91. Factors: 1, 7, 13, 91. With 91 tables, there would be only one person at each'), L('හරි! මේස 13යි', 'Correct! 13 tables')),
          pad(L('එක මේසයක් වටේ කීදෙනෙක් වාඩි වුණා ද?', 'How many people are seated at one table?'), '91 ÷ 13 =', 7, '13 × 7', L('නියමයි! එක මේසයක් වටේ 7 දෙනයි', 'Excellent! 7 people at each table')),
        ] }, show: (s) => ({ kind: 'heap', thing: 'child', n: 91, plates: s.step ? 13 : undefined }),
      },
      { question: one(pad(L('කිරිටොපි 105ක් දරුවන්ට සමව බෙදුවාම, එක්කෙනෙක්ට 20ත් 30ත් අතර ගණනක් ලැබුණා. දරුවෝ කීදෙනෙක්ද?', 'Father shared 105 milk toffees equally among us children. Each received between 20 and 30. How many children are there in our family?'), L('දරුවෝ', 'Children'), 5, '105 ÷ 5 = 21, 105 ÷ 3 = 35', L('හරි! 5 දෙනෙක්ට 21 ගානේ', 'Correct! 21 each for 5 children'))), show: (s) => ({ kind: 'heap', thing: 'toffee', n: 105, plates: s.solved ? 5 : undefined, sign: '105' }) },
      { question: one(pad(L('නිශාන් අඹ 100ක් යාළුවන්ට සමව බෙදුවා. 2ක් ඉතිරි වුණා. යාළුවෝ 12ට අඩුයි. කීදෙනෙක්ද?', 'Nishan shared 100 mangoes equally among friends. Two mangoes were left. There are less than 12 friends. How many friends are there?'), L('යාළුවෝ', 'Friends'), 7, L('100 − 2 = 98. 98හි සාධක හොයන්න. (2 දෙනෙක් නම් 2ක් ඉතිරි වෙන්නේ නැහැ)', '100 − 2 = 98. Find the factors of 98. (With 2 friends, no mangoes would be left)'), L('නියමයි! 7 × 14 = 98', 'Excellent! 7 × 14 = 98'))), show: (s) => ({ kind: 'heap', thing: 'mango', n: 100, plates: s.solved ? 7 : undefined, sign: '100' }) },
    ],
  },
  {
    id: '2', page: '186', label: L('රවුම් දෙක', 'Two circles'), start: L('වම් රවුම 5හි ගුණාකාර. දකුණු රවුම 30හි සාධක', 'The left circle is for multiples of 5, the right circle for factors of 30'), title: L('හැම සංඛ්‍යාව ම හරි තැන!', 'Every number is in the correct place!'), rounds: VENN.map((n, i): Round => ({
      question: one(choose(L(`${n} කොහෙටද?`, `Where does ${n} belong?`), Object.values(SIDES), SIDES[sideOf(n)], L(`${n}, 5න් බෙදෙනවද? 30, ${n}න් බෙදෙනවද?`, `Is ${n} divisible by 5? Is 30 divisible by ${n}?`), L(`හරි! ${n}`, `Correct! ${n}`))),
      show: (s) => ({ kind: 'venn', number: n, gone: s.solved ? sideOf(n) : null, before: VENN.slice(0, i).map((b) => ({ number: b, gone: sideOf(b) })) }),
    })),
  },
]
