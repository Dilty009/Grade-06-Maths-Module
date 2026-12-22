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

const PLACE = { 10: 'එකස්ථානයේ', 100: 'දහස්ථානයේ' }
const KEPT = { 10: 'දහස්ථානය', 100: 'සියස්ථානය' }
const ZERO = { 10: 'එකස්ථානයට 0 දාන්න', 100: 'දහස්ථානයටයි එකස්ථානයටයි 0 දාන්න' }
const SIDES = ['5ට අඩුයි', '5ට සමානයි', '5ට වැඩියි']

const rule = (n: number, unit: Unit) => (decider(n, unit) < 5
  ? `${PLACE[unit]} ඉලක්කම 5ට අඩුයි. ${KEPT[unit]} එහෙම ම තියලා ${ZERO[unit]}`
  : `${PLACE[unit]} ඉලක්කම 5ට අඩු නැහැ. ${KEPT[unit]}ට 1ක් එකතු කරලා ${ZERO[unit]}`)
const answer = (n: number, unit: Unit): Step => ({ before: `${n} →`, answer: rounded(n, unit), hint: rule(n, unit), praise: `හරි! ${n} ආසන්න ${unit}ට වටැයුවාම ${rounded(n, unit)}` })
const ask = (n: number, unit: Unit) => `${n}, ආසන්න ${unit}ට වටයමු`

/** The three sentences of the textbook: the digit, how it compares with 5, the answer. */
export function guided(n: number, unit: Unit): Round {
  const digit = decider(n, unit)
  const side = SIDES[Math.sign(digit - 5) + 1]
  return {
    hill: { unit, balls: [n] }, open: true, question: {
      text: ask(n, unit), steps: [
        { ask: `${n}: ${PLACE[unit]} තියෙන ඉලක්කම කීයද?`, before: 'ඉලක්කම', answer: digit, hint: unit === 10 ? 'දකුණු කෙළවරේ ම ඉලක්කම බලන්න' : 'දකුණේ ඉඳන් දෙවෙනි ඉලක්කම බලන්න', praise: `හරි! ${digit}` },
        { ask: `ඒ ${digit}, 5ට වඩා අඩුද වැඩිද?`, options: SIDES, right: [side], hint: `${digit} සහ 5 සංඛ්‍යා රේඛාවේ හිතේ මවාගන්න`, praise: `හරි! ${digit}, ${side}` },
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
        { ask: `${text} අඩු ම එක කීයද?`, before: 'අවම', answer: least, hint: `${goal}ට කලින් කන්ද මුදුනේ සංඛ්‍යාව හොයන්න. හරි මැද තියෙන එකත් උඩට වටැයෙනවා`, praise: `හරි! ${least}` },
        { ask: `${text} වැඩි ම එක කීයද?`, before: 'උපරිම', answer: most, hint: `${goal + unit / 2} වටැයුවාම ${goal + unit}යි. ඊට එකක් අඩු කරන්න`, praise: `හරි! ${least} ඉඳන් ${most} වෙනකල් හැම එකක් ම ${goal} වෙනවා` },
      ],
    },
  }
}

export const TENS: RoundLevel[] = [
  { id: '1', page: '140-142', label: 'ආසන්න 10ට, පියවරෙන් පියවර', rounds: [34, 76, 95, 231, 529, 695, 765].map((n) => guided(n, 10)) },
  { id: '2', page: '142', label: 'ආසන්න 10ට', rounds: [62, 37, 83, 25, 116, 239, 268, 451, 645, 995].map((n) => plain(n, 10)) },
  {
    id: '3', page: '142-143', label: 'ආසන්න 10ට', rounds: [
      ...[236, 898, 151, 722].map((n) => plain(n, 10)),
      told('සිතික ළඟ ජිල් බෝල 12ක්, ලිතික ළඟ 16ක්. දෙන්නා ගාව ම තියෙන ගණන ආසන්න 10ට වටයමු', 28, 10, [
        { before: '12 + 16 =', answer: 28, hint: 'දෙන්නාගේ බෝල එකතු කරන්න', praise: 'හරි! බෝල 28යි' }, answer(28, 10),
      ]),
      told('බර්ගර් බනිස් ගෙඩියක මිල ආසන්න 10ට රු. 230යි. මිල රුපියල් 1කින් වැඩි වුණාම ආසන්න 10ට රු. 240යි', 235, 10, [
        { ask: 'බර්ගර් එකේ දැන් මිල කීයද? කලින් ආසන්න 10ට රු. 230යි, රුපියල් 1ක් වැඩි වුණාම රු. 240යි', before: 'රු.', answer: 235, hint: '240ට වටැයෙන අඩු ම සංඛ්‍යාව මොකක්ද?', praise: 'හරි! රු. 234 ඉඳන් රු. 235ට වැඩි වුණා' },
      ]),
    ],
  },
  {
    id: '4', page: '143, 149', label: 'ආපස්සට හොයමු', rounds: [
      range('ආසන්න 10ට වටැයුවාම 60 වෙන සංඛ්‍යා.', 60, 10),
      {
        hill: { unit: 10, around: 70, balls: [65, 66] }, open: true, question: {
          text: 'සුපුන් ළඟ මුදල ආසන්න 10ට රු. 70යි. රු. 2ක ටොපියක් ගත්තාම ඉතිරිය ආසන්න 10ට රු. 60යි', steps: [
            { ask: 'සුපුන් ළඟ මුදල ආසන්න 10ට රු. 70යි. රු. 2ක් වියදම් කළාම රු. 60යි. තිබුණු මුදල වෙන්න පුළුවන් අඩු ම ගණන?', before: 'රු.', answer: 65, hint: '70ට වටැයෙන අඩු ම සංඛ්‍යාව හොයන්න', praise: 'හරි! 65 − 2 = 63, ඒක 60ට වටැයෙනවා' },
            { ask: 'තිබුණු මුදල වෙන්න පුළුවන් වැඩි ම ගණන?', before: 'රු.', answer: 66, hint: '2ක් අඩු කළාම 64ට වඩා වැඩි වෙන්න බැහැ', praise: 'හරි! 66 − 2 = 64. 67 නම් 65 ඉතුරුයි, ඒක 70ට යනවා' },
          ],
        },
      },
      range('ආසන්න 10ට වටැයුවාම 40 වෙන සංඛ්‍යා.', 40, 10),
      {
        hill: { unit: 10, around: 30, balls: [25, 26, 27] }, open: true, question: {
          text: 'කඩපු පොල් ගෙඩි ගණන ආසන්න 10ට 30යි. නොපැසුණු 3ක් අයින් කළාම ආසන්න 10ට 20යි', steps: [
            { ask: 'පොල් ගෙඩි ගණන ආසන්න 10ට 30යි. 3ක් අයින් කළාම ආසන්න 10ට 20යි. තිබුණු ගණන වෙන්න පුළුවන් අඩු ම එක?', before: 'පොල්', answer: 25, hint: '30ට වටැයෙන අඩු ම සංඛ්‍යාව හොයන්න', praise: 'හරි! 25 − 3 = 22' },
            { ask: 'තිබුණු ගණන වෙන්න පුළුවන් වැඩි ම එක?', before: 'පොල්', answer: 27, hint: '3ක් අඩු කළාම 24ට වඩා වැඩි වෙන්න බැහැ', praise: 'හරි! 27 − 3 = 24. උත්තර 3යි: 25, 26, 27' },
          ],
        },
      },
    ],
  },
]

export const HUNDREDS: RoundLevel[] = [
  {
    id: '1', page: '144-145', label: 'රුපියල් 682', rounds: [{
      hill: { unit: 100, balls: [682] }, open: false, question: {
        text: 'පුතාගේ කැටේ රු. 682යි. ආසන්න ම සියයේ ගුණාකාරය බැංකුවට දාමු', steps: [
          { ask: 'පුතාගේ කැටේ රු. 682යි. ඊට පහළින් ආසන්න ම සියයේ ගුණාකාරය කීයද?', before: 'පහළ', answer: 600, hint: '100, 200, 300… 682 පහු කරන්න කලින් අන්තිම එක', praise: 'හරි! 600' },
          { ask: '682ට ඉහළින් ආසන්න ම සියයේ ගුණාකාරය කීයද?', before: 'ඉහළ', answer: 700, hint: '600ට පස්සේ එන සියය', praise: 'හරි! 682 තියෙන්නේ 600යි 700යි අතර' },
          { ask: '600යි 700යි හරි මැද කීයද?', before: 'මැද', answer: 650, hint: '600ට 100න් බාගයක් එකතු කරන්න', praise: 'හරි! කන්ද මුදුන 650' },
          { ask: '682 තියෙන්නේ මැදට කොයි පැත්තේද?', options: ['600 පැත්තේ', '700 පැත්තේ'], right: ['700 පැත්තේ'], hint: '682, 650ට වඩා වැඩිද අඩුද?', praise: 'හරි! 650 පහු කරලා' },
          { ...answer(682, 100), ask: 'එහෙනම් බැංකුවට දාන්නේ කීයක්ද?', before: 'රු.', praise: 'හරි! 682 ආසන්න 100ට වටැයුවාම 700' },
        ],
      },
    }],
  },
  { id: '2', page: '146-147', label: 'ආසන්න 100ට, පියවරෙන් පියවර', rounds: [349, 652, 995, 400].map((n) => guided(n, 100)) },
  { id: '3', page: '147-148', label: 'ආසන්න 100ට', rounds: [467, 236, 350, 959, 641, 148, 367, 550, 839, 989].map((n) => plain(n, 100)) },
  {
    id: '4', page: '148', label: 'ආසන්න 100ට, කතා', rounds: [
      told('මහවැලි ගඟේ දිග 335 km. ඒක ආසන්න 100ට වටයමු', 335, 100),
      told('සපත්තු කුට්ටමක මිල රු. 999යි. ඒක ආසන්න 100ට වටයමු', 999, 100),
      range('දෙහි ගෝනියක ගෙඩි ගණන ආසන්න 100ට 400යි.', 400, 100),
    ],
  },
]

/** p. 138: a straight road with three buildings, ten metres apart. */
export const PLACES = ['පන්ති කාමරය', 'ආපන ශාලාව', 'පොත්හල']
export const WALKS = [12, 17, 15, 3]
export const nearest = (walked: number) => (walked % 10 === 5 ? [below(walked, 10), below(walked, 10) + 10] : [rounded(walked, 10)]).map((m) => PLACES[m / 10])
export const RAIN: Question[] = [
  ...WALKS.map((m): Question => ({
    text: `පන්ති කාමරයේ ඉඳන් ${m} m ගියාම වැස්සක්! ළඟ ම ගොඩනැගිල්ල මොකක්ද?`, steps: [{
      options: PLACES, right: nearest(m), hint: `${below(m, 10)} m තැනටයි ${below(m, 10) + 10} m තැනටයි දුර වෙන වෙන ම බලන්න`,
      praise: m % 10 === 5 ? 'හරි මැද! දෙපැත්තට ම 5 m. ගණිතයේදී නම් අපි ඉස්සරහට, 20ට යනවා' : `හරි! ${Math.abs(m - rounded(m, 10))} m විතරයි. ${m} → ${rounded(m, 10)}`,
    }],
  })),
  ...[17, 32, 45].map((n): Question => ({ text: `${n}ට ආසන්න ම 10 ගුණාකාරය කීයද?`, steps: [{ ...answer(n, 10), praise: `හරි! ${n} → ${rounded(n, 10)}` }] })),
]
