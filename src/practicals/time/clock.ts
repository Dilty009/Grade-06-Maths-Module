import type { Question, Step } from '../question'

/** Seconds from midnight. */
export const at = (hour: number, minute = 0, second = 0) => hour * 3600 + minute * 60 + second
export const two = (n: number) => String(n).padStart(2, '0')
export const partsOf = (time: number) => ({ hour: Math.floor(time / 3600) % 24, minute: Math.floor(time / 60) % 60, second: Math.round(time) % 60 })
export function digital(time: number, seconds = false) {
  const { hour, minute, second } = partsOf(time)
  return `${two(hour)}:${two(minute)}${seconds ? `:${two(second)}` : ''}`
}
/** In the way of the textbook: පෙ.ව. 7.45 */
export function spoken(time: number, seconds = false) {
  const { hour, minute, second } = partsOf(time)
  return `${hour < 12 ? 'පෙ.ව.' : 'ප.ව.'} ${hour % 12 || 12}.${two(minute)}${seconds ? `.${two(second)}` : ''}`
}

/** What the clock on the table does during a question: it runs from one time to another. */
export interface Show { from: number; to: number }
const START = at(10, 10)

/** pp. 99 and 101: the hands, and the blanks about how they move. */
export const HANDS: { question: Question; show: Show }[] = [
  {
    show: { from: START, to: START + 60 }, question: { text: 'වේගයෙන් ම යන කටුව මොකක්ද? ඔරලෝසුව බලන්න', steps: [{ options: ['පැය කටුව', 'මිනිත්තු කටුව', 'තත්පර කටුව'], right: ['තත්පර කටුව'], hint: 'රතු කටුව බලන්න', praise: 'හරි! රතු එක තත්පර කටුව' }] },
  },
  { show: { from: START, to: START + 3600 }, question: { text: 'නිල් පාට, කොට කටුව මොකක්ද?', steps: [{ options: ['පැය කටුව', 'මිනිත්තු කටුව', 'තත්පර කටුව'], right: ['පැය කටුව'], hint: 'කළු කටුව සම්පූර්ණ වටයක් ගියාම, මේක එක අංකයකින් ඉස්සරහට යනවා', praise: 'හරි! කොට කටුව පැය කටුව, දිග කළු කටුව මිනිත්තු කටුව' }] } },
  { show: { from: START, to: START }, question: { text: 'වටේ තියෙන පුංචි ඉරි වලින් ඔරලෝසුව සමාන කොටස් කීයකට බෙදලා තියෙනවද?', steps: [{ after: 'කට', answer: 60, hint: 'අංක 12යි. අංක දෙකක් අතර කොටස් 5යි', praise: 'හරි! කොටස් 60යි' }] } },
  { show: { from: START, to: START }, question: { text: 'ළඟ ළඟ අංක දෙකක් අතර සමාන කොටස් කීයද?', steps: [{ answer: 5, hint: '12 ඉඳන් 1 දක්වා පුංචි කොටස් ගණන් කරන්න', praise: 'හරි! කොටස් 5යි' }] } },
  { show: { from: START, to: START + 5 }, question: { text: 'තත්පර කටුව එක ඉරක ඉඳන් ඊළඟ ඉරට යන්න තත්පර කීයක් ගන්නවද?', steps: [{ before: 'තත්පර', answer: 1, hint: 'වටේට ම තත්පර 60යි, කොටස් 60යි', praise: 'හරි! තත්පර 1යි' }] } },
  { show: { from: START, to: START + 60 }, question: { text: 'තත්පර කටුව සම්පූර්ණ වටයක් යද්දී, මිනිත්තු කටුව කොච්චර කාලයක් යනවද?', steps: [{ before: 'මිනිත්තු', answer: 1, hint: 'තත්පර 60ක් කියන්නේ මිනිත්තු කීයද?', praise: 'හරි! මිනිත්තු 1 = තත්පර 60' }] } },
  { show: { from: START, to: START + 3600 }, question: { text: 'මිනිත්තු කටුව සම්පූර්ණ වටයක් යද්දී, පැය කටුව කොච්චර කාලයක් යනවද?', steps: [{ before: 'පැය', answer: 1, hint: 'මිනිත්තු 60ක් කියන්නේ පැය කීයද?', praise: 'හරි! පැය 1 = මිනිත්තු 60' }] } },
  { show: { from: 0, to: 86400 }, question: { text: 'පැය කටුව සම්පූර්ණ වට කීයක් ගියාම දවසක් වෙනවද?', steps: [{ before: 'වට', answer: 2, hint: 'එක වටයක් පැය 12යි. දවසකට පැය 24යි', praise: 'හරි! වට 2යි. දින 1 = පැය 24' }] } },
]

/** p. 100: the four clocks. Read off the pictures. */
export const FACES = [at(1, 15, 58), at(8, 28, 12), at(10, 0, 15), at(3, 30, 56)]
export const readingOf = (time: number): Question => {
  const { hour, minute, second } = partsOf(time)
  return {
    text: 'මේ ඔරලෝසුවේ වේලාව කීයද?', steps: [
      { ask: 'පැය කීයද? නිල් කටුව බලන්න', before: 'පැය', answer: hour, hint: 'නිල් කටුව පහු කරපු අන්තිම අංකය බලන්න', praise: `හරි! පැය ${hour}යි` },
      { ask: 'මිනිත්තු කීයද? කළු කටුව බලන්න', before: 'මිනිත්තු', answer: minute, hint: 'එක අංකයකට මිනිත්තු 5යි. කටුව පහු කරපු පුංචි ඉරි ගණන් කරන්න', praise: `හරි! මිනිත්තු ${minute}යි` },
      { ask: 'තත්පර කීයද? රතු කටුව බලන්න', before: 'තත්පර', answer: second, hint: 'එක අංකයකට තත්පර 5යි. ඉතුරු පුංචි ඉරි ටිකත් එකතු කරන්න', praise: `හරි! පැය ${hour}යි මිනිත්තු ${minute}යි තත්පර ${second}යි` },
    ],
  }
}

/** p. 99: a unit that suits each thing we do. */
const UNITS = ['තත්පර', 'මිනිත්තු', 'පැය', 'දින', 'සති', 'අවුරුදු']
const unit = (text: string, right: string[], hint: string): Question => ({ text, steps: [{ options: UNITS, right, hint, praise: `හරි! ${right[0]} වලින් කියන එක ලේසියි` }] })
export const DEEDS: Question[] = [
  unit('එක පාරක් හුස්ම අරන් පිට කරන්න යන කාලය', ['තත්පර'], 'ඔයා ම එක හුස්මක් ගන්න. ඒක හරි ඉක්මන්!'),
  unit('පාසලේ දිවා ආහාරයට වෙන් කරපු කාලය', ['මිනිත්තු'], 'පැයක්වත් යන්නේ නැහැ'),
  unit('දවසකට පාසලේ ඉන්න කාලය', ['පැය'], 'උදේ ඉඳන් දවල් වෙනකල්'),
  unit('පොතක් කියවන්න යන කාලය', ['පැය', 'දින', 'සති'], 'එක හුස්මට කියවන්න බැහැ. ඒත් අවුරුදු ගණනකුත් නෙවෙයි'),
  unit('පාසල් වාරයක කාලය', ['සති'], 'මාස කීපයක් යනවා, ඒත් අවුරුද්දකට අඩුයි'),
  unit('පාසලේ එක ශ්‍රේණියක ඉගෙන ගන්න කාලය', ['අවුරුදු'], 'ඊළඟ ශ්‍රේණියට යන්නේ කවදද?'),
]

/** p. 115 and p. 117. */
export const TO_24 = [at(0, 20), at(7, 45), at(10, 30), at(11, 55), at(12, 42), at(14, 15), at(21, 10)]
export const TO_12 = [at(2, 5), at(7, 45), at(11, 59), at(16, 16), at(5, 10, 30), at(10, 30, 48), at(18, 55, 5), at(23, 20, 45)]
const HALVES = ['පෙරවරු (පෙ.ව.)', 'පස්වරු (ප.ව.)']
export const to24 = (time: number): Question => {
  const { hour } = partsOf(time)
  return {
    text: `${spoken(time)}, පැය 24 ඔරලෝසුවේ කීයද?`, steps: [{
      before: 'පැය', after: `: ${two(partsOf(time).minute)}`, answer: hour, praise: `හරි! ${digital(time)}`,
      hint: hour === 0 ? 'මධ්‍යම රාත්‍රි 12 කියන්නේ අලුත් දවසේ පටන් ගැන්ම, ඒ කියන්නේ 0' : hour < 13 ? 'දවල් 12 වෙනකල් පැය ගණන වෙනස් වෙන්නේ නැහැ' : 'පස්වරු නම් පැය ගණනට 12ක් එකතු කරන්න. රතු අංක බලන්න',
    }],
  }
}
export const to12 = (time: number): Question => {
  const { hour, second } = partsOf(time)
  const long = second > 0
  return {
    text: `${digital(time, long)}, පැය 12 ඔරලෝසුවෙන් කියමු`, steps: [
      { options: HALVES, right: [HALVES[hour < 12 ? 0 : 1]], hint: '12:00 දවල් 12යි. ඊට කලින්ද, පස්සෙද?', praise: 'හරි! දැන් පැය ගණන' },
      { before: hour < 12 ? 'පෙ.ව.' : 'ප.ව.', after: `. ${two(partsOf(time).minute)}${long ? ` . ${two(second)}` : ''}`, answer: hour % 12 || 12, hint: hour > 12 ? 'පැය ගණනින් 12ක් අඩු කරන්න' : 'පෙරවරු නම් පැය ගණන එහෙම ම යි', praise: `හරි! ${spoken(time, long)}` },
    ],
  }
}

/** pp. 111-114 and 116: morning and afternoon. */
export const SUNS = [
  { text: 'හිරු උදාව පෙ.ව. 6.38ට ගන්න', time: at(6, 38), said: 'හිරු උදාව, පෙරවරු 6.38' },
  { text: 'ඉර මුදුන් වෙන වේලාවට ගන්න', time: at(12), said: 'මධ්‍යාහ්න 12. මෙතනින් පස්වරුව පටන් ගන්නවා' },
  { text: 'හිරු බැසීම ප.ව. 6.38ට ගන්න', time: at(18, 38), said: 'හිරු බැසීම, පස්වරු 6.38' },
  { text: 'දවස අවසන් වෙන වේලාවට ගන්න', time: at(24), said: 'මධ්‍යම රාත්‍රි 12. දවස ඉවරයි, අලුත් දවසක් පටන් ගන්නවා' },
]
const half = (text: string, evening: boolean): Question => ({ text, steps: [{ options: HALVES, right: [HALVES[evening ? 1 : 0]], hint: 'දවල් 12ට කලින්ද, පස්සෙද?', praise: evening ? 'හරි! දවල් 12 ඉඳන් රෑ 12 වෙනකල් පස්වරු' : 'හරි! රෑ 12 ඉඳන් දවල් 12 වෙනකල් පෙරවරු' }] })
export const HALF_DAYS: Question[] = [
  { text: 'දවසකට පැය කීයද?', steps: [{ before: 'පැය', answer: 24, hint: 'පැය කටුව වට 2ක් යනවා', praise: 'හරි! පැය 24යි' }] },
  { text: 'ඒක සමාන කොටස් දෙකකට බෙදුවාම, එක වරුවකට පැය කීයද?', steps: [{ before: '24 ÷ 2 =', after: 'පැය', answer: 12, hint: '24න් බාගයක් හොයන්න', praise: 'හරි! දින 1 = වරු 2 = පැය 24' }] },
  half('උදෑසන ආහාරය ගන්න පටන් ගන්න වේලාව', false), half('පාසල ආරම්භ කරන වේලාව', false), half('පාසල නිම වෙලා ගෙදර එන වේලාව', true), half('සෙල්ලම් කරලා අවසන් වෙන වේලාව', true), half('නින්දට යන වේලාව', true),
]

/** p. 118. `today` is filled in when the level opens. */
export interface Stamp { question: Question; tiles: string }
const dateSteps = (y: number, m: number, d: number, month: string): Step[] => [
  { before: 'වර්ෂය', answer: y, hint: 'මුලින් ම එන්නේ වර්ෂය, ඉලක්කම් 4න්', praise: 'හරි! දැන් මාසය' },
  { before: `${y} -`, after: '- __', answer: m, hint: `${month} අවුරුද්දේ කීවෙනි මාසයද?`, praise: `හරි! ${two(m)} කියලා ඉලක්කම් දෙකෙන් ලියනවා. දැන් දිනය` },
  { before: `${y}-${two(m)} -`, answer: d, hint: 'අන්තිමට එන්නේ දිනය', praise: `හරි! ${y}-${two(m)}-${two(d)}` },
]
const MONTHS = ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්']
const stamp = (text: string, y: number, m: number, d: number): Stamp => ({ tiles: `${y}-${two(m)}-${two(d)}`, question: { text: `${text}: ${y} ${MONTHS[m - 1]} ${d}. සම්මත ආකාරයට ලියමු`, steps: dateSteps(y, m, d, MONTHS[m - 1]) } })
export const stampsOf = (today: Date): Stamp[] => [
  { tiles: '', question: { text: 'සතියකට දින කීයද?', steps: [{ before: 'දින', after: '= සති 1', answer: 7, hint: 'සඳුදා ඉඳන් ඉරිදා වෙනකල් ගණන් කරන්න', praise: 'හරි! දින 7 = සති 1' }] } },
  { tiles: '', question: { text: 'අවුරුද්දකට මාස කීයද?', steps: [{ before: 'මාස', after: '= අවුරුදු 1', answer: 12, hint: 'ජනවාරි ඉඳන් දෙසැම්බර් වෙනකල් ගණන් කරන්න', praise: 'හරි! මාස 12 = අවුරුදු 1' }] } },
  stamp('පොතේ උදාහරණය', 2024, 12, 1),
  stamp('ශ්‍රී ලංකාවට නිදහස ලැබුණු දිනය', 1948, 2, 4),
  stamp('අද දිනය', today.getFullYear(), today.getMonth() + 1, today.getDate()),
  stamp('අලුත් ගෙදරට මුල්ගල තියපු දිනය', 2021, 3, 18),
  {
    tiles: '06:21:30', question: {
      text: 'මුල්ගල තිබ්බේ පෙ.ව. 6ට මිනිත්තු 21යි තත්පර 30ක් පහු වෙලා. වේලාව සම්මත ආකාරයට ලියමු', steps: [
        { before: 'පැය', answer: 6, hint: 'පෙරවරු 6 නම්, පැය 24 ඔරලෝසුවෙත් 6යි', praise: 'හරි! 06 කියලා ඉලක්කම් දෙකෙන් ලියනවා' },
        { before: '06 :', answer: 21, hint: 'දැන් මිනිත්තු', praise: 'හරි! දැන් තත්පර' }, { before: '06:21 :', answer: 30, hint: 'අන්තිමට තත්පර', praise: 'හරි! 06:21:30' },
      ],
    },
  },
]
/** The tiles that are known after some steps. A step fills everything up to the next mark. */
export const shownTiles = (tiles: string, steps: number) => tiles.split(/(?<=[-:])/).slice(0, steps).join('')

/** p. 120. */
export const CHESS = { from: at(10, 30), to: at(13, 30) }
export const chess: Question = {
  text: 'චෙස් තරගාවලිය පෙ.ව. 10.30ට පටන් අරන් ප.ව. 1.30ට ඉවර වුණා. කොච්චර වෙලා තිබුණද?', steps: [
    { before: 'ආරම්භය', after: ': 30', answer: 10, hint: 'පෙරවරු 10 නම්, පැය 24 ඔරලෝසුවෙත් 10යි', praise: 'හරි! ආරම්භය 10:30' },
    { before: 'අවසානය', after: ': 30', answer: 13, hint: 'පස්වරු නම් 12ක් එකතු කරන්න', praise: 'හරි! අවසානය 13:30' },
    { before: '13:30 − 10:30 = පැය', answer: 3, hint: 'අවසන් වේලාවෙන් ආරම්භක වේලාව අඩු කරන්න', praise: 'හරි! චෙස් තරගාවලිය පැය 3ක් තිබුණා' },
  ],
}
