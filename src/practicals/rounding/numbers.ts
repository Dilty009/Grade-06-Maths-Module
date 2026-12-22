import { L, pageBefore } from '../../lang'
import type { Question, Step } from '../question'

export type Unit = 10 | 100
/** Halfway goes up. */
export const rounded = (n: number, unit: Unit) => Math.floor(n / unit + 0.5) * unit
export const below = (n: number, unit: Unit) => Math.floor(n / unit) * unit
/** The digit that decides: ones for tens, tens for hundreds. */
export const decider = (n: number, unit: Unit) => Math.floor(n / (unit / 10)) % 10

/** What rolls on the hills: numbers on one hill between two multiples, or on both sides of one multiple. */
export interface Hill { unit: Unit; balls: number[]; around?: number }
export interface Round { hill: Hill; question: Question; /** Whether the two multiples are written from the start. */ open: boolean }
export interface RoundLevel { id: string; page: string; label: string; rounds: Round[] }

const PLACE = { 10: L('එකස්ථානයේ', 'ones place'), 100: L('දහස්ථානයේ', 'tens place') }
const KEPT = { 10: L('දහස්ථානය', 'tens-place digit'), 100: L('සියස්ථානය', 'hundreds-place digit') }
const ZERO = { 10: L('එකස්ථානයට 0 දාන්න', 'make the ones place 0'), 100: L('දහස්ථානයටයි එකස්ථානයටයි 0 දාන්න', 'make the tens and ones places 0') }
const SIDES = [L('5ට අඩුයි', 'Less than 5'), L('5ට සමානයි', 'Equal to 5'), L('5ට වැඩියි', 'Greater than 5')]

const rule = (n: number, unit: Unit) => (decider(n, unit) < 5
  ? L(`${PLACE[unit]} ඉලක්කම 5ට අඩුයි. ${KEPT[unit]} එහෙම ම තියලා ${ZERO[unit]}`, `The digit at the ${PLACE[unit]} is less than 5. Keep the ${KEPT[unit]} unchanged and ${ZERO[unit]}`)
  : L(`${PLACE[unit]} ඉලක්කම 5ට අඩු නැහැ. ${KEPT[unit]}ට 1ක් එකතු කරලා ${ZERO[unit]}`, `The digit at the ${PLACE[unit]} is 5 or more than 5. Add one to the ${KEPT[unit]} and ${ZERO[unit]}`))
const answer = (n: number, unit: Unit): Step => ({ before: `${n} →`, answer: rounded(n, unit), hint: rule(n, unit), praise: L(`හරි! ${n} ආසන්න ${unit}ට වටැයුවාම ${rounded(n, unit)}`, `Correct! When ${n} is rounded off to the nearest ${unit}, the value is ${rounded(n, unit)}`) })
const ask = (n: number, unit: Unit) => L(`${n}, ආසන්න ${unit}ට වටයමු`, `Round off ${n} to the nearest ${unit}`)

/** The three sentences of the textbook: the digit, how it compares with 5, the answer. */
export function guided(n: number, unit: Unit): Round {
  const digit = decider(n, unit)
  const side = SIDES[Math.sign(digit - 5) + 1]
  return {
    hill: { unit, balls: [n] }, open: true, question: {
      text: ask(n, unit), steps: [
        { ask: L(`${n}: ${PLACE[unit]} තියෙන ඉලක්කම කීයද?`, `${n}: what is the digit at the ${PLACE[unit]}?`), before: L('ඉලක්කම', 'Digit'), answer: digit, hint: unit === 10 ? L('දකුණු කෙළවරේ ම ඉලක්කම බලන්න', 'Look at the digit at the right end') : L('දකුණේ ඉඳන් දෙවෙනි ඉලක්කම බලන්න', 'Look at the second digit from the right'), praise: L(`හරි! ${digit}`, `Correct! ${digit}`) },
        { ask: L(`ඒ ${digit}, 5ට වඩා අඩුද වැඩිද?`, `Is ${digit} less than, greater than or equal to 5?`), options: SIDES, right: [side], hint: L(`${digit} සහ 5 සංඛ්‍යා රේඛාවේ හිතේ මවාගන්න`, `Think of ${digit} and 5 on a number line`), praise: L(`හරි! ${digit}, ${side}`, `Correct! ${digit} is ${side.toLowerCase()}`) },
        answer(n, unit),
      ],
    },
  }
}
const plain = (n: number, unit: Unit): Round => ({ hill: { unit, balls: [n] }, open: false, question: { text: ask(n, unit), steps: [answer(n, unit)] } })
const told = (text: string, n: number, unit: Unit, steps?: Step[]): Round => ({ hill: { unit, balls: [n] }, open: false, question: { text, steps: steps ?? [{ ...answer(n, unit), before: undefined }] } })
/** Which numbers round to `goal`? */
function range(text: string, goal: number, unit: Unit): Round {
  const [least, most] = [goal - unit / 2, goal + unit / 2 - 1]
  return {
    hill: { unit, around: goal, balls: unit === 10 ? Array.from({ length: 10 }, (_, i) => least + i) : [least, goal, most] }, open: true, question: {
      text, steps: [
        { ask: L(`${text} අඩු ම එක කීයද?`, `${text} What is the minimum?`), before: L('අවම', 'Minimum'), answer: least, hint: L(`${goal}ට කලින් කන්ද මුදුනේ සංඛ්‍යාව හොයන්න. හරි මැද තියෙන එකත් උඩට වටැයෙනවා`, `Find the number at the top of the hill before ${goal}. The middle value also goes up`), praise: L(`හරි! ${least}`, `Correct! ${least}`) },
        { ask: L(`${text} වැඩි ම එක කීයද?`, `${text} What is the maximum?`), before: L('උපරිම', 'Maximum'), answer: most, hint: L(`${goal + unit / 2} වටැයුවාම ${goal + unit}යි. ඊට එකක් අඩු කරන්න`, `${goal + unit / 2} is rounded off to ${goal + unit}. Take one less than that`), praise: L(`හරි! ${least} ඉඳන් ${most} වෙනකල් හැම එකක් ම ${goal} වෙනවා`, `Correct! Every number from ${least} to ${most} becomes ${goal}`) },
      ],
    },
  }
}

export const TENS: RoundLevel[] = [
  { id: '1', page: pageBefore('140-142'), label: L('ආසන්න 10ට, පියවරෙන් පියවර', 'To the nearest 10, step by step'), rounds: [34, 76, 95, 231, 529, 695, 765].map((n) => guided(n, 10)) },
  { id: '2', page: pageBefore('142'), label: L('ආසන්න 10ට', 'To the nearest 10'), rounds: [62, 37, 83, 25, 116, 239, 268, 451, 645, 995].map((n) => plain(n, 10)) },
  {
    id: '3', page: pageBefore('142-143'), label: L('ආසන්න 10ට', 'To the nearest 10'), rounds: [
      ...[236, 898, 151, 722].map((n) => plain(n, 10)),
      told(L('සිතික ළඟ ජිල් බෝල 12ක්, ලිතික ළඟ 16ක්. දෙන්නා ගාව ම තියෙන ගණන ආසන්න 10ට වටයමු', 'Sithika has 12 marbles and Lithika has 16 marbles. Round off the total number of marbles to the nearest 10'), 28, 10, [
        { before: '12 + 16 =', answer: 28, hint: L('දෙන්නාගේ බෝල එකතු කරන්න', 'Add the marbles of both'), praise: L('හරි! බෝල 28යි', 'Correct! 28 marbles') }, answer(28, 10),
      ]),
      told(L('බර්ගර් බනිස් ගෙඩියක මිල ආසන්න 10ට රු. 230යි. මිල රුපියල් 1කින් වැඩි වුණාම ආසන්න 10ට රු. 240යි', 'The price of a burger bun, rounded off to the nearest 10, is Rs. 230. It increased by one rupee, and now it is Rs. 240 to the nearest 10'), 235, 10, [
        { ask: L('බර්ගර් එකේ දැන් මිල කීයද? කලින් ආසන්න 10ට රු. 230යි, රුපියල් 1ක් වැඩි වුණාම රු. 240යි', 'What is the price of a burger bun now? To the nearest 10 it was Rs. 230, and after increasing by one rupee it is Rs. 240'), before: L('රු.', 'Rs.'), answer: 235, hint: L('240ට වටැයෙන අඩු ම සංඛ්‍යාව මොකක්ද?', 'Which is the smallest number that is rounded off to 240?'), praise: L('හරි! රු. 234 ඉඳන් රු. 235ට වැඩි වුණා', 'Correct! It increased from Rs. 234 to Rs. 235') },
      ]),
    ],
  },
  {
    id: '4', page: pageBefore('143, 149'), label: L('ආපස්සට හොයමු', 'Working backwards'), rounds: [
      range(L('ආසන්න 10ට වටැයුවාම 60 වෙන සංඛ්‍යා.', 'A number is rounded off to the nearest 10, and the value is 60.'), 60, 10),
      {
        hill: { unit: 10, around: 70, balls: [65, 66] }, open: true, question: {
          text: L('සුපුන් ළඟ මුදල ආසන්න 10ට රු. 70යි. රු. 2ක ටොපියක් ගත්තාම ඉතිරිය ආසන්න 10ට රු. 60යි', 'Supun\'s money is Rs. 70 to the nearest 10. After buying a toffee for Rs. 2, the rest is Rs. 60 to the nearest 10'), steps: [
            { ask: L('සුපුන් ළඟ මුදල ආසන්න 10ට රු. 70යි. රු. 2ක් වියදම් කළාම රු. 60යි. තිබුණු මුදල වෙන්න පුළුවන් අඩු ම ගණන?', 'Supun\'s money is Rs. 70 to the nearest 10. After spending Rs. 2 it is Rs. 60. What is the least amount Supun can have?'), before: L('රු.', 'Rs.'), answer: 65, hint: L('70ට වටැයෙන අඩු ම සංඛ්‍යාව හොයන්න', 'Find the smallest number that is rounded off to 70'), praise: L('හරි! 65 − 2 = 63, ඒක 60ට වටැයෙනවා', 'Correct! 65 − 2 = 63, and that is rounded off to 60') },
            { ask: L('තිබුණු මුදල වෙන්න පුළුවන් වැඩි ම ගණන?', 'What is the greatest amount Supun can have?'), before: L('රු.', 'Rs.'), answer: 66, hint: L('2ක් අඩු කළාම 64ට වඩා වැඩි වෙන්න බැහැ', 'After taking away 2, it cannot be more than 64'), praise: L('හරි! 66 − 2 = 64. 67 නම් 65 ඉතුරුයි, ඒක 70ට යනවා', 'Correct! 66 − 2 = 64. With 67, 65 would be left, and that goes to 70') },
          ],
        },
      },
      range(L('ආසන්න 10ට වටැයුවාම 40 වෙන සංඛ්‍යා.', 'A number is rounded off to the nearest 10, and the value is 40.'), 40, 10),
      {
        hill: { unit: 10, around: 30, balls: [25, 26, 27] }, open: true, question: {
          text: L('කඩපු පොල් ගෙඩි ගණන ආසන්න 10ට 30යි. නොපැසුණු 3ක් අයින් කළාම ආසන්න 10ට 20යි', 'The number of coconuts plucked is 30 to the nearest 10. After throwing 3 away, it is 20 to the nearest 10'), steps: [
            { ask: L('පොල් ගෙඩි ගණන ආසන්න 10ට 30යි. 3ක් අයින් කළාම ආසන්න 10ට 20යි. තිබුණු ගණන වෙන්න පුළුවන් අඩු ම එක?', 'The number of coconuts plucked is 30 to the nearest 10. After throwing 3 away, it is 20. What is the least number that could have been plucked?'), before: L('පොල්', 'Coconuts'), answer: 25, hint: L('30ට වටැයෙන අඩු ම සංඛ්‍යාව හොයන්න', 'Find the smallest number that is rounded off to 30'), praise: L('හරි! 25 − 3 = 22', 'Correct! 25 − 3 = 22') },
            { ask: L('තිබුණු ගණන වෙන්න පුළුවන් වැඩි ම එක?', 'What is the greatest number that could have been plucked?'), before: L('පොල්', 'Coconuts'), answer: 27, hint: L('3ක් අඩු කළාම 24ට වඩා වැඩි වෙන්න බැහැ', 'After taking away 3, it cannot be more than 24'), praise: L('හරි! 27 − 3 = 24. උත්තර 3යි: 25, 26, 27', 'Correct! 27 − 3 = 24. There are three possible values: 25, 26, 27') },
          ],
        },
      },
    ],
  },
]

export const HUNDREDS: RoundLevel[] = [
  {
    id: '1', page: pageBefore('144-145'), label: L('රුපියල් 682', '682 rupees'), rounds: [{
      hill: { unit: 100, balls: [682] }, open: false, question: {
        text: L('පුතාගේ කැටේ රු. 682යි. ආසන්න ම සියයේ ගුණාකාරය බැංකුවට දාමු', 'The son has Rs. 682 in his till. Let us deposit the nearest multiple of 100 in the bank'), steps: [
          { ask: L('පුතාගේ කැටේ රු. 682යි. ඊට පහළින් ආසන්න ම සියයේ ගුණාකාරය කීයද?', 'The son has Rs. 682 in his till. What is the nearest lower multiple of 100?'), before: L('පහළ', 'Lower'), answer: 600, hint: L('100, 200, 300… 682 පහු කරන්න කලින් අන්තිම එක', '100, 200, 300… the last one before you pass 682'), praise: L('හරි! 600', 'Correct! 600') },
          { ask: L('682ට ඉහළින් ආසන්න ම සියයේ ගුණාකාරය කීයද?', 'What is the nearest upper multiple of 100 to 682?'), before: L('ඉහළ', 'Upper'), answer: 700, hint: L('600ට පස්සේ එන සියය', 'The hundred that comes after 600'), praise: L('හරි! 682 තියෙන්නේ 600යි 700යි අතර', 'Correct! 682 lies between 600 and 700') },
          { ask: L('600යි 700යි හරි මැද කීයද?', 'What is the middle value of 600 and 700?'), before: L('මැද', 'Middle value'), answer: 650, hint: L('600ට 100න් බාගයක් එකතු කරන්න', 'Add half of 100 to 600'), praise: L('හරි! කන්ද මුදුන 650', 'Correct! The top of the hill is 650') },
          { ask: L('682 තියෙන්නේ මැදට කොයි පැත්තේද?', 'On which side of the middle value is 682?'), options: [L('600 පැත්තේ', 'The side of 600'), L('700 පැත්තේ', 'The side of 700')], right: [L('700 පැත්තේ', 'The side of 700')], hint: L('682, 650ට වඩා වැඩිද අඩුද?', 'Is 682 greater than or less than 650?'), praise: L('හරි! 650 පහු කරලා', 'Correct! It is past 650') },
          { ...answer(682, 100), ask: L('එහෙනම් බැංකුවට දාන්නේ කීයක්ද?', 'So, how much should be deposited in the bank?'), before: L('රු.', 'Rs.'), praise: L('හරි! 682 ආසන්න 100ට වටැයුවාම 700', 'Correct! When 682 is rounded off to the nearest 100, the value is 700') },
        ],
      },
    }],
  },
  { id: '2', page: pageBefore('146-147'), label: L('ආසන්න 100ට, පියවරෙන් පියවර', 'To the nearest 100, step by step'), rounds: [349, 652, 995, 400].map((n) => guided(n, 100)) },
  { id: '3', page: pageBefore('147-148'), label: L('ආසන්න 100ට', 'To the nearest 100'), rounds: [467, 236, 350, 959, 641, 148, 367, 550, 839, 989].map((n) => plain(n, 100)) },
  {
    id: '4', page: pageBefore('148'), label: L('ආසන්න 100ට, කතා', 'To the nearest 100, stories'), rounds: [
      told(L('මහවැලි ගඟේ දිග 335 km. ඒක ආසන්න 100ට වටයමු', 'The length of the Mahaweli river is 335 km. Round off that length to the nearest 100'), 335, 100),
      told(L('සපත්තු කුට්ටමක මිල රු. 999යි. ඒක ආසන්න 100ට වටයමු', 'The marked price of a pair of shoes is Rs. 999. Round off its price to the nearest 100'), 999, 100),
      range(L('දෙහි ගෝනියක ගෙඩි ගණන ආසන්න 100ට 400යි.', 'The number of limes in a sack, rounded off to the nearest 100, is 400.'), 400, 100),
    ],
  },
]

/** p. 138: a straight road with three buildings, ten metres apart. */
export const PLACES = [L('පන්ති කාමරය', 'classroom'), L('ආපන ශාලාව', 'canteen'), L('පොත්හල', 'bookshop')]
export const WALKS = [12, 17, 15, 3]
export const nearest = (walked: number) => (walked % 10 === 5 ? [below(walked, 10), below(walked, 10) + 10] : [rounded(walked, 10)]).map((m) => PLACES[m / 10])
export const RAIN: Question[] = [
  ...WALKS.map((m): Question => ({
    text: L(`පන්ති කාමරයේ ඉඳන් ${m} m ගියාම වැස්සක්! ළඟ ම ගොඩනැගිල්ල මොකක්ද?`, `After walking ${m} m from the classroom, it started to rain! Which is the nearest building?`), steps: [{
      options: PLACES, right: nearest(m), hint: L(`${below(m, 10)} m තැනටයි ${below(m, 10) + 10} m තැනටයි දුර වෙන වෙන ම බලන්න`, `Compare the distance to ${below(m, 10)} m with the distance to ${below(m, 10) + 10} m`),
      praise: m % 10 === 5 ? L('හරි මැද! දෙපැත්තට ම 5 m. ගණිතයේදී නම් අපි ඉස්සරහට, 20ට යනවා', 'Right in the middle! 5 m to both sides. In mathematics we go forward, to 20') : L(`හරි! ${Math.abs(m - rounded(m, 10))} m විතරයි. ${m} → ${rounded(m, 10)}`, `Correct! Only ${Math.abs(m - rounded(m, 10))} m. ${m} → ${rounded(m, 10)}`),
    }],
  })),
  ...[17, 32, 45].map((n): Question => ({ text: L(`${n}ට ආසන්න ම 10 ගුණාකාරය කීයද?`, `What is the multiple of 10 nearest to ${n}?`), steps: [{ ...answer(n, 10), praise: L(`හරි! ${n} → ${rounded(n, 10)}`, `Correct! ${n} → ${rounded(n, 10)}`) }] })),
]
