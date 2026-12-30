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

const PLACE = { 10: L('එකස්ථානයේ', 'ones place'), 100: L('දහයස්ථානයේ', 'tens place') }
const KEPT = { 10: L('දහයස්ථානය', 'tens-place digit'), 100: L('සියස්ථානය', 'hundreds-place digit') }
const ZERO = { 10: L('එකස්ථානයට 0 යොදන්න', 'make the ones place 0'), 100: L('දහයස්ථානයට ද එකස්ථානයට ද 0 යොදන්න', 'make the tens and ones places 0') }
const SIDES = [L('5ට වඩා අඩු ය', 'Less than 5'), L('5ට සමාන ය', 'Equal to 5'), L('5ට වඩා වැඩි ය', 'Greater than 5')]

const rule = (n: number, unit: Unit) => (decider(n, unit) < 5
  ? L(`${PLACE[unit]} ඉලක්කම 5ට අඩු ය. ${KEPT[unit]} එලෙස ම තබා, ${ZERO[unit]}`, `The digit at the ${PLACE[unit]} is less than 5. Keep the ${KEPT[unit]} unchanged and ${ZERO[unit]}`)
  : L(`${PLACE[unit]} ඉලක්කම 5 හෝ 5ට වැඩි ය. ${KEPT[unit]}ට 1ක් එකතු කර, ${ZERO[unit]}`, `The digit at the ${PLACE[unit]} is 5 or more than 5. Add one to the ${KEPT[unit]} and ${ZERO[unit]}`))
const answer = (n: number, unit: Unit): Step => ({ before: `${n} →`, answer: rounded(n, unit), hint: rule(n, unit), praise: L(`නිවැරදියි! ${n} ආසන්න ${unit}ට වටැයූ විට අගය ${rounded(n, unit)} වේ`, `Correct! When ${n} is rounded off to the nearest ${unit}, the value is ${rounded(n, unit)}`) })
const ask = (n: number, unit: Unit) => L(`${n}, ආසන්න ${unit}ට වටයන්න`, `Round off ${n} to the nearest ${unit}`)

/** The three sentences of the textbook: the digit, how it compares with 5, the answer. */
export function guided(n: number, unit: Unit): Round {
  const digit = decider(n, unit)
  const side = SIDES[Math.sign(digit - 5) + 1]
  return {
    hill: { unit, balls: [n] }, open: true, question: {
      text: ask(n, unit), steps: [
        { ask: L(`${n} සංඛ්‍යාවේ ${PLACE[unit]} ඇති ඉලක්කම කීය ද?`, `${n}: what is the digit at the ${PLACE[unit]}?`), before: L('ඉලක්කම', 'Digit'), answer: digit, hint: unit === 10 ? L('දකුණු කෙළවරේ ම ඇති ඉලක්කම බලන්න', 'Look at the digit at the right end') : L('දකුණේ සිට දෙවන ඉලක්කම බලන්න', 'Look at the second digit from the right'), praise: L(`නිවැරදියි! ${digit}`, `Correct! ${digit}`) },
        { ask: L(`${digit}, 5ට වඩා අඩු ද, සමාන ද, වැඩි ද?`, `Is ${digit} less than, greater than or equal to 5?`), options: SIDES, right: [side], hint: L(`සංඛ්‍යා රේඛාවක ${digit} සහ 5 පිහිටන ස්ථාන සිතා බලන්න`, `Think of ${digit} and 5 on a number line`), praise: L(`නිවැරදියි! ${digit}, ${side}`, `Correct! ${digit} is ${side.toLowerCase()}`) },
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
        { ask: L(`${text} ඊට තිබිය හැකි අඩු ම අගය කීය ද?`, `${text} What is the minimum?`), before: L('අවම', 'Minimum'), answer: least, hint: L(`${goal}ට පෙර කන්ද මුදුනේ ඇති සංඛ්‍යාව සොයන්න. හරි මැද ඇති සංඛ්‍යාව ද ඉහළට වටැයේ`, `Find the number at the top of the hill before ${goal}. The middle value also goes up`), praise: L(`නිවැරදියි! ${least}`, `Correct! ${least}`) },
        { ask: L(`${text} ඊට තිබිය හැකි වැඩි ම අගය කීය ද?`, `${text} What is the maximum?`), before: L('උපරිම', 'Maximum'), answer: most, hint: L(`${goal + unit / 2} වටැයූ විට ${goal + unit} ලැබේ. ඊට 1ක් අඩු සංඛ්‍යාව සොයන්න`, `${goal + unit / 2} is rounded off to ${goal + unit}. Take one less than that`), praise: L(`නිවැරදියි! ${least} සිට ${most} දක්වා සෑම සංඛ්‍යාවක් ම වටැයූ විට ${goal} ලැබේ`, `Correct! Every number from ${least} to ${most} becomes ${goal}`) },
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
      told(L('සිතික සතු ජිල් බෝල 12කි. ලිතික සතු ජිල් බෝල 16කි. දෙදෙනා සතු මුළු ජිල් බෝල ගණන, ආසන්න 10ට වටයන්න', 'Sithika has 12 marbles and Lithika has 16 marbles. Round off the total number of marbles to the nearest 10'), 28, 10, [
        { before: '12 + 16 =', answer: 28, hint: L('දෙදෙනා සතු බෝල ගණන් එකතු කරන්න', 'Add the marbles of both'), praise: L('නිවැරදියි! බෝල 28කි', 'Correct! 28 marbles') }, answer(28, 10),
      ]),
      told(L('බර්ගර් බනිස් ගෙඩියක මිල ආසන්න 10ට වටැයූ විට රු. 230කි. මිල රු. 1කින් වැඩි වූ පසු, එය ආසන්න 10ට වටැයූ විට රු. 240කි', 'The price of a burger bun, rounded off to the nearest 10, is Rs. 230. It increased by one rupee, and now it is Rs. 240 to the nearest 10'), 235, 10, [
        { ask: L('බර්ගර් බනිස් ගෙඩියක මිල ආසන්න 10ට වටැයූ විට රු. 230කි. මිල රු. 1කින් වැඩි වූ පසු, එය ආසන්න 10ට වටැයූ විට රු. 240කි. ගෙඩියක දැන් මිල කීය ද?', 'What is the price of a burger bun now? To the nearest 10 it was Rs. 230, and after increasing by one rupee it is Rs. 240'), before: L('රු.', 'Rs.'), answer: 235, hint: L('ආසන්න 10ට වටැයූ විට 240 ලැබෙන අඩු ම සංඛ්‍යාව කුමක් ද?', 'Which is the smallest number that is rounded off to 240?'), praise: L('නිවැරදියි! මිල රු. 234 සිට රු. 235 දක්වා වැඩි වී ඇත', 'Correct! It increased from Rs. 234 to Rs. 235') },
      ]),
    ],
  },
  {
    id: '4', page: pageBefore('143, 149'), label: L('ආපස්සට සොයමු', 'Working backwards'), rounds: [
      range(L('සංඛ්‍යාවක් ආසන්න 10ට වටැයූ විට 60 ලැබේ.', 'A number is rounded off to the nearest 10, and the value is 60.'), 60, 10),
      {
        hill: { unit: 10, around: 70, balls: [65, 66] }, open: true, question: {
          text: L('සුපුන් සතු මුදල ආසන්න 10ට වටැයූ විට රු. 70කි. රු. 2ක ටොෆියක් මිල දී ගත් පසු ඉතිරි මුදල ආසන්න 10ට වටැයූ විට රු. 60කි', 'Supun\'s money is Rs. 70 to the nearest 10. After buying a toffee for Rs. 2, the rest is Rs. 60 to the nearest 10'), steps: [
            { ask: L('සුපුන් සතු මුදල ආසන්න 10ට වටැයූ විට රු. 70කි. රු. 2ක් වියදම් කළ පසු ඉතිරි මුදල ආසන්න 10ට වටැයූ විට රු. 60කි. සුපුන් සතු ව තිබිය හැකි අඩු ම මුදල කීය ද?', 'Supun\'s money is Rs. 70 to the nearest 10. After spending Rs. 2 it is Rs. 60. What is the least amount Supun can have?'), before: L('රු.', 'Rs.'), answer: 65, hint: L('ආසන්න 10ට වටැයූ විට 70 ලැබෙන අඩු ම සංඛ්‍යාව සොයන්න', 'Find the smallest number that is rounded off to 70'), praise: L('නිවැරදියි! 65 − 2 = 63. එය වටැයූ විට 60 ලැබේ', 'Correct! 65 − 2 = 63, and that is rounded off to 60') },
            { ask: L('සුපුන් සතු ව තිබිය හැකි වැඩි ම මුදල කීය ද?', 'What is the greatest amount Supun can have?'), before: L('රු.', 'Rs.'), answer: 66, hint: L('2ක් අඩු කළ විට ලැබෙන අගය 64ට වඩා වැඩි විය නොහැකි ය', 'After taking away 2, it cannot be more than 64'), praise: L('නිවැරදියි! 66 − 2 = 64. 67 නම් ඉතිරිය 65කි. එය වටැයූ විට 70 ලැබේ', 'Correct! 66 − 2 = 64. With 67, 65 would be left, and that goes to 70') },
          ],
        },
      },
      range(L('සංඛ්‍යාවක් ආසන්න 10ට වටැයූ විට 40 ලැබේ.', 'A number is rounded off to the nearest 10, and the value is 40.'), 40, 10),
      {
        hill: { unit: 10, around: 30, balls: [25, 26, 27] }, open: true, question: {
          text: L('කැඩූ පොල් ගෙඩි ගණන ආසන්න 10ට වටැයූ විට 30කි. නොපැසුණු ගෙඩි 3ක් ඉවත් කළ පසු ඉතිරි ගණන ආසන්න 10ට වටැයූ විට 20කි', 'The number of coconuts plucked is 30 to the nearest 10. After throwing 3 away, it is 20 to the nearest 10'), steps: [
            { ask: L('කැඩූ පොල් ගෙඩි ගණන ආසන්න 10ට වටැයූ විට 30කි. ගෙඩි 3ක් ඉවත් කළ පසු ඉතිරි ගණන ආසන්න 10ට වටැයූ විට 20කි. කැඩූ පොල් ගෙඩි ගණනට තිබිය හැකි අඩු ම අගය කීය ද?', 'The number of coconuts plucked is 30 to the nearest 10. After throwing 3 away, it is 20. What is the least number that could have been plucked?'), before: L('පොල්', 'Coconuts'), answer: 25, hint: L('ආසන්න 10ට වටැයූ විට 30 ලැබෙන අඩු ම සංඛ්‍යාව සොයන්න', 'Find the smallest number that is rounded off to 30'), praise: L('නිවැරදියි! 25 − 3 = 22', 'Correct! 25 − 3 = 22') },
            { ask: L('කැඩූ පොල් ගෙඩි ගණනට තිබිය හැකි වැඩි ම අගය කීය ද?', 'What is the greatest number that could have been plucked?'), before: L('පොල්', 'Coconuts'), answer: 27, hint: L('3ක් අඩු කළ විට ලැබෙන අගය 24ට වඩා වැඩි විය නොහැකි ය', 'After taking away 3, it cannot be more than 24'), praise: L('නිවැරදියි! 27 − 3 = 24. තිබිය හැකි අගයන් 3කි: 25, 26, 27', 'Correct! 27 − 3 = 24. There are three possible values: 25, 26, 27') },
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
        text: L('පුතාගේ කැටයේ රු. 682ක් ඇත. ඊට ආසන්න ම 100හි ගුණාකාරය බැංකුවට දමමු', 'The son has Rs. 682 in his till. Let us deposit the nearest multiple of 100 in the bank'), steps: [
          { ask: L('පුතාගේ කැටයේ රු. 682ක් ඇත. 682ට වඩා අඩු, ආසන්න ම 100හි ගුණාකාරය කීය ද?', 'The son has Rs. 682 in his till. What is the nearest lower multiple of 100?'), before: L('පහළ', 'Lower'), answer: 600, hint: L('100, 200, 300… 682 පසු කිරීමට පෙර ඇති අවසන් ගුණාකාරය සොයන්න', '100, 200, 300… the last one before you pass 682'), praise: L('නිවැරදියි! 600', 'Correct! 600') },
          { ask: L('682ට වඩා වැඩි, ආසන්න ම 100හි ගුණාකාරය කීය ද?', 'What is the nearest upper multiple of 100 to 682?'), before: L('ඉහළ', 'Upper'), answer: 700, hint: L('600ට පසු එන 100හි ගුණාකාරය සොයන්න', 'The hundred that comes after 600'), praise: L('නිවැරදියි! 682 පිහිටන්නේ 600 සහ 700 අතර ය', 'Correct! 682 lies between 600 and 700') },
          { ask: L('600 සහ 700 අතර හරි මැද සංඛ්‍යාව කීය ද?', 'What is the middle value of 600 and 700?'), before: L('මැද', 'Middle value'), answer: 650, hint: L('600ට, 100න් අඩක් එකතු කරන්න', 'Add half of 100 to 600'), praise: L('නිවැරදියි! කන්ද මුදුනේ ඇත්තේ 650 ය', 'Correct! The top of the hill is 650') },
          { ask: L('682 පිහිටන්නේ මැද සංඛ්‍යාවට කුමන පසින් ද?', 'On which side of the middle value is 682?'), options: [L('600 පැත්තෙන්', 'The side of 600'), L('700 පැත්තෙන්', 'The side of 700')], right: [L('700 පැත්තෙන්', 'The side of 700')], hint: L('682, 650ට වඩා වැඩි ද, අඩු ද?', 'Is 682 greater than or less than 650?'), praise: L('නිවැරදියි! 682, 650ට වඩා වැඩි ය', 'Correct! It is past 650') },
          { ...answer(682, 100), ask: L('ඒ අනුව, බැංකුවට දැමිය යුතු මුදල කීය ද?', 'So, how much should be deposited in the bank?'), before: L('රු.', 'Rs.'), praise: L('නිවැරදියි! 682 ආසන්න 100ට වටැයූ විට අගය 700 වේ', 'Correct! When 682 is rounded off to the nearest 100, the value is 700') },
        ],
      },
    }],
  },
  { id: '2', page: pageBefore('146-147'), label: L('ආසන්න 100ට, පියවරෙන් පියවර', 'To the nearest 100, step by step'), rounds: [349, 652, 995, 400].map((n) => guided(n, 100)) },
  { id: '3', page: pageBefore('147-148'), label: L('ආසන්න 100ට', 'To the nearest 100'), rounds: [467, 236, 350, 959, 641, 148, 367, 550, 839, 989].map((n) => plain(n, 100)) },
  {
    id: '4', page: pageBefore('148'), label: L('ආසන්න 100ට, කතා', 'To the nearest 100, stories'), rounds: [
      told(L('මහවැලි ගඟේ දිග 335 km කි. එම දිග ආසන්න 100ට වටයන්න', 'The length of the Mahaweli river is 335 km. Round off that length to the nearest 100'), 335, 100),
      told(L('සපත්තු කුට්ටමක මිල රු. 999කි. එම මිල ආසන්න 100ට වටයන්න', 'The marked price of a pair of shoes is Rs. 999. Round off its price to the nearest 100'), 999, 100),
      range(L('දෙහි ගෝනියක ඇති ගෙඩි ගණන ආසන්න 100ට වටැයූ විට 400 ලැබේ.', 'The number of limes in a sack, rounded off to the nearest 100, is 400.'), 400, 100),
    ],
  },
]

/** p. 138: a straight road with three buildings, ten metres apart. */
export const PLACES = [L('පන්ති කාමරය', 'classroom'), L('ආපන ශාලාව', 'canteen'), L('පොත්හල', 'bookshop')]
export const WALKS = [12, 17, 15, 3]
export const nearest = (walked: number) => (walked % 10 === 5 ? [below(walked, 10), below(walked, 10) + 10] : [rounded(walked, 10)]).map((m) => PLACES[m / 10])
export const RAIN: Question[] = [
  ...WALKS.map((m): Question => ({
    text: L(`පන්ති කාමරයේ සිට පොත්හල දෙසට ${m} m ගමන් කළ විට වැස්සක් පැමිණේ! ඔබ දිව යා යුතු ආසන්න ම ස්ථානය කුමක් ද?`, `After walking ${m} m from the classroom, it started to rain! Which is the nearest building?`), steps: [{
      options: PLACES, right: nearest(m), hint: L(`${below(m, 10)} m ස්ථානයට සහ ${below(m, 10) + 10} m ස්ථානයට ඇති දුර වෙන වෙන ම බලන්න`, `Compare the distance to ${below(m, 10)} m with the distance to ${below(m, 10) + 10} m`),
      praise: m % 10 === 5 ? L('හරි මැද ය! දෙපසට ම 5 m කි. ගණිතයේ දී මෙවිට ඉදිරියට, එනම් 20ට වටයනු ලැබේ', 'Right in the middle! 5 m to both sides. In mathematics we go forward, to 20') : L(`නිවැරදියි! එම ස්ථානයට ඇත්තේ ${Math.abs(m - rounded(m, 10))} m පමණි. ${m} → ${rounded(m, 10)}`, `Correct! Only ${Math.abs(m - rounded(m, 10))} m. ${m} → ${rounded(m, 10)}`),
    }],
  })),
  ...[17, 32, 45].map((n): Question => ({ text: L(`${n}ට ආසන්න ම 10හි ගුණාකාරය කීය ද?`, `What is the multiple of 10 nearest to ${n}?`), steps: [{ ...answer(n, 10), praise: L(`නිවැරදියි! ${n} → ${rounded(n, 10)}`, `Correct! ${n} → ${rounded(n, 10)}`) }] })),
]
