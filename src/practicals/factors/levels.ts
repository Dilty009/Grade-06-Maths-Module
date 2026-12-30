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

const YES = L('ඉතිරියක් නොමැති ව බෙදේ', 'Divided without a remainder')
const NO = L('ඉතිරියක් ඇත', 'There is a remainder')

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
      text: L(`වෙරළු ගෙඩි 15ක් ${people === 1 ? 'එක් අයෙකුට' : `මිතුරන් ${people} දෙනෙකු අතර`}`, `15 veralu fruits ${people === 1 ? 'for one member' : `among ${people} members`}`), steps: [
        pad(L(`වෙරළු ගෙඩි 15ක් ${people === 1 ? 'එක් අයෙකුට පමණක් දෙන විට, එම අයට' : `මිතුරන් ${people} දෙනෙකු අතර සමව බෙදන විට, එක් අයෙකුට`} ලැබෙන ගෙඩි ගණන කීය ද?`, `There are 15 veralu fruits. ${people === 1 ? 'If I am the only member' : `If there are ${people} members in our group`}, how many does each one receive?`), `15 ÷ ${people} =`, each, L('එක් අයෙකුට ගෙඩියක් බැගින්, වටයෙන් වටයට බෙදන්න', 'Go round giving one fruit at a time'), L(`නිවැරදියි! එක් අයෙකුට ගෙඩි ${each}කි`, `Correct! Each one receives ${each}`)),
        pad(L('"ඉතිරි" බඳුනේ ඇති ගෙඩි ගණන කීය ද?', 'How many fell into the container labelled “Remaining”?'), L('ඉතිරි', 'Remaining'), rest, L(`${each} × ${people} = ${each * people}. 15 ලබා ගැනීමට තවත් කීයක් එකතු කළ යුතු ද?`, `${each} × ${people} = ${each * people}. How many more to make 15?`), rest ? L(`නිවැරදියි! ${rest}ක් ඉතිරි වේ. එබැවින් ${people}, 15හි සාධකයක් නොවේ`, `Correct! ${rest} remaining. So ${people} is not a factor of 15`) : L(`නිවැරදියි! ඉතිරියක් නැත. එබැවින් ${people}, 15හි සාධකයකි`, `Correct! Nothing is remaining. So ${people} is a factor of 15`)),
      ],
    },
    show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: s.step ? people : undefined }),
  }
}
const factorPick = (n: number, items: number[], all: boolean): Round => ({
  question: one(pick(L(`${n}හි සාධක ${all ? 'සියල්ල' : 'හතරක්'} තෝරන්න`, `Choose ${all ? 'all the' : 'four'} factors of ${n}`), items, (d) => divides(d, n), L(`${n}, එම සංඛ්‍යාවෙන් ඉතිරියක් නොමැති ව බෙදේ දැයි බලන්න`, `See whether ${n} can be divided without a remainder`), L(`ඉතා හොඳයි! ${items.filter((d) => divides(d, n)).join(', ')}`, `Excellent! ${items.filter((d) => divides(d, n)).join(', ')}`))),
  // The heap is laid out by the number chosen last, so that a wrong one leaves red ones over.
  show: (s) => ({ kind: 'heap', thing: 'counter', n, rows: s.solved ? pairsOf(n).at(-1)![0] : Number(s.chosen.at(-1) ?? 0) || undefined, sign: String(n) }),
})
const divided = (d: number): Round => ({
  question: one(pad(L(`30, ${d}න් බෙදූ විට ලැබෙන පිළිතුර කීය ද?`, `Let us divide 30 by ${d}`), `30 ÷ ${d} =`, 30 / d, L(`30 තුළ ${d} ඒවා කීයක් තිබේ ද?`, `How many lots of ${d} make 30?`), L(`නිවැරදියි! ඉතිරිය 0 වේ. ${d}, 30හි සාධකයකි`, `Correct! The remainder is 0. ${d} is a factor of 30`))),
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
    id: '1', page: pageBefore('157-159'), label: L('වෙරළු ගෙඩි 15ක් බෙදමු', 'Share 15 veralu'), start: L('සියලු දෙනාට ම සමාන ගණනක් බෙදමු', 'Let us give everyone an equal number'), title: L('15හි සාධක සොයා ගෙන ඇත!', 'You found the factors of 15!'), rounds: [
      ...[1, 2, 3, 4, 5, 6, 10, 15].map(share),
      { ...factorPick(15, [1, 2, 3, 4, 5, 6, 10, 15], true), show: (s) => ({ kind: 'heap', thing: 'olive', n: 15, plates: Number(s.chosen.at(-1) ?? 0) || undefined }) },
      { question: one(choose(L('0, 15හි සාධකයක් ද?', 'Is 0 a factor of 15?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('නැත', 'No'), L('0 දෙනෙකු අතර බෙදිය හැකි ද?', 'Can you share among 0 people?'), L('නිවැරදියි! 0 කිසි ම පූර්ණ සංඛ්‍යාවක සාධකයක් නොවේ', 'Correct! “0” is not considered a factor of any whole number'))), show: { kind: 'heap', thing: 'olive', n: 15 } },
      { question: one(choose(L('1, සෑම පූර්ණ සංඛ්‍යාවක ම සාධකයක් ද?', 'Is 1 a factor of any whole number?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('ඔව්', 'Yes'), L('වෙරළු ගෙඩි 15, එක් අයෙකුට පමණක් දුන් විට ඉතිරියක් තිබුණේ ද?', 'When I was the only member, was any veralu remaining?'), L('නිවැරදියි! ඕනෑ ම පූර්ණ සංඛ්‍යාවක් 1න් ද, එම සංඛ්‍යාවෙන් ද බෙදේ', 'Correct! Any whole number is divisible by one and by the number itself'))), show: { kind: 'heap', thing: 'olive', n: 15, plates: 1 } },
    ],
  },
  { id: '2', page: pageBefore('160'), label: L('30හි සාධක', 'Factors of 30'), start: L('30, එක් එක් සංඛ්‍යාවෙන් බෙදා බලමු', 'Let us divide 30 by one number after another'), title: L('30හි සාධක 8 ම සොයා ගෙන ඇත!', 'You found all 8 factors of 30!'), rounds: factorsOf(30).map(divided) },
  {
    id: '3', page: pageBefore('160, 163'), label: L('බෙදීම මගින් සාධක සෙවීම', 'Factors by division'), start: L('සංඛ්‍යාවක් ඔබන විට, එම ගණනට පේළි සෑදේ', 'When you press a number, that many rows are made'), title: L('සාධක සෙවීමට ඔබ දක්ෂ ය!', 'You are a factor finder!'), rounds: [
      factorPick(18, [2, 3, 4, 5, 6, 9], false), factorPick(54, [2, 4, 6, 9, 12, 27], false), factorPick(96, [4, 5, 8, 9, 16, 32], false),
      { question: one(choose(L('15, 95හි සාධකයක් වේ ද, නොවේ ද?', 'Is 15 a factor of 95 or not?'), [L('වේ', 'It is'), L('නොවේ', 'It is not')], L('නොවේ', 'It is not'), L('15 × 6 = 90. 95 ලබා ගැනීමට තවත් කීයක් එකතු කළ යුතු ද?', '15 × 6 = 90. How many more to make 95?'), L('නිවැරදියි! 95, 15න් බෙදූ විට 5ක් ඉතිරි වේ', 'Correct! When 95 is divided by 15, the remainder is 5'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 95, rows: s.solved ? 15 : undefined, sign: '95' }) },
      factorPick(9, [1, 2, 3, 6, 9], true), factorPick(21, [1, 3, 6, 7, 14, 21], true), factorPick(45, [1, 3, 5, 7, 9, 15, 20, 45], true), factorPick(83, [1, 3, 7, 13, 83], true),
    ],
  },
  {
    id: '4', page: pageBefore('161-162'), label: L('වෛද්‍යවරයා නියම කළ බෙහෙත් වේලාවන්', 'The physician\'s pills'), start: L('දින 1ක පැය 24ක් ඇත', 'There are 24 hours in a day'), title: L('නියමිත වේලාවට බෙහෙත් ලබා ගෙන ඇත!', 'All the pills were taken on time!'), rounds: [
      ...PILLS.map(({ name, times }, i): Round => ({
        question: one(pad(L(`${name} පාට පෙති දිනකට ${times} වරක් ගත යුතු ය. ඒවා ගත යුත්තේ පැය කීයකට වරක් ද?`, `The ${name} pill is taken ${['', 'once', 'twice', 'thrice', '4 times'][times]} a day. Every how many hours is that?`), L(`${times} × ? = 24. පැය`, `${times} × ? = 24. Hours`), 24 / times, L(`පැය 24, ${times}න් බෙදන්න`, `Divide 24 hours by ${times}`), L(`නිවැරදියි! ${times} × ${24 / times} = 24. පැය ${24 / times}කට වරක් ගත යුතු ය`, `Correct! ${times} × ${24 / times} = 24. Every ${24 / times} hours`))),
        show: (s) => doses(i + (s.solved ? 1 : 0)),
      })),
      { question: one(choose(L('අද පෙ.ව. 8ට පෙති වර්ග 4 ම එකවර ගන්නා ලදි. නැවත පෙති වර්ග 4 ම එකවර ගත යුත්තේ කුමන වේලාවට ද?', 'The four pills were taken at once at 8 a.m. today. When will the four pills have to be taken together again?'), [L('අද ප.ව. 2ට', 'At 2 p.m. today'), L('අද ප.ව. 8ට', 'At 8 p.m. today'), L('හෙට පෙ.ව. 8ට', 'At 8 a.m. tomorrow')], L('හෙට පෙ.ව. 8ට', 'At 8 a.m. tomorrow'), L('බල්බ 4 ම එක් තීරුවක දැල්වෙන ස්ථානය බලන්න', 'Look for the column where all 4 bulbs are lit'), L('නිවැරදියි! පැය 24කට පසු, හෙට පෙ.ව. 8ට ය', 'Correct! After 24 hours, at 8 a.m. tomorrow'))), show: () => doses(4) },
    ],
  },
  {
    id: '5', page: pageBefore('162-163'), label: L('ජල ටැංකි', 'Water tanks'), start: L('එක් නිවසකට දිනකට ජලය ලීටර 1000ක් අවශ්‍ය වේ', 'A house needs 1000 l of water for daily usage'), title: L('වඩාත් සුදුසු ටැංකිය තෝරා ඇත!', 'You chose the most suitable tank!'), rounds: [
      ...TANKS.map((litres): Round => ({
        question: one(pad(L(`දිනකට ජලය ලීටර 1000ක් අවශ්‍ය ය. ලීටර ${litres} ටැංකියක් දිනකට කී වරක් පිරවිය යුතු ද?`, `With a ${litres} l tank, how many times should it be filled every day?`), `1000 ÷ ${litres} =`, 1000 / litres, L(`1000 තුළ ${litres} ඒවා කීයක් තිබේ ද?`, `How many lots of ${litres} make 1000?`), L(`නිවැරදියි! ${1000 / litres} වරක්`, `Correct! ${1000 / litres === 1 ? 'Once' : `${1000 / litres} times`}`))),
        show: (s) => ({ kind: 'tanks', litres, times: s.solved ? 1000 / litres : null }),
      })),
      { question: one(choose(L('ටැංකියට ජලය පුරවනු ලබන්නේ විදුලි මෝටරයකිනි. මිල දී ගැනීමට වඩාත් සුදුසු ටැංකිය කුමක් ද?', 'An electric motor fills the tank from the well. Which tank is the most suitable and profitable to buy?'), [L('ලීටර 1000', '1000 l'), L('ලීටර 500', '500 l'), L('ලීටර 250', '250 l'), L('ලීටර 125', '125 l')], L('ලීටර 1000', '1000 l'), L('මෝටරය අඩු ම වාර ගණනක් ක්‍රියා කරවිය යුතු ටැංකිය සොයන්න', 'Find the one for which the motor is switched on the fewest times'), L('නිවැරදියි! එය පිරවිය යුත්තේ දිනකට එක් වරක් පමණි. එවිට විදුලිය ද ඉතිරි වේ, මෝටරය ද ආරක්ෂා වේ', 'Correct! Only once a day. It saves electricity and takes care of the motor'))), show: { kind: 'tanks', litres: 1000, times: 1 } },
    ],
  },
]

/* ---- Multiples, pp. 163-168 ---- */
const saved = (box: string, days: number): Round => {
  const coin = box === L('රෝස', 'pink') ? 2 : 5
  return { question: one(pad(L(`${box} පාට කැටයට දිනකට රු. ${coin} බැගින් දමනු ලැබේ. ${days} වන දිනය අවසානයේ එහි ඇති මුදල කීය ද?`, `Rs. ${coin} is put into the ${box} colour till every day. How much is in it at the end of day ${days}?`), `${coin} × ${days} =`, coin * days, L(`රු. ${coin} කාසි ${days}ක්`, `${days} coins of Rs. ${coin}`), L(`නිවැරදියි! ${coin} × ${days} = ${coin * days}. එය ${coin}හි ගුණාකාරයකි`, `Correct! ${coin} × ${days} = ${coin * days}. That is a multiple of ${coin}`))), show: { kind: 'savings', days } }
}
const reach = (box: string): Round => {
  const coin = box === L('රෝස', 'pink') ? 2 : 5
  return { question: one(pad(L(`${box} පාට කැටයට දිනකට රු. ${coin} බැගින් දමනු ලැබේ. රු. 100ක් එකතු වීමට දින කීයක් ගත වේ ද?`, `How many days will it take to save Rs. 100 in the ${box} colour till?`), L(`${coin} × ? = 100. දින`, `${coin} × ? = 100. Days`), 100 / coin, L(`100, ${coin}න් බෙදන්න`, `Divide 100 by ${coin}`), L(`නිවැරදියි! ${coin} × ${100 / coin} = 100`, `Correct! ${coin} × ${100 / coin} = 100`))), show: (s) => ({ kind: 'savings', days: s.solved ? 100 / coin : 0 }) }
}
/** pp. 166-167: the ten times table with the multiples of these numbers lit. */
const table = (of: number[]): Show => ({
  kind: 'bulbs', columns: 10, count: 100, colours: ['#ffd21f'], labels: Array.from({ length: 10 }, (_, i) => String(i + 1)),
  lit: Array.from({ length: 100 }, (_, i) => of.length > 0 && of.every((d) => divides(d, ((i % 10) + 1) * (Math.floor(i / 10) + 1)))),
})
const common = (of: number[], items: number[], answer: number, options: number[]): Round => ({
  question: {
    text: L(`${of.join(', ')} යන සංඛ්‍යා ${of.length === 2 ? 'දෙකෙහි' : 'තුනෙහි'} ම ගුණාකාර`, `Multiples of ${of.length === 2 ? `both ${of.join(' and ')}` : `all of ${of.slice(0, -1).join(', ')} and ${of.at(-1)}`}`), steps: [
      pick(L(`පහත සංඛ්‍යා අතරින්, ${of.join(', ')} යන සංඛ්‍යා ${of.length === 2 ? 'දෙකෙහි' : 'තුනෙහි'} ම ගුණාකාර වන සියල්ල තෝරන්න`, `Choose the numbers that are multiples of ${of.length === 2 ? `both ${of.join(' and ')}` : `all of ${of.slice(0, -1).join(', ')} and ${of.at(-1)}`}`), items, (n) => of.every((d) => divides(d, n)), L(`එම සංඛ්‍යා ${of.join('න් ද, ')}න් ද ඉතිරියක් නොමැති ව බෙදිය යුතු ය`, `They must be divisible by ${of.slice(0, -1).join(', ')} and ${of.at(-1)} without a remainder`), L('නිවැරදියි! වගුවේ දැල්වෙන බල්බ බලන්න', 'Correct! Look at the bulbs lit in the table')),
      choose(L('ඔබ තේරූ සංඛ්‍යා සියල්ල, පහත කුමන සංඛ්‍යාවේ ගුණාකාර ද?', 'Multiples of which number are all those numbers?'), options.map(String), String(answer), L('ඔබ තේරූ අඩු ම සංඛ්‍යාව බලන්න', 'Look at the smallest number you found'), L(`ඉතා හොඳයි! ඒවා ${answer}හි ගුණාකාර වේ`, `Excellent! Multiples of ${answer}`)),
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
    id: '1', page: pageBefore('163-165'), label: L('නිමාලිගේ කැට දෙක', 'Nimali\'s two tills'), start: L('රෝස පාට කැටයට දිනකට රු. 2 බැගින් ද, නිල් පාට කැටයට දිනකට රු. 5 බැගින් ද දමනු ලැබේ', 'Rs. 2 a day into the pink till, Rs. 5 a day into the blue till'), title: L('කැට දෙකේ ම මුදල් එකතු වේ!', 'Both tills are filling up!'), rounds: [
      saved(L('රෝස', 'pink'), 4), saved(L('නිල්', 'blue'), 4), saved(L('රෝස', 'pink'), 10), saved(L('නිල්', 'blue'), 10), saved(L('රෝස', 'pink'), 20), saved(L('නිල්', 'blue'), 20), reach(L('නිල්', 'blue')), reach(L('රෝස', 'pink')),
    ],
  },
  {
    id: '2', page: pageBefore('165'), label: L('ගුණාකාර', 'Multiples'), start: L('සංඛ්‍යාවක ගුණාකාරයක්, එම සංඛ්‍යාවෙන් ඉතිරියක් නොමැති ව බෙදේ', 'A multiple of a number is divisible by that number without a remainder'), title: L('ගුණාකාර සොයා ගෙන ඇත!', 'You found the multiples!'), rounds: [
      { question: one(pick(L('5 × 12 = 60. ඒ අනුව, 60 කුමන සංඛ්‍යා දෙකෙහි ගුණාකාරයක් ද?', '5 × 12 = 60. So, 60 is a multiple of which numbers?'), [5, 7, 12, 50], (d) => divides(d, 60), L('60 ලැබී ඇත්තේ කුමන සංඛ්‍යා දෙක ගුණ කිරීමෙන් ද?', 'Which two numbers were multiplied to get 60?'), L('නිවැරදියි! 60, 5හි ද 12හි ද ගුණාකාරයකි', 'Correct! 60 is a multiple of 5 as well as 12'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '60' }) },
      picking(pick(L('3හි ගුණාකාර 5ක් තෝරන්න', 'Choose five multiples of 3'), [3, 5, 6, 8, 9, 12, 14, 15], (n) => divides(3, n), L('3 බැගින් ගණන් කරන්න: 3, 6, 9…', 'Count in threes: 3, 6, 9…'), L('නිවැරදියි! 3, 6, 9, 12, 15', 'Correct! 3, 6, 9, 12, 15'))),
      { question: one(pad(L('100ට අඩු, 3හි විශාල ම ගුණාකාරය කීය ද?', 'What is the largest multiple of 3 less than 100?'), '3 × ? →', 99, L('3 × 30 = 90. එතැන් සිට 3 බැගින් ඉදිරියට ගණන් කරන්න', '3 × 30 = 90. Go on in threes from there'), L('නිවැරදියි! 3 × 33 = 99', 'Correct! 3 × 33 = 99'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 99, rows: s.solved ? 3 : undefined }) },
      { question: one(choose(L('80, 3හි ගුණාකාරයක් ද?', 'Is 80 a multiple of 3 or not?'), [L('ඔව්', 'Yes'), L('නැත', 'No')], L('නැත', 'No'), L('3 × 26 = 78. 80 ලබා ගැනීමට තවත් කීයක් එකතු කළ යුතු ද?', '3 × 26 = 78. How many more to make 80?'), L('නිවැරදියි! 80, 3න් බෙදූ විට 2ක් ඉතිරි වේ', 'Correct! When 80 is divided by 3, the remainder is 2'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 80, rows: s.solved ? 3 : undefined, sign: '80' }) },
      { question: one(pick(L('48, පහත කුමන සංඛ්‍යාවල ගුණාකාරයක් ද? එම සංඛ්‍යා සියල්ල තෝරන්න', '48 is a multiple of which of these numbers?'), [2, 3, 4, 5, 6, 8, 9, 12, 16, 18, 24], (d) => divides(d, 48), L('48, එම සංඛ්‍යාවෙන් ඉතිරියක් නොමැති ව බෙදිය යුතු ය', '48 must be divisible by the number without a remainder'), L('ඉතා හොඳයි! 2, 3, 4, 6, 8, 12, 16, 24', 'Excellent! 2, 3, 4, 6, 8, 12, 16, 24'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 48, rows: Number(s.chosen.at(-1) ?? 0) || undefined, sign: '48' }) },
    ],
  },
  {
    id: '3', page: pageBefore('166'), label: L('පාසල් උපකරණ බෙදමු', 'Share school equipment'), start: L('ගංවතුරෙන් අවතැන් වූ ළමයින් 25 දෙනෙකු අතර සමව බෙදමු', 'Share equally among 25 children displaced due to flood'), title: L('සියලු දෙනාට ම සමාන ව ලැබී ඇත!', 'Everyone received an equal share!'), rounds: [
      ...GIFTS.map(([name, n, what]): Round => ({
        question: one(pad(L(`${name} ${n}ක් ළමයින් 25 දෙනෙකු අතර සමව බෙදන විට, එක් ළමයෙකුට ලැබෙන ගණන කීය ද?`, `${n} ${name} for 25 children. How many does each child receive?`), `${n} ÷ 25 =`, n / 25, '25 × 2 = 50, 25 × 4 = 100', L(`නිවැරදියි! 25 × ${n / 25} = ${n}`, `Correct! 25 × ${n / 25} = ${n}`))), show: (s) => ({ kind: 'heap', thing: what, n, plates: s.solved ? 25 : undefined, sign: String(n) }),
      })),
      picking(pick(L('25හි ගුණාකාර 5ක් තෝරන්න', 'Choose five multiples of 25'), [25, 40, 50, 100, 110, 150, 375], (n) => divides(25, n), L('ඔබ බෙදූ උපකරණ ගණන් සිහිපත් කරන්න', 'Remember the numbers of items you just shared?'), L('නිවැරදියි! 25, 50, 100, 150, 375', 'Correct! 25, 50, 100, 150, 375'))),
    ],
  },
  {
    id: '4', page: pageBefore('166-167'), label: L('ගුණන වගුවේ රටා', 'Multiplication table patterns'), start: L('දෙකෙහි ම ගුණාකාර සොයමු', 'What are the multiples of both numbers?'), title: L('වගුවේ රහස් සොයා ගෙන ඇත!', 'You found the secrets of the table!'), rounds: [
      common([2, 3], [4, 6, 9, 12, 15, 18, 20, 24], 6, [5, 6, 9]), common([2, 4], [4, 6, 8, 10, 12, 16, 18, 20], 4, [2, 4, 8]), common([2, 3, 4], [6, 12, 18, 20, 24, 30, 36, 48], 12, [6, 9, 12]),
    ],
  },
  {
    id: '5', page: pageBefore('167-168'), label: L('සැරසිලි බල්බ', 'Decoration bulbs'), start: L('තත්පර 15ක් තුළ එක් එක් පාට බල්බය දැල්වෙන තත්පර සොයමු', 'In which of the 15 seconds does each colour light up?'), title: L('බල්බ වැල දැල්වී ඇත!', 'The string of bulbs is lit!'), rounds: [
      ...LIGHTS.map(({ name, every }, i): Round => ({
        question: {
          text: L(`${name} බල්බය තත්පර ${every}කට වරක්`, `The ${name} bulb: every ${every} seconds`), steps: [
            pick(L(`${name} පාට බල්බය තත්පර ${every}කට වරක් දැල්වේ. එය දැල්වෙන තත්පර සියල්ල තෝරන්න`, `The ${name} bulb lights up every ${every} seconds. Choose those seconds`), SECONDS, (n) => divides(every, n), L(`${every} බැගින් ගණන් කරන්න`, `Count in lots of ${every}`), L(`නිවැරදියි! ${SECONDS.filter((n) => divides(every, n)).join(', ')}`, `Correct! ${SECONDS.filter((n) => divides(every, n)).join(', ')}`)),
          ],
        },
        show: (s) => lamps(i + (s.solved ? 1 : 0), s.chosen),
      })),
      { question: one(pad(L('බල්බ 4 ම එකවර දැල්වෙන්නේ කීවන තත්පරයේ ද?', 'In which second do all 4 bulbs light up at the same time?'), L('තත්පර', 'Second'), 12, L('පාට 4 ම ඇති තීරුව සොයන්න', 'Find the column with all 4 colours'), L('ඉතා හොඳයි! 12, මෙම සංඛ්‍යා හතරෙහි ම ගුණාකාරයකි', 'Excellent! 12 is a multiple of all four'))), show: () => lamps(4) },
    ],
  },
]

/* ---- Dividing by 2, 5 and 10, pp. 169-175 ---- */
const PILES: [string, Thing, number][] = [[L('වම්බටු', 'brinjals'), 'brinjal', 19], [L('ටොෆි', 'toffees'), 'toffee', 15], [L('පොත්', 'books'), 'book', 6], [L('පෑන්', 'pens'), 'pen', 10], [L('අඹ', 'mangoes'), 'mango', 18], [L('අයිස්ක්‍රීම්', 'ice creams'), 'icecream', 13], [L('මාළු', 'fish'), 'fish', 17], [L('මල්', 'flowers'), 'flower', 12], [L('කැරට්', 'carrots'), 'carrot', 14], [L('කුරුම්බා', 'coconuts'), 'coconut', 11]]
/** Through the left gate if `d` divides it. */
const gate = (n: number, d: number, [left, right]: [string, string], text: string, hint: string, signs: [string, string] = [`÷ ${d}`, '…'], tail = 1): Round => {
  const fits = divides(d, n)
  return {
    question: one(choose(text, [left, right], fits ? left : right, hint, L(`නිවැරදියි! ${tail === 1 ? `අවසන් ඉලක්කම ${n % 10} වේ` : `අග ඉලක්කම් දෙක ${String(n % 100).padStart(2, '0')} වේ`}`, `Correct! ${tail === 1 ? `The last digit is ${n % 10}` : `The last two digits are ${String(n % 100).padStart(2, '0')}`}`))),
    show: (s) => ({ kind: 'card', number: String(n), tail, gates: { left: signs[0], right: signs[1], gone: s.solved ? (fits ? 'left' : 'right') : undefined } }),
  }
}
const EVEN = L('එකස්ථානයේ ඉලක්කම බලන්න. එය 0, 2, 4, 6 හෝ 8 නම් සංඛ්‍යාව 2න් බෙදේ', 'Look at the digit at the ones place. If it is 0, 2, 4, 6 or 8, the number is divisible by 2')
const FIVE = L('සංඛ්‍යාවක් 5න් බෙදෙන්නේ එකස්ථානයේ ඉලක්කම 0 හෝ 5 නම් පමණි', 'Only a number with 0 or 5 at the ones place is divisible by 5')
const NONE = L('එකකින්වත් නොබෙදේ', 'None of them')
const by = (n: number, ds: number[], hint: string, tail: number, notes = false): Step & { show: Round['show'] } => {
  const right = ds.filter((d) => divides(d, n)).map((d) => L(`${d}න්`, `by ${d}`))
  return { ask: L(`${spaced(n)}, ඉතිරියක් නොමැති ව බෙදෙන්නේ පහත කුමන සංඛ්‍යාවලින් ද?`, `By which numbers is ${spaced(n)} divisible without a remainder?`), pick: [...ds.map((d) => L(`${d}න්`, `by ${d}`)), NONE], right: right.length ? right : [NONE], hint, praise: right.length ? L(`නිවැරදියි! ${right.join(', ')} බෙදේ`, `Correct! It is divisible ${right.join(' and ')}`) : L('නිවැරදියි! එකකින්වත් නොබෙදේ', 'Correct! It is not divisible by any of them'), show: { kind: 'card', number: String(n), tail, notes: notes ? working(n) : [] } }
}
const byRound = (n: number, ds: number[], hint: string): Round => { const { show, ...step } = by(n, ds, hint, 1); return { question: one(step), show } }
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const TWOS: Level[] = [
  {
    id: '1', page: pageBefore('169-171'), label: L('දෙකේ ගොඩවල්', 'Groups of two'), start: L('දෙක බැගින් වෙන් කර බලමු', 'Let us put them together in twos'), title: L('2න් බෙදීමේ රහස සොයා ගෙන ඇත!', 'You found the secret of dividing by 2!'), rounds: [
      ...PILES.map(([name, what, n]): Round => ({
        question: one(choose(L(`${name} ${n}ක්, 2න් බෙදූ විට කුමක් සිදු වේ ද?`, `There are ${n} ${name}. What happens when we divide them by 2?`), [YES, NO], divides(2, n) ? YES : NO, L(`${n} තුළ 2 ඒවා කීයක් තිබේ ද? එකක් තනි ව ඉතිරි වේ ද?`, `How many twos are there in ${n}? Is one left alone?`), divides(2, n) ? L(`නිවැරදියි! යුගල ${n / 2}කි. ඉතිරියක් නැත`, `Correct! ${n / 2} pairs, nothing remaining`) : L(`නිවැරදියි! යුගල ${(n - 1) / 2}කි. 1ක් තනි ව ඉතිරි වේ`, `Correct! ${(n - 1) / 2} pairs, and 1 is left alone`))),
        show: (s) => ({ kind: 'heap', thing: what, n, rows: s.solved ? 2 : undefined, sign: String(n) }),
      })),
      picking(pick(L('2න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තිබිය හැකි ඉලක්කම් සියල්ල තෝරන්න', 'Which digits can be at the ones place of the numbers divisible by 2?'), DIGITS, (d) => divides(2, d), L('6, 10, 18, 12, 14 යන සංඛ්‍යා 2න් බෙදිණි. ඒවායේ අවසන් ඉලක්කම් බලන්න', '6, 10, 18, 12 and 14 were divisible. Look at their last digits'), L('ඉතා හොඳයි! 0, 2, 4, 6, 8', 'Excellent! 0, 2, 4, 6, 8'))),
    ],
  },
  {
    id: '2', page: pageBefore('173-174'), label: L('ක්‍රීඩකයන් පෙළගස්වමු', 'Position the players'), start: L('2න් බෙදෙන අංක සහිත ක්‍රීඩකයෝ ක්‍රීඩාගාරයට ද, අනෙක් ක්‍රීඩකයෝ ක්‍රීඩා පිටියට ද යති', 'Numbers divisible by two go to the stadium, the others go to the playground'), title: L('ක්‍රීඩකයෝ සූදානම් ය!', 'The players are ready!'), rounds: [1253, 1000, 1179, 7514, 125, 348, 912, 777, 1176].map((n) => gate(n, 2, [L('ක්‍රීඩාගාරයට', 'To the stadium'), L('ක්‍රීඩා පිටියට', 'To the playground')], L(`අංක ${spaced(n)} දරන ක්‍රීඩකයා යා යුත්තේ කොතැනට ද?`, `Where does player number ${spaced(n)} go?`), EVEN)),
  },
  {
    id: '3', page: pageBefore('174-175'), label: L('සාමාජික අංක', 'Membership numbers'), start: L('2න් බෙදෙන අංක ගැහැණු ළමයින්ට ද, අනෙක් අංක පිරිමි ළමයින්ට ද හිමි ය', 'Numbers divisible by 2 are for girls, the others are for boys'), title: L('සියලු දෙනා ම නිවැරදි කණ්ඩායම්වල සිටිති!', 'Everyone is in their own group!'), rounds: [
      ...[25248, 32585, 12973, 14951, 72506, 32624, 10272, 12926, 30500, 17163, 20007, 13254].map((n) => gate(n, 2, [L('ගැහැණු කණ්ඩායම', 'Girls group'), L('පිරිමි කණ්ඩායම', 'Boys group')], L(`සාමාජික අංකය ${spaced(n)} වේ. එම අංකය අයත් වන්නේ කුමන කණ්ඩායමට ද?`, `Membership number ${spaced(n)}. Which group is it?`), EVEN)),
      {
        question: {
          text: L('නාමල්ගේ ජයග්‍රහණය', 'Namal\'s first prize'), steps: [
            pad(L('නාමල්ට ලොතරැයියකින් රු. 16 536 000ක් හිමි විය. ඉන් රු. 8 900 000ක් වෙන් කරන ලදි. ඉතිරි මුදල කීය ද?', 'Namal won Rs. 16 536 000 in a lottery. Rs. 8 900 000 was set aside. How much is remaining?'), L('රු.', 'Rs.'), 7636000, '16 536 000 − 8 900 000', L('නිවැරදියි! රු. 7 636 000', 'Correct! Rs. 7 636 000')),
            choose(L('එම ඉතිරි මුදල දරුවන් දෙදෙනා අතර සමව බෙදිය හැකි ද?', 'Can the remaining amount be shared equally between the two children?'), [L('හැකි ය', 'Yes, it can'), L('නොහැකි ය', 'No, it cannot')], L('හැකි ය', 'Yes, it can'), EVEN, L('නිවැරදියි! එකස්ථානයේ 0 ඇති බැවින් එය 2න් බෙදේ', 'Correct! There is 0 at the ones place, so it is divisible by 2')),
          ],
        },
        show: (s) => ({ kind: 'card', number: s.step ? '7636000' : '16536000', tail: s.step ? 1 : undefined }),
      },
    ],
  },
  {
    id: '4', page: pageBefore('172-175'), label: L('5න් බෙදමු', 'Divide by 5'), start: L('අවසන් ඉලක්කම කෙරෙහි අවධානය යොමු කරන්න', 'Keep an eye on the last digit'), title: L('5හි රහස සොයා ගෙන ඇත!', 'You found the secret of 5!'), rounds: [
      { question: one(pad(L('පොත් 145ක් ඇත. එක් තෑගි පාර්සලයකට පොත් 5 බැගින් දමනු ලැබේ. සෑදිය හැකි පාර්සල් ගණන කීය ද?', 'There are 145 books. 5 books go into one gift parcel. How many gift parcels can be prepared?'), '145 ÷ 5 =', 29, L('100 ÷ 5 = 20 සහ 45 ÷ 5 = 9', '100 ÷ 5 = 20 and 45 ÷ 5 = 9'), L('නිවැරදියි! ගනේෂ්ට සහ ඉසුරුට පාර්සල් 29ක් සෑදිය හැකි ය', 'Correct! Ganesh and Isuru can prepare 29 gift parcels'))), show: (s) => ({ kind: 'heap', thing: 'book', n: 145, plates: s.solved ? 29 : undefined, sign: '145' }) },
      ...[20, 35, 85, 90, 42, 54, 87].map((n) => gate(n, 5, [YES, NO], L(`${n}, 5න් බෙදූ විට කුමක් සිදු වේ ද?`, `What happens when ${n} is divided by 5?`), L('5 බැගින් ගණන් කරන්න: 5, 10, 15, 20…', 'Count in fives: 5, 10, 15, 20…'))),
      picking(pick(L('5න් බෙදෙන සංඛ්‍යාවල එකස්ථානයේ තිබිය හැකි ඉලක්කම් සියල්ල තෝරන්න', 'Which digits are at the ones place of the numbers divisible by 5?'), DIGITS, (d) => divides(5, d), L('20, 35, 85, 90 යන සංඛ්‍යා 5න් බෙදිණි', '20, 35, 85 and 90 were divisible'), L('ඉතා හොඳයි! 0 හෝ 5', 'Excellent! 0 or 5'))),
      ...[95, 107, 540, 1224, 3030].map((n) => gate(n, 5, [YES, NO], L(`${spaced(n)}, 5න් බෙදූ විට කුමක් සිදු වේ ද?`, `What happens when ${spaced(n)} is divided by 5?`), FIVE)),
    ],
  },
  {
    id: '5', page: pageBefore('173, 175'), label: L('2න්, 5න්, 10න්', 'By 2, 5 and 10'), start: L('2න්, 5න් සහ 10න් බෙදේ දැයි අවසන් ඉලක්කමෙන් ම සොයා ගත හැකි ය', 'The last digit alone tells you about all three'), title: L('2, 5 සහ 10හි රහස් සොයා ගෙන ඇත!', 'You know all about 2, 5 and 10!'), rounds: [
      { question: one(pad(L('10, 20, 30 … 100. 10හි ගුණාකාර සියල්ලේ ම එකස්ථානයේ ඇති ඉලක්කම කීය ද?', '10, 20, 30 … 100. What is the digit at the ones place of all the multiples of 10?'), L('ඉලක්කම', 'Digit'), 0, L('අවසන් ඉලක්කම බලන්න', 'Look at the last digit'), L('නිවැරදියි! එකස්ථානයේ 0 ඇති සංඛ්‍යාවක් 10න් බෙදේ', 'Correct! If it is 0, the number is divisible by 10'))), show: { kind: 'card', number: '100', tail: 1 } },
      ...[425, 3010, 15267, 28244, 2343123].map((n) => byRound(n, [2, 5, 10], L('අවසන් ඉලක්කම 0 නම් තුනෙන් ම ද, 5 නම් 5න් ද, 2, 4, 6 හෝ 8 නම් 2න් ද බෙදේ', 'If it is 0, by all three. If it is 5, by 5. If it is 2, 4, 6 or 8, by 2'))),
      {
        question: {
          text: L('ගයාන්ගේ කැටයේ රු. 525ක් ඇත', 'Rs. 525 in Gayan\'s till'), steps: [
            choose(L('ගයාන්ගේ කැටයේ රු. 525ක් ඇත. ඒ සියල්ල එක ම වර්ගයේ කාසි ය. එම කාසි වර්ගය කුමක් ද?', 'Rs. 525 had been collected in Gayan\'s till, all in the same type of coins. What could that coin type be?'), [L('රු. 2', 'Rs. 2'), L('රු. 5', 'Rs. 5'), L('රු. 10', 'Rs. 10')], L('රු. 5', 'Rs. 5'), L('525හි අවසන් ඉලක්කම 5 වේ', 'The last digit of 525 is 5'), L('නිවැරදියි! 525 බෙදෙන්නේ 5න් පමණි', 'Correct! It is divisible only by 5')),
            pad(L('කැටයේ ඇති රු. 5 කාසි ගණන කීය ද?', 'How many Rs. 5 coins were there?'), '525 ÷ 5 =', 105, L('500 ÷ 5 = 100 සහ 25 ÷ 5 = 5', '500 ÷ 5 = 100 and 25 ÷ 5 = 5'), L('ඉතා හොඳයි! කාසි 105කි', 'Excellent! 105 coins')),
          ],
        },
        show: { kind: 'card', number: '525', tail: 1 },
      },
      picking(pick(L('10න් බෙදෙන සියලු සංඛ්‍යා, පහත කුමන සංඛ්‍යාවලින් ද බෙදේ ද?', 'The numbers divisible by 10 are also divisible by which other numbers?'), [2, 3, 4, 5, 7], (d) => divides(d, 10), L('10, 20, 30 යන සෑම සංඛ්‍යාවක් ම එම සංඛ්‍යාවෙන් බෙදිය යුතු ය', '10, 20, 30… every one of them must be divisible'), L('නිවැරදියි! 2න් සහ 5න්', 'Correct! By 2 and 5'))),
    ],
  },
]

/* ---- Dividing by 3 and 9, pp. 176-179 ---- */
const index = (n: number): Step => pad(L(`${spaced(n)}හි ඉලක්කම් දර්ශකය කීය ද? එහි ඉලක්කම් සියල්ල එකතු කරන්න`, `What is the digital index of ${spaced(n)}? Add all the digits`), `${digitsOf(n).join(' + ')} →`, indexOf(n), L('තනි ඉලක්කමක් ලැබෙන තෙක් ඉලක්කම් එකතු කරන්න', 'Keep adding until you get a single digit'), L(`නිවැරදියි! ඉලක්කම් දර්ශකය ${indexOf(n)} වේ`, `Correct! The digital index is ${indexOf(n)}`))
const byIndex = (n: number, d: 3 | 9): Round => ({
  question: {
    text: L(`${spaced(n)}, ${d}න් බෙදේ ද?`, `Is ${spaced(n)} divisible by ${d}?`), steps: [index(n), choose(L(`ඉලක්කම් දර්ශකය ${indexOf(n)} වේ. ${spaced(n)}, ${d}න් බෙදේ ද?`, `The digital index is ${indexOf(n)}. Is ${spaced(n)} divisible by ${d}?`), [YES, NO], divides(d, n) ? YES : NO, d === 3 ? L('ඉලක්කම් දර්ශකය 3, 6 හෝ 9 නම් සංඛ්‍යාව 3න් බෙදේ', 'If the digital index is 3, 6 or 9, the number is divisible by 3') : L('සංඛ්‍යාවක් 9න් බෙදෙන්නේ ඉලක්කම් දර්ශකය 9 නම් පමණි', 'Only a number with the digital index 9 is divisible by 9'), divides(d, n) ? L(`නිවැරදියි! ${spaced(n)} ÷ ${d} = ${spaced(n / d)}`, `Correct! ${spaced(n)} ÷ ${d} = ${spaced(n / d)}`) : L('නිවැරදියි! බෙදූ විට ඉතිරියක් ඇත', 'Correct! There is a remainder'))],
  },
  show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }),
})
const claim = (text: string, true_: boolean, hint: string, praise: string, number: string): Round => ({ question: one(choose(text, [L('නිවැරදි ය', 'True'), L('වැරදි ය', 'False')], true_ ? L('නිවැරදි ය', 'True') : L('වැරදි ය', 'False'), hint, praise)), show: (s) => ({ kind: 'card', number, notes: s.solved ? working(Number(number)) : [] }) })
const TRIPLES = [256, 132, 4805, 1916, 25245, 1260, 2034]
export const THREES: Level[] = [
  {
    id: '1', page: pageBefore('176-177'), label: L('වාසනා අංකය', 'Lucky number'), start: L('ඉලක්කම් සියල්ල එකතු කරමු', 'Let us add all the digits'), title: L('3හි රහස සොයා ගෙන ඇත!', 'You found the secret of 3!'), rounds: [
      {
        question: {
          text: L('උපන් දිනය 2012-05-14', 'Birthday: 2012.05.14'), steps: [
            pad(L('උපන් දිනය 2012-05-14 වේ. එහි ඇති ඉලක්කම් සියල්ලේ එකතුව කීය ද?', 'Birthday: 2012.05.14. Add all the digits'), '2+0+1+2+0+5+1+4 =', 15, L('ඉලක්කම් එකින් එක එකතු කරන්න', 'Add them one by one'), L('නිවැරදියි! 15. එහි තවමත් ඉලක්කම් දෙකක් ඇත', 'Correct! 15. It still has two digits')),
            pad(L('තනි ඉලක්කමක් ලැබෙන සේ, 15හි ඉලක්කම් දෙක නැවත එකතු කරන්න', 'Add again until you get a single digit'), '1 + 5 =', 6, L('1ට 5ක් එකතු කරන්න', '1 and 5 more'), L('ඉතා හොඳයි! වාසනා අංකය 6 වේ. එය ඉලක්කම් දර්ශකය ලෙස හැඳින්වේ', 'Excellent! The lucky number is 6. We call it the digital index')),
          ],
        },
        show: (s) => ({ kind: 'card', number: '20120514', notes: ['2+0+1+2+0+5+1+4 = 15', '1+5 = 6'].slice(0, s.step) }),
      },
      ...L([21, 25, 132, 405, 753, 2033], [21, 25, 132, 753, 2033]).map((n) => byIndex(n, 3)),
      picking(pick(L('3න් බෙදෙන සංඛ්‍යාවක ඉලක්කම් දර්ශකයට තිබිය හැකි අගයන් සියල්ල තෝරන්න', 'Which digital indexes can the numbers divisible by 3 have?'), [1, 2, 3, 4, 5, 6, 7, 8, 9], (d) => divides(3, d), L('21, 132, 405, 753 යන සංඛ්‍යාවල ඉලක්කම් දර්ශක බලන්න', 'Look at the digital indexes of 21, 132 and 753'), L('ඉතා හොඳයි! 3, 6 හෝ 9', 'Excellent! 3, 6 or 9'))),
    ],
  },
  { id: '2', page: pageBefore('177'), label: L('9න් බෙදමු', 'Divide by 9'), start: L('ඉලක්කම් දර්ශකය 9 වේ දැයි බලමු', 'Let us see whether the digital index is 9'), title: L('9හි රහස සොයා ගෙන ඇත!', 'You found the secret of 9!'), rounds: [27, 34, 149, 243, 7218].map((n) => byIndex(n, 9)) },
  {
    id: '3', page: pageBefore('178'), label: L('3න් ද, 9න් ද?', 'By 3? By 9?'), start: L('පළමුව ඉලක්කම් දර්ශකය සොයා, ඉන්පසු තීරණය කරන්න', 'First the digital index, then decide'), title: L('3න් සහ 9න් බෙදෙන සංඛ්‍යා වෙන් කර හඳුනා ගෙන ඇත!', 'You can tell 3 and 9 apart!'), rounds: [2526, 17500, 19188, 72242, 151608].map((n): Round => {
      const { show: _, ...step } = by(n, [3, 9], L('ඉලක්කම් දර්ශකය 3, 6 හෝ 9 නම් 3න් බෙදේ. 9 නම් 9න් ද බෙදේ', 'If it is 3, 6 or 9, by 3. If it is 9, by 9 as well'), 0)
      return { question: { text: step.ask!, steps: [index(n), step] }, show: (s) => ({ kind: 'card', number: String(n), notes: s.step ? working(n) : [] }) }
    }),
  },
  {
    id: '4', page: pageBefore('178-179'), label: L('රඹුටන් සහ ගුණාකාර', 'Rambutans and multiples'), start: L('බෙදීමකින් තොර ව පිළිතුර සොයමු', 'Let us tell without dividing'), title: L('ඉලක්කම් දර්ශකය පිළිබඳ ඔබ දක්ෂ ය!', 'Master of the digital index!'), rounds: [
      { question: one(choose(L('නිපුන් සතු රඹුටන් ගෙඩි 156කි. ඒවා තිදෙනෙකු අතර සමව බෙදිය හැකි ද?', 'Nipun has 156 rambutans. Can this amount be divided equally among 3 people?'), [L('හැකි ය', 'Yes, it can'), L('නොහැකි ය', 'No, it cannot')], L('හැකි ය', 'Yes, it can'), '1 + 5 + 6 = 12, 1 + 2 = 3', L('නිවැරදියි! ඉලක්කම් දර්ශකය 3 වේ', 'Correct! The digital index is 3'))), show: (s) => (s.solved ? { kind: 'heap', thing: 'rambutan', n: 156, plates: 3, sign: '156' } : { kind: 'card', number: '156' }) },
      { question: one(choose(L('ප්‍රාථමික පාසල් 9ක් සඳහා රු. 752 400ක් ලැබිණි. එම මුදල පාසල් 9 අතර සමව බෙදිය හැකි ද?', 'A donation of Rs. 752 400 is received for 9 primary schools. Can it be equally divided among the 9 schools?'), [L('හැකි ය', 'Yes, it can'), L('නොහැකි ය', 'No, it cannot')], L('හැකි ය', 'Yes, it can'), '7 + 5 + 2 + 4 + 0 + 0 = 18', L('නිවැරදියි! ඉලක්කම් දර්ශකය 9 වේ. එක් පාසලකට රු. 83 600ක් ලැබේ', 'Correct! The digital index is 9. Rs. 83 600 for each school'))), show: (s) => ({ kind: 'card', number: '752400', notes: s.solved ? working(752400) : [] }) },
      picking(pick(L('පහත සංඛ්‍යා අතරින් 3හි ගුණාකාර සියල්ල තෝරන්න', 'Choose the multiples of 3'), TRIPLES, (n) => divides(3, n), L('ඉලක්කම් දර්ශකය 3, 6 හෝ 9 විය යුතු ය', 'The digital index must be 3, 6 or 9'), L('නිවැරදියි! 132, 25245, 1260, 2034', 'Correct! 132, 25245, 1260, 2034'))),
      picking(pick(L('පහත සංඛ්‍යා අතරින් 9හි ගුණාකාර සියල්ල තෝරන්න', 'Choose the multiples of 9'), TRIPLES, (n) => divides(9, n), L('ඉලක්කම් දර්ශකය 9 විය යුතු ය', 'The digital index must be 9'), L('නිවැරදියි! 25245, 1260, 2034', 'Correct! 25245, 1260, 2034'))),
      claim(L('එකස්ථානයේ ඉලක්කම 3, 6 හෝ 9 නම් එම සංඛ්‍යාව 3න් බෙදේ', 'Any number with 3, 6 or 9 in the ones place is divisible by 3'), false, L('13, 3න් බෙදා බලන්න', 'Try dividing 13'), L('නිවැරදියි! 13, 16, 19 යන සංඛ්‍යා 3න් නොබෙදේ', 'Correct! 13, 16 and 19 are not divisible'), '13'),
      claim(L('ඉලක්කම් දර්ශකය 9 වන සංඛ්‍යාවක් 9හි ගුණාකාරයකි', 'A number with the digital index 9 is a multiple of 9'), true, L('27 සහ 243 යන සංඛ්‍යා සිතා බලන්න', 'Remember 27 and 243?'), L('නිවැරදියි!', 'Correct!'), '243'),
      claim(L('9න් බෙදෙන සියලු සංඛ්‍යා 3න් ද බෙදේ', 'All the numbers that are divisible by 9 are divisible by 3'), true, L('9 = 3 × 3', '9 is 3 × 3'), L('නිවැරදියි! ඊට හේතුව 9, 3හි ගුණාකාරයක් වීම යි', 'Correct! Because 9 is a multiple of 3'), '27'),
      claim(L('3න් බෙදෙන සියලු සංඛ්‍යා 9න් ද බෙදේ', 'All the numbers that are divisible by 3 are divisible by 9'), false, L('21 යන සංඛ්‍යාව සිතා බලන්න', 'Think about 21'), L('නිවැරදියි! 21, 3න් බෙදුණ ද 9න් නොබෙදේ', 'Correct! 21 is divisible by 3, but not by 9'), '21'),
      claim(L('එකස්ථානයේ ඉලක්කම 9 නම් එම සංඛ්‍යාව 9න් බෙදේ', 'If the ones place digit of a number is 9, then that number is divisible by 9'), false, L('149 යන සංඛ්‍යාව සිතා බලන්න', 'Remember 149?'), L('නිවැරදියි! 149, 9න් නොබෙදේ', 'Correct! 149 was not divisible'), '149'),
    ],
  },
]

/* ---- Dividing by 4 and 6, pp. 180-184 ---- */
const PAIR = L('අග ඉලක්කම් දෙකෙන් සෑදෙන සංඛ්‍යාව 4න් බෙදේ දැයි බලන්න. එය 00 නම් ද බෙදේ', 'See whether the last two digits are divisible by 4. If they are 00, the number is divisible')
const fours = (n: number): Round => ({
  question: {
    text: L(`${spaced(n)}, 4න් බෙදේ ද?`, `Is ${spaced(n)} divisible by 4?`), steps: [
      pad(L(`${spaced(n)}හි අග ඉලක්කම් දෙකෙන් සෑදෙන සංඛ්‍යාව කීය ද?`, `${spaced(n)}: what number is formed by the last two digits?`), L('අග දෙක', 'Last two'), n % 100, L('දකුණු පස කෙළවරේ ඇති ඉලක්කම් දෙක බලන්න', 'The two digits at the right end'), L(`නිවැරදියි! ${String(n % 100).padStart(2, '0')}`, `Correct! ${String(n % 100).padStart(2, '0')}`)),
      choose(L(`අග ඉලක්කම් දෙක ${String(n % 100).padStart(2, '0')} වේ. ඒ අනුව ${spaced(n)}, 4න් බෙදේ ද?`, `Look at ${String(n % 100).padStart(2, '0')}. Is ${spaced(n)} divisible by 4?`), [YES, NO], divides(4, n) ? YES : NO, PAIR, divides(4, n) ? L(`නිවැරදියි! ${spaced(n)} ÷ 4 = ${spaced(n / 4)}`, `Correct! ${spaced(n)} ÷ 4 = ${spaced(n / 4)}`) : L('නිවැරදියි! බෙදූ විට ඉතිරියක් ඇත', 'Correct! There is a remainder')),
    ],
  },
  show: (s) => ({ kind: 'card', number: String(n), tail: s.step ? 2 : undefined, gates: { left: '÷ 4', right: '…', gone: s.solved ? (divides(4, n) ? 'left' : 'right') : undefined } }),
})
const SIX = L('2න් ද 3න් ද යන දෙකෙන් ම බෙදෙන සංඛ්‍යාවක් 6න් ද බෙදේ', 'The numbers that are divisible by both 2 and 3 are also divisible by 6')
const sixes = (n: number): Round => {
  const { show: _, ...step } = by(n, [2, 3], L('2න් බෙදේ දැයි එකස්ථානයේ ඉලක්කමෙන් ද, 3න් බෙදේ දැයි ඉලක්කම් දර්ශකයෙන් ද සොයන්න', 'The ones place tells you about 2, and the digital index tells you about 3'), 0)
  return {
    question: { text: L(`${spaced(n)}, 6න් බෙදේ ද?`, `Is ${spaced(n)} divisible by 6?`), steps: [step, choose(L(`ඒ අනුව ${spaced(n)}, 6න් බෙදේ ද?`, `So, is ${spaced(n)} divisible by 6?`), [YES, NO], divides(6, n) ? YES : NO, SIX, divides(6, n) ? L(`නිවැරදියි! ${spaced(n)} ÷ 6 = ${spaced(n / 6)}`, `Correct! ${spaced(n)} ÷ 6 = ${spaced(n / 6)}`) : L('නිවැරදියි! 6න් බෙදීමට නම් 2න් සහ 3න් යන දෙකෙන් ම බෙදිය යුතු ය', 'Correct! It must be divisible by both 2 and 3'))] },
    show: (s) => ({ kind: 'card', number: String(n), tail: 1, notes: s.step ? working(n).slice(-1) : [], gates: { left: '÷ 6', right: '…', gone: s.solved ? (divides(6, n) ? 'left' : 'right') : undefined } }),
  }
}
export const CIRCUIT = [45, 310, 222, 42, 131, 47, 83, 525, 215, 603, 918, 125, 410, 612, 75, 980, 444, 710, 44, 555, 36, 108, 663, 200]
export const SIXES: Level[] = [
  { id: '1', page: pageBefore('180-181'), label: L('අග ඉලක්කම් දෙක', 'The last two digits'), start: L('4න් බෙදේ දැයි සෙවීමට අග ඉලක්කම් දෙක බැලීම ප්‍රමාණවත් ය', 'The last two digits are enough to tell whether a number is divisible by 4'), title: L('4හි රහස සොයා ගෙන ඇත!', 'You found the secret of 4!'), rounds: [204, 2312, 39201, 24100, 18900, 432109, 1309418].map(fours) },
  {
    id: '2', page: pageBefore('183-184'), label: L('4න් බෙදමු', 'Divide by 4'), start: L('අග ඉලක්කම් දෙක පමණක් බලන්න', 'Look only at the last two digits'), title: L('4න් බෙදීමට ඔබ දක්ෂ ය!', 'You are good at dividing by 4!'), rounds: [
      ...[132, 450, 200, 383, 1524, 3444, 9996, 71032, 150002].map((n) => gate(n, 4, [YES, NO], L(`${spaced(n)}, 4න් බෙදූ විට කුමක් සිදු වේ ද?`, `What happens when ${spaced(n)} is divided by 4?`), PAIR, undefined, 2)),
      { question: one(choose(L('A සහ B අතරින් නිවැරදි ප්‍රකාශය තෝරන්න', 'Which student makes the correct statement?'), [L('A: 2න් බෙදෙන සියලු සංඛ්‍යා 4න් බෙදේ', 'A: All the numbers divisible by 2 are divisible by 4'), L('B: 4න් බෙදෙන සියලු සංඛ්‍යා 2න් බෙදේ', 'B: All the numbers divisible by 4 are divisible by 2')], L('B: 4න් බෙදෙන සියලු සංඛ්‍යා 2න් බෙදේ', 'B: All the numbers divisible by 4 are divisible by 2'), L('6 යන සංඛ්‍යාව සිතා බලන්න. එය 2න් බෙදේ. 4න් බෙදේ ද?', 'Think about 6. It is divisible by 2, but by 4?'), L('නිවැරදියි! ඊට හේතුව 4, 2හි ගුණාකාරයක් වීම යි', 'Correct! Because 4 is a multiple of 2'))), show: (s) => ({ kind: 'heap', thing: 'counter', n: 6, rows: 2, plates: undefined, sign: s.solved ? '6 = 2 × 3' : '6' }) },
      picking(pick(L('246_ යන සංඛ්‍යාව 4න් බෙදේ. හිස්තැනට යෙදිය හැකි ඉලක්කම් සියල්ල තෝරන්න', 'The number 246_ is divisible by 4. Which digits can be filled in the blank?'), DIGITS, (d) => divides(4, 2460 + d), L('60, 61, 62… අතරින් 4න් බෙදෙන සංඛ්‍යා මොනවා ද?', '60, 61, 62… Which of them are divisible by 4?'), L('ඉතා හොඳයි! 2460, 2464, 2468', 'Excellent! 2460, 2464, 2468'))),
    ],
  },
  { id: '3', page: pageBefore('181-182'), label: L('6න් බෙදමු', 'Divide by 6'), start: L('2න් සහ 3න් යන දෙකෙන් ම බෙදේ දැයි බැලිය යුතු ය', 'You have to look at both 2 and 3'), title: L('6හි රහස සොයා ගෙන ඇත!', 'You found the secret of 6!'), rounds: [154, 263, 201, 1032, 351, 2502, 14202, 3120, 720, 4246].map(sixes) },
  {
    id: '4', page: pageBefore('184'), label: L('බල්බ පරිපථය', 'Circuit of bulbs'), start: L('සිතා බලා සාදමු', 'Think and build'), title: L('පරිපථය දැල්වී ඇත!', 'The circuit is lit!'), rounds: [
      {
        question: one({ ask: L('3, 4, 5, 6 යන ඉලක්කම් එක් වරක් බැගින් යොදා, 6න් බෙදෙන ඉලක්කම් 4ක සංඛ්‍යාවක් සාදන්න', 'Use the digits 3, 4, 5, 6 once each and write a 4-digit number that is divisible by 6'), before: L('මගේ සංඛ්‍යාව', 'My number'), fits: (n) => divides(6, n) && [...String(n)].sort().join('') === '3456', hint: L('3 + 4 + 5 + 6 = 18 බැවින් එය 3න් බෙදේ. 2න් ද බෙදීමට නම් අවසන් ඉලක්කම කුමක් විය යුතු ද?', '3 + 4 + 5 + 6 = 18, so it is divisible by 3. To be divisible by 2 as well, which digits can be last?'), praise: L('ඉතා හොඳයි! එය 6න් බෙදේ', 'Excellent! It is divisible by 6') }),
        show: (s) => ({ kind: 'card', number: '3456', notes: s.solved ? ['3+4+5+6 = 18', '1+8 = 9'] : [] }),
      },
      {
        question: { text: L('4න් සහ 5න්', 'By 4 and 5'), steps: [
          pick(L('පහත සංඛ්‍යා අතරින් 4න් ද 5න් ද යන දෙකෙන් ම බෙදෙන සංඛ්‍යා සියල්ල තෝරන්න', 'Choose the numbers that are divisible by both 4 and 5'), [10, 20, 30, 40, 50, 60, 80, 90, 100], (n) => divides(20, n), L('අවසන් ඉලක්කම 0 වන, 4න් ද බෙදෙන සංඛ්‍යා සොයන්න', 'Those that end in 0 and are divisible by 4'), L('නිවැරදියි! 20, 40, 60, 80, 100', 'Correct! 20, 40, 60, 80, 100')),
          choose(L('ඔබ තේරූ සංඛ්‍යා සියල්ල, පහත කුමන සංඛ්‍යාවේ ගුණාකාර ද?', 'What is the special characteristic of these numbers?'), [L('20හි ගුණාකාර', 'Multiples of 20'), L('15හි ගුණාකාර', 'Multiples of 15'), L('9හි ගුණාකාර', 'Multiples of 9')], L('20හි ගුණාකාර', 'Multiples of 20'), L('ඔබ තේරූ අඩු ම සංඛ්‍යාව බලන්න', 'Look at the smallest one'), L('ඉතා හොඳයි! 4 × 5 = 20', 'Excellent! 4 × 5 = 20')),
        ] },
        show: choices([10, 20, 30, 40, 50, 60, 80, 90, 100]),
      },
      picking(pick(L('පරිපථයේ දැල්වෙන්නේ 6න් බෙදෙන සංඛ්‍යා සහිත බල්බ පමණි. එම සංඛ්‍යා සියල්ල තෝරන්න', 'The bulbs of the numbers divisible by 6 are lit. Choose them'), CIRCUIT, (n) => divides(6, n), L('පළමුව එය ඉරට්ට සංඛ්‍යාවක් දැයි බලන්න. ඉන්පසු ඉලක්කම් දර්ශකය බලන්න', 'Is it even? Then look at the digital index'), L('ඉතා හොඳයි! දැල්වෙන බල්බවලින් සෑදී ඇති හැඩය බලන්න', 'Excellent! Look at the figure formed by the bulbs'))),
    ],
  },
]

/* ---- Riddles, pp. 185-186 ---- */
const VENN = [1, 10, 30, 35, 12, 2, 15, 3, 60, 5, 6]
const SIDES = { left: L('5හි ගුණාකාරයක් පමණි', 'Only a multiple of 5'), right: L('30හි සාධකයක් පමණි', 'Only a factor of 30'), both: L('දෙකට ම අයත් ය', 'Belongs to both'), out: L('එකකටවත් අයත් නොවේ', 'Belongs to neither') }
export const sideOf = (n: number) => (divides(5, n) ? (divides(n, 30) ? 'both' : 'left') : divides(n, 30) ? 'right' : 'out')
export const RIDDLES: Level[] = [
  {
    id: '1', page: L('185-186', '184-185'), label: L('මම කවුරුන් ද?', 'Who am I?'), start: L('සාධක සහ ගුණාකාර යන දෙක ම භාවිත කරමු', 'Let us use both factors and multiples'), title: L('ප්‍රහේලිකා සියල්ල විසඳා ඇත!', 'You solved all the riddles!'), rounds: [
      picking(pick(L('පහත සංඛ්‍යා අතරින් 20හි ගුණාකාර සියල්ල තෝරන්න', 'Choose the multiples of 20'), [100, 5, 20, 150, 160, 10, 70, 80], (n) => divides(20, n), '20, 40, 60, 80…', L('නිවැරදියි! 100, 20, 160, 80', 'Correct! 100, 20, 160, 80'))),
      // p. 185 asks for the factors of 32, the English book (p. 184) for its multiples.
      { question: one(pick(L('පහත සංඛ්‍යා අතරින් 32හි සාධක සියල්ල තෝරන්න', 'Choose the multiples of 32'), [1, 12, 8, 2, 96, 16, 64, 32], L((d) => divides(d, 32), (n) => divides(32, n)), L('32හි සාධකයක් 32ට වඩා විශාල විය නොහැකි ය', 'A multiple of 32 cannot be smaller than 32'), L('නිවැරදියි! 1, 2, 8, 16, 32. තවත් සාධකයක් ඇත: 4', 'Correct! 96, 64, 32'))), show: L<Round['show']>((s) => ({ kind: 'heap', thing: 'counter', n: 32, rows: Number(s.chosen.at(-1) ?? 0) <= 32 ? Number(s.chosen.at(-1) ?? 0) || undefined : undefined, sign: '32' }), choices([1, 12, 8, 2, 96, 16, 64, 32])) },
      { question: one({ ask: L('මම 3හි ගුණාකාරයක් වෙමි. 60හි සාධකයක් වන ඔත්තේ සංඛ්‍යාවක් ද වෙමි. මම කවුරුන් ද?', 'I am a multiple of 3. Also, I am a factor of 60 and an odd number. Who am I?'), before: L('මම', 'I am'), fits: (n) => n === 3 || n === 15, hint: L('60හි සාධක: 1, 2, 3, 4, 5, 6, 10, 12, 15…', 'Factors of 60: 1, 2, 3, 4, 5, 6, 10, 12, 15…'), praise: L('ඉතා හොඳයි! 3 හෝ 15', 'Excellent! 3 or 15') }), show: (s) => ({ kind: 'heap', thing: 'counter', n: 60, rows: s.solved ? 3 : undefined, sign: '60' }) },
      { question: one(pad(L('පන්තියක සිසුන්, තිදෙනා බැගින් කණ්ඩායම් කළ විට ද, හත් දෙනා බැගින් කණ්ඩායම් කළ විට ද කිසිවෙකු ඉතිරි නොවිණි. සිසුන් ගණන 40ට අඩු ය. පන්තියේ සිසුන් ගණන කීය ද?', 'A class was divided into groups of three, and then into groups of seven. No student was left out. There are less than 40 students. How many are there?'), L('ළමයි', 'Students'), 21, L('සිසුන් ගණන 3හි ද 7හි ද ගුණාකාරයකි', 'It is a multiple of both 3 and 7'), L('නිවැරදියි! 3 × 7 = 21', 'Correct! 3 × 7 = 21'))), show: (s) => ({ kind: 'heap', thing: 'child', n: 21, rows: s.solved ? 3 : undefined }) },
      {
        question: { text: L('විවාහ උත්සවයකට අමුත්තෝ 91 දෙනෙක් පැමිණියහ', '91 guests at a wedding'), steps: [
          pad(L('විවාහ උත්සවයකට අමුත්තෝ 91 දෙනෙක් පැමිණියහ. සෑම මේසයක් වටා ම සමාන පිරිසක් අසුන් ගත්හ. මේස ගණන 8ට වැඩි ය, 91ට අඩු ය. මේස ගණන කීය ද?', '91 guests attended a wedding. The same number of guests were seated at each table. There are more than eight tables. How many tables were there?'), L('මේස', 'Tables'), 13, L('මේස ගණන 91හි සාධකයකි. 91හි සාධක: 1, 7, 13, 91', 'The number of tables is a factor of 91. Factors: 1, 7, 13, 91. With 91 tables, there would be only one person at each'), L('නිවැරදියි! මේස 13කි', 'Correct! 13 tables')),
          pad(L('එක් මේසයක් වටා අසුන් ගත් අමුත්තන් ගණන කීය ද?', 'How many people are seated at one table?'), '91 ÷ 13 =', 7, '13 × 7', L('ඉතා හොඳයි! එක් මේසයක් වටා අමුත්තෝ 7 දෙනෙක් අසුන් ගත්හ', 'Excellent! 7 people at each table')),
        ] }, show: (s) => ({ kind: 'heap', thing: 'child', n: 91, plates: s.step ? 13 : undefined }),
      },
      { question: one(pad(L('කිරිටොෆි 105ක් දරුවන් අතර සමව බෙදූ විට, එක් අයෙකුට ලැබුණු ගණන 20ත් 30ත් අතර විය. දරුවන් ගණන කීය ද?', 'Father shared 105 milk toffees equally among us children. Each received between 20 and 30. How many children are there in our family?'), L('දරුවෝ', 'Children'), 5, '105 ÷ 5 = 21, 105 ÷ 3 = 35', L('නිවැරදියි! දරුවන් 5 දෙනෙකුට 21 බැගිනි', 'Correct! 21 each for 5 children'))), show: (s) => ({ kind: 'heap', thing: 'toffee', n: 105, plates: s.solved ? 5 : undefined, sign: '105' }) },
      { question: one(pad(L('නිශාන් අඹ ගෙඩි 100ක් මිතුරන් අතර සමව බෙදූ විට 2ක් ඉතිරි විය. මිතුරන් ගණන 12ට අඩු ය. මිතුරන් ගණන කීය ද?', 'Nishan shared 100 mangoes equally among friends. Two mangoes were left. There are less than 12 friends. How many friends are there?'), L('මිතුරන්', 'Friends'), 7, L('100 − 2 = 98. 98හි සාධක සොයන්න. මිතුරන් 2 දෙනෙක් පමණක් නම් 2ක් ඉතිරි නොවේ', '100 − 2 = 98. Find the factors of 98. (With 2 friends, no mangoes would be left)'), L('ඉතා හොඳයි! 7 × 14 = 98', 'Excellent! 7 × 14 = 98'))), show: (s) => ({ kind: 'heap', thing: 'mango', n: 100, plates: s.solved ? 7 : undefined, sign: '100' }) },
    ],
  },
  {
    id: '2', page: '186', label: L('රවුම් දෙක', 'Two circles'), start: L('වම් රවුමට 5හි ගුණාකාර ද, දකුණු රවුමට 30හි සාධක ද අයත් වේ', 'The left circle is for multiples of 5, the right circle for factors of 30'), title: L('සෑම සංඛ්‍යාවක් ම නිවැරදි ස්ථානයේ ඇත!', 'Every number is in the correct place!'), rounds: VENN.map((n, i): Round => ({
      question: one(choose(L(`${n} අයත් වන්නේ කුමන කොටසට ද?`, `Where does ${n} belong?`), Object.values(SIDES), SIDES[sideOf(n)], L(`${n}, 5න් බෙදේ ද? 30, ${n}න් බෙදේ ද?`, `Is ${n} divisible by 5? Is 30 divisible by ${n}?`), L(`නිවැරදියි! ${n}`, `Correct! ${n}`))),
      show: (s) => ({ kind: 'venn', number: n, gone: s.solved ? sideOf(n) : null, before: VENN.slice(0, i).map((b) => ({ number: b, gone: sideOf(b) })) }),
    })),
  },
]
