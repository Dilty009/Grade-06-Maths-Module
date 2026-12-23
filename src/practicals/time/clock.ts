import { count, L } from '../../lang'
import type { Question, Step } from '../question'

/** Seconds from midnight. */
export const at = (hour: number, minute = 0, second = 0) => hour * 3600 + minute * 60 + second
export const two = (n: number) => String(n).padStart(2, '0')
export const partsOf = (time: number) => ({ hour: Math.floor(time / 3600) % 24, minute: Math.floor(time / 60) % 60, second: Math.round(time) % 60 })
export function digital(time: number, seconds = false) {
  const { hour, minute, second } = partsOf(time)
  return `${two(hour)}:${two(minute)}${seconds ? `:${two(second)}` : ''}`
}
/** In the way of the textbook: පෙ.ව. 7.45 or 7.45 a.m. */
export function spoken(time: number, seconds = false) {
  const { hour, minute, second } = partsOf(time)
  return L(`${hour < 12 ? 'පෙ.ව.' : 'ප.ව.'} ${hour % 12 || 12}.${two(minute)}${seconds ? `.${two(second)}` : ''}`, `${hour % 12 || 12}.${two(minute)}${seconds ? `.${two(second)}` : ''} ${hour < 12 ? 'a.m.' : 'p.m.'}`)
}

/** What the clock on the table does during a question: it runs from one time to another. */
export interface Show { from: number; to: number }
const START = at(10, 10)

/** pp. 99 and 101: the hands, and the blanks about how they move. */
export const HANDS: { question: Question; show: Show }[] = [
  {
    show: { from: START, to: START + 60 }, question: { text: L('වේගයෙන් ම යන කටුව මොකක්ද? ඔරලෝසුව බලන්න', 'Which is the fastest hand in a clock? Look at the clock'), steps: [{ options: [L('පැය කටුව', 'Hour hand'), L('මිනිත්තු කටුව', 'Minute hand'), L('තත්පර කටුව', 'Second hand')], right: [L('තත්පර කටුව', 'Second hand')], hint: L('රතු කටුව බලන්න', 'Look at the red hand'), praise: L('හරි! රතු එක තත්පර කටුව', 'Correct! The red one is the second hand') }] },
  },
  { show: { from: START, to: START + 3600 }, question: { text: L('නිල් පාට, කොට කටුව මොකක්ද?', 'Which is the short blue hand?'), steps: [{ options: [L('පැය කටුව', 'Hour hand'), L('මිනිත්තු කටුව', 'Minute hand'), L('තත්පර කටුව', 'Second hand')], right: [L('පැය කටුව', 'Hour hand')], hint: L('කළු කටුව සම්පූර්ණ වටයක් ගියාම, මේක එක අංකයකින් ඉස්සරහට යනවා', 'When the black hand goes one whole round, this one moves on by one number'), praise: L('හරි! කොට කටුව පැය කටුව, දිග කළු කටුව මිනිත්තු කටුව', 'Correct! The short one is the hour hand, and the long black one is the minute hand') }] } },
  { show: { from: START, to: START }, question: { text: L('වටේ තියෙන පුංචි ඉරි වලින් ඔරලෝසුව සමාන කොටස් කීයකට බෙදලා තියෙනවද?', 'Into how many equal parts is the outer circle of the clock divided by the short lines?'), steps: [{ after: L('කට', 'equal parts'), answer: 60, hint: L('අංක 12යි. අංක දෙකක් අතර කොටස් 5යි', 'There are 12 numbers, with 5 parts between two numbers'), praise: L('හරි! කොටස් 60යි', 'Correct! 60 parts') }] } },
  { show: { from: START, to: START }, question: { text: L('ළඟ ළඟ අංක දෙකක් අතර සමාන කොටස් කීයද?', 'How many equal parts are between two consecutive numbers?'), steps: [{ answer: 5, hint: L('12 ඉඳන් 1 දක්වා පුංචි කොටස් ගණන් කරන්න', 'Count the small parts from 12 to 1'), praise: L('හරි! කොටස් 5යි', 'Correct! 5 parts') }] } },
  { show: { from: START, to: START + 5 }, question: { text: L('තත්පර කටුව එක ඉරක ඉඳන් ඊළඟ ඉරට යන්න තත්පර කීයක් ගන්නවද?', 'How many seconds does the second hand take to move from one short line to the next?'), steps: [{ before: L('තත්පර', 'Seconds'), answer: 1, hint: L('වටේට ම තත්පර 60යි, කොටස් 60යි', 'The whole circle is 60 seconds, and it has 60 parts'), praise: L('හරි! තත්පර 1යි', 'Correct! 1 second') }] } },
  { show: { from: START, to: START + 60 }, question: { text: L('තත්පර කටුව සම්පූර්ණ වටයක් යද්දී, මිනිත්තු කටුව කොච්චර කාලයක් යනවද?', 'When the second hand rotates one whole round, how far does the minute hand move?'), steps: [{ before: L('මිනිත්තු', 'Minutes'), answer: 1, hint: L('තත්පර 60ක් කියන්නේ මිනිත්තු කීයද?', 'How many minutes are 60 seconds?'), praise: L('හරි! මිනිත්තු 1 = තත්පර 60', 'Correct! 1 minute = 60 seconds') }] } },
  { show: { from: START, to: START + 3600 }, question: { text: L('මිනිත්තු කටුව සම්පූර්ණ වටයක් යද්දී, පැය කටුව කොච්චර කාලයක් යනවද?', 'When the minute hand rotates one whole round, how far does the hour hand move?'), steps: [{ before: L('පැය', 'Hours'), answer: 1, hint: L('මිනිත්තු 60ක් කියන්නේ පැය කීයද?', 'How many hours are 60 minutes?'), praise: L('හරි! පැය 1 = මිනිත්තු 60', 'Correct! 1 hour = 60 minutes') }] } },
  { show: { from: 0, to: 86400 }, question: { text: L('පැය කටුව සම්පූර්ණ වට කීයක් ගියාම දවසක් වෙනවද?', 'How many whole rounds of the hour hand make one day?'), steps: [{ before: L('වට', 'Rounds'), answer: 2, hint: L('එක වටයක් පැය 12යි. දවසකට පැය 24යි', 'One round is 12 hours. A day has 24 hours'), praise: L('හරි! වට 2යි. දින 1 = පැය 24', 'Correct! 2 rounds. 1 day = 24 hours') }] } },
]

/** p. 100: the four clocks. Read off the pictures. */
export const FACES = [at(1, 15, 58), at(8, 28, 12), at(10, 0, 15), at(3, 30, 56)]
export const readingOf = (time: number): Question => {
  const { hour, minute, second } = partsOf(time)
  return {
    text: L('මේ ඔරලෝසුවේ වේලාව කීයද?', 'What time does this clock show?'), steps: [
      { ask: L('පැය කීයද? නිල් කටුව බලන්න', 'How many hours? Look at the blue hand'), before: L('පැය', 'Hours'), answer: hour, zeros: 'may', hint: L('නිල් කටුව පහු කරපු අන්තිම අංකය බලන්න', 'Look at the last number the blue hand has passed'), praise: L(`හරි! පැය ${hour}යි`, `Correct! ${count(hour, 'hours')}`) },
      { ask: L('මිනිත්තු කීයද? කළු කටුව බලන්න', 'How many minutes? Look at the black hand'), before: L('මිනිත්තු', 'Minutes'), answer: minute, zeros: 'may', hint: L('එක අංකයකට මිනිත්තු 5යි. කටුව පහු කරපු පුංචි ඉරි ගණන් කරන්න', 'Each number is 5 minutes. Count the short lines the hand has passed'), praise: L(`හරි! මිනිත්තු ${minute}යි`, `Correct! ${count(minute, 'minutes')}`) },
      { ask: L('තත්පර කීයද? රතු කටුව බලන්න', 'How many seconds? Look at the red hand'), before: L('තත්පර', 'Seconds'), answer: second, zeros: 'may', hint: L('එක අංකයකට තත්පර 5යි. ඉතුරු පුංචි ඉරි ටිකත් එකතු කරන්න', 'Each number is 5 seconds. Add the short lines that are left too'), praise: L(`හරි! පැය ${hour}යි මිනිත්තු ${minute}යි තත්පර ${second}යි`, `Correct! ${count(hour, 'hours')} ${count(minute, 'minutes')} ${count(second, 'seconds')}`) },
    ],
  }
}

/** p. 99: a unit that suits each thing we do. */
const UNITS = [L('තත්පර', 'seconds'), L('මිනිත්තු', 'minutes'), L('පැය', 'hours'), L('දින', 'days'), L('සති', 'weeks'), L('අවුරුදු', 'years')]
const unit = (text: string, right: string[], hint: string): Question => ({ text, steps: [{ options: UNITS, right, hint, praise: L(`හරි! ${right[0]} වලින් කියන එක ලේසියි`, `Correct! It is easy to tell it in ${right[0]}`) }] })
export const DEEDS: Question[] = [
  unit(L('එක පාරක් හුස්ම අරන් පිට කරන්න යන කාලය', 'Time you need to exhale and inhale once'), [L('තත්පර', 'seconds')], L('ඔයා ම එක හුස්මක් ගන්න. ඒක හරි ඉක්මන්!', 'Take one breath yourself. It is very quick!')),
  unit(L('පාසලේ දිවා ආහාරයට වෙන් කරපු කාලය', 'Time allocated for the interval in your school'), [L('මිනිත්තු', 'minutes')], L('පැයක්වත් යන්නේ නැහැ', 'It is less than an hour')),
  unit(L('දවසකට පාසලේ ඉන්න කාලය', 'Time you spend per day in the school'), [L('පැය', 'hours')], L('උදේ ඉඳන් දවල් වෙනකල්', 'From the morning until the afternoon')),
  unit(L('පොතක් කියවන්න යන කාලය', 'Time you spend to read a story book'), [L('පැය', 'hours'), L('දින', 'days'), L('සති', 'weeks')], L('එක හුස්මට කියවන්න බැහැ. ඒත් අවුරුදු ගණනකුත් නෙවෙයි', 'You cannot read it in one breath. But it does not take years either')),
  unit(L('පාසල් වාරයක කාලය', 'Duration of a school term'), [L('සති', 'weeks')], L('මාස කීපයක් යනවා, ඒත් අවුරුද්දකට අඩුයි', 'It takes a few months, but less than a year')),
  unit(L('පාසලේ එක ශ්‍රේණියක ඉගෙන ගන්න කාලය', 'Time period you study in one grade of the school'), [L('අවුරුදු', 'years')], L('ඊළඟ ශ්‍රේණියට යන්නේ කවදද?', 'When do you go to the next grade?')),
]

/** p. 115 and p. 117. */
export const TO_24 = [at(0, 20), at(7, 45), at(10, 30), at(11, 55), at(12, 42), at(14, 15), at(21, 10)]
export const TO_12 = [at(2, 5), at(7, 45), at(11, 59), at(16, 16), at(5, 10, 30), at(10, 30, 48), at(18, 55, 5), at(23, 20, 45)]
const HALVES = [L('පෙරවරු (පෙ.ව.)', 'Ante meridiem (a.m.)'), L('පස්වරු (ප.ව.)', 'Post meridiem (p.m.)')]
export const to24 = (time: number): Question => {
  const { hour } = partsOf(time)
  return {
    text: L(`${spoken(time)}, පැය 24 ඔරලෝසුවේ කීයද?`, `What is ${spoken(time)} in the 24 - hour clock?`), steps: [{
      before: L('පැය', ''), after: `: ${two(partsOf(time).minute)}`, answer: hour, zeros: 'must', praise: L(`හරි! ${digital(time)}`, `Correct! ${digital(time)}`),
      hint: hour === 0 ? L('මධ්‍යම රාත්‍රි 12 කියන්නේ අලුත් දවසේ පටන් ගැන්ම, ඒ කියන්නේ 0', '12 midnight is the start of a new day, and that is 0') : hour < 13 ? L('දවල් 12 වෙනකල් පැය ගණන වෙනස් වෙන්නේ නැහැ', 'Until 12 noon the hours do not change') : L('පස්වරු නම් පැය ගණනට 12ක් එකතු කරන්න. රතු අංක බලන්න', 'For p.m., add 12 to the hours. Look at the red numbers'),
    }],
  }
}
export const to12 = (time: number): Question => {
  const { hour, second } = partsOf(time)
  const long = second > 0
  return {
    text: L(`${digital(time, long)}, පැය 12 ඔරලෝසුවෙන් කියමු`, `Express ${digital(time, long)} in terms of the 12 - hour clock`), steps: [
      { options: HALVES, right: [HALVES[hour < 12 ? 0 : 1]], hint: L('12:00 දවල් 12යි. ඊට කලින්ද, පස්සෙද?', '12:00 is 12 noon. Is this before or after it?'), praise: L('හරි! දැන් පැය ගණන', 'Correct! Now the hours') },
      { before: hour < 12 ? L('පෙ.ව.', '') : L('ප.ව.', ''), after: `. ${two(partsOf(time).minute)}${long ? ` . ${two(second)}` : ''}${L('', hour < 12 ? ' a.m.' : ' p.m.')}`, answer: hour % 12 || 12, hint: hour > 12 ? L('පැය ගණනින් 12ක් අඩු කරන්න', 'Subtract 12 from the hours') : L('පෙරවරු නම් පැය ගණන එහෙම ම යි', 'For a.m., the hours stay the same'), praise: L(`හරි! ${spoken(time, long)}`, `Correct! ${spoken(time, long)}`) },
    ],
  }
}

/** Seconds the sun moves at a time: a finger brings it to a ten, and the buttons go minute by minute. */
const TEN = 600
const DAY = at(24)
export const dragged = (time: number) => Math.max(0, Math.min(DAY, Math.round(time / TEN) * TEN))
/** One minute on or back, or to the next full ten while a button is held. */
export function nudged(time: number, by: 1 | -1, big: boolean) {
  const to = !big ? time + by * 60 : by > 0 ? (Math.floor(time / TEN) + 1) * TEN : (Math.ceil(time / TEN) - 1) * TEN
  return Math.max(0, Math.min(DAY, to))
}

/** pp. 111-114 and 116: morning and afternoon. A time that the question names has to be `exact`; the others are found by looking at the sky. */
export const SUNS = [
  { text: L('හිරු උදාව පෙ.ව. 6.38ට ගන්න', 'Move to the sunrise at 6.38 a.m.'), time: at(6, 38), exact: true, said: L('හිරු උදාව, පෙරවරු 6.38', 'The sun rises at 6.38 ante meridiem') },
  { text: L('ඉර මුදුන් වෙන වේලාවට ගන්න', 'Move to the time when the sun is at the top'), time: at(12), exact: false, said: L('මධ්‍යාහ්න 12. මෙතනින් පස්වරුව පටන් ගන්නවා', '12 noon. Post meridiem starts here') },
  { text: L('හිරු බැසීම ප.ව. 6.38ට ගන්න', 'Move to the sunset at 6.38 p.m.'), time: at(18, 38), exact: true, said: L('හිරු බැසීම, පස්වරු 6.38', 'The sunset is at 6.38 post meridiem') },
  { text: L('දවස අවසන් වෙන වේලාවට ගන්න', 'Move to the time when the day ends'), time: at(24), exact: false, said: L('මධ්‍යම රාත්‍රි 12. දවස ඉවරයි, අලුත් දවසක් පටන් ගන්නවා', '12 midnight. The day is over, and a new day starts') },
]
const half = (text: string, evening: boolean): Question => ({ text, steps: [{ options: HALVES, right: [HALVES[evening ? 1 : 0]], hint: L('දවල් 12ට කලින්ද, පස්සෙද?', 'Is it before or after 12 noon?'), praise: evening ? L('හරි! දවල් 12 ඉඳන් රෑ 12 වෙනකල් පස්වරු', 'Correct! From 12 noon to 12 midnight is post meridiem (p.m.)') : L('හරි! රෑ 12 ඉඳන් දවල් 12 වෙනකල් පෙරවරු', 'Correct! From 12 midnight to 12 noon is ante meridiem (a.m.)') }] })
export const HALF_DAYS: Question[] = [
  { text: L('දවසකට පැය කීයද?', 'How many hours are in a day?'), steps: [{ before: L('පැය', 'Hours'), answer: 24, hint: L('පැය කටුව වට 2ක් යනවා', 'The hour hand goes 2 rounds'), praise: L('හරි! පැය 24යි', 'Correct! 24 hours') }] },
  { text: L('ඒක සමාන කොටස් දෙකකට බෙදුවාම, එක වරුවකට පැය කීයද?', 'When these hours are divided into two equal parts, how many hours belong to one part?'), steps: [{ before: '24 ÷ 2 =', after: L('පැය', 'hours'), answer: 12, hint: L('24න් බාගයක් හොයන්න', 'Find half of 24'), praise: L('හරි! දින 1 = වරු 2 = පැය 24', 'Correct! 1 day = 2 periods = 24 hours') }] },
  half(L('උදෑසන ආහාරය ගන්න පටන් ගන්න වේලාව', 'Your breakfast time'), false), half(L('පාසල ආරම්භ කරන වේලාව', 'Starting time of the school'), false), half(L('පාසල නිම වෙලා ගෙදර එන වේලාව', 'Time to come home after school'), true), half(L('සෙල්ලම් කරලා අවසන් වෙන වේලාව', 'Time to finish playing'), true), half(L('නින්දට යන වේලාව', 'Bed time'), true),
]

/** p. 118. `today` is filled in when the level opens. */
export interface Stamp { question: Question; tiles: string }
const dateSteps = (y: number, m: number, d: number, month: string): Step[] => [
  { before: L('වර්ෂය', 'Year'), answer: y, hint: L('මුලින් ම එන්නේ වර්ෂය, ඉලක්කම් 4න්', 'The year comes first, with 4 digits'), praise: L('හරි! දැන් මාසය', 'Correct! Now the month') },
  { before: `${y} -`, after: '- __', answer: m, zeros: 'must', hint: L(`${month} අවුරුද්දේ කීවෙනි මාසයද?`, `Which month of the year is ${month}?`), praise: L(`හරි! ${two(m)} කියලා ඉලක්කම් දෙකෙන් ලියනවා. දැන් දිනය`, `Correct! It is written with two digits, ${two(m)}. Now the date`) },
  { before: `${y}-${two(m)} -`, answer: d, zeros: 'must', hint: L('අන්තිමට එන්නේ දිනය', 'The date comes last'), praise: L(`හරි! ${y}-${two(m)}-${two(d)}`, `Correct! ${y}-${two(m)}-${two(d)}`) },
]
const MONTHS = [L('ජනවාරි', 'January'), L('පෙබරවාරි', 'February'), L('මාර්තු', 'March'), L('අප්‍රේල්', 'April'), L('මැයි', 'May'), L('ජූනි', 'June'), L('ජූලි', 'July'), L('අගෝස්තු', 'August'), L('සැප්තැම්බර්', 'September'), L('ඔක්තෝබර්', 'October'), L('නොවැම්බර්', 'November'), L('දෙසැම්බර්', 'December')]
const stamp = (text: string, y: number, m: number, d: number): Stamp => ({ tiles: `${y}-${two(m)}-${two(d)}`, question: { text: L(`${text}: ${y} ${MONTHS[m - 1]} ${d}. සම්මත ආකාරයට ලියමු`, `${text}: ${MONTHS[m - 1]} ${d}, ${y}. Write it in standard form`), steps: dateSteps(y, m, d, MONTHS[m - 1]) } })
export const stampsOf = (today: Date): Stamp[] => [
  { tiles: '', question: { text: L('සතියකට දින කීයද?', 'How many days make 1 week?'), steps: [{ before: L('දින', ''), after: L('= සති 1', 'days = 1 week'), answer: 7, hint: L('සඳුදා ඉඳන් ඉරිදා වෙනකල් ගණන් කරන්න', 'Count from Monday to Sunday'), praise: L('හරි! දින 7 = සති 1', 'Correct! 7 days = 1 week') }] } },
  { tiles: '', question: { text: L('අවුරුද්දකට මාස කීයද?', 'How many months make 1 year?'), steps: [{ before: L('මාස', ''), after: L('= අවුරුදු 1', 'months = 1 year'), answer: 12, hint: L('ජනවාරි ඉඳන් දෙසැම්බර් වෙනකල් ගණන් කරන්න', 'Count from January to December'), praise: L('හරි! මාස 12 = අවුරුදු 1', 'Correct! 12 months = 1 year') }] } },
  stamp(L('පොතේ උදාහරණය', 'The example in the book'), 2024, 12, 1),
  stamp(L('ශ්‍රී ලංකාවට නිදහස ලැබුණු දිනය', 'The independence day of Sri Lanka'), 1948, 2, 4),
  stamp(L('අද දිනය', 'Today\'s date'), today.getFullYear(), today.getMonth() + 1, today.getDate()),
  stamp(L('අලුත් ගෙදරට මුල්ගල තියපු දිනය', 'The day the foundation stone was laid for the new house'), 2021, 3, L(18, 8)),
  {
    tiles: '06:21:30', question: {
      text: L('මුල්ගල තිබ්බේ පෙ.ව. 6ට මිනිත්තු 21යි තත්පර 30ක් පහු වෙලා. වේලාව සම්මත ආකාරයට ලියමු', 'The foundation stone was laid 21 minutes and 30 seconds after 6 a.m. Write the time in standard form'), steps: [
        { before: L('පැය', 'Hours'), answer: 6, zeros: 'must', hint: L('පෙරවරු 6 නම්, පැය 24 ඔරලෝසුවෙත් 6යි', 'For 6 a.m., the 24 - hour clock also shows 6'), praise: L('හරි! 06 කියලා ඉලක්කම් දෙකෙන් ලියනවා', 'Correct! It is written with two digits, 06') },
        { before: '06 :', answer: 21, zeros: 'must', hint: L('දැන් මිනිත්තු', 'Now the minutes'), praise: L('හරි! දැන් තත්පර', 'Correct! Now the seconds') }, { before: '06:21 :', answer: 30, zeros: 'must', hint: L('අන්තිමට තත්පර', 'The seconds come last'), praise: L('හරි! 06:21:30', 'Correct! 06:21:30') },
      ],
    },
  },
]
/** The tiles that are known after some steps. A step fills everything up to the next mark. */
export const shownTiles = (tiles: string, steps: number) => (tiles.match(/[^-:]*[-:]|[^-:]+/g) ?? []).slice(0, steps).join('')

/** p. 120. */
export const CHESS = { from: at(10, 30), to: at(13, 30) }
export const chess: Question = {
  text: L('චෙස් තරගාවලිය පෙ.ව. 10.30ට පටන් අරන් ප.ව. 1.30ට ඉවර වුණා. කොච්චර වෙලා තිබුණද?', 'The inter school chess tournament was started at 10.30 a.m. and finished at 1.30 p.m. How long was it held?'), steps: [
    { before: L('ආරම්භය', 'Started'), after: ': 30', answer: 10, zeros: 'must', hint: L('පෙරවරු 10 නම්, පැය 24 ඔරලෝසුවෙත් 10යි', 'For 10 a.m., the 24 - hour clock also shows 10'), praise: L('හරි! ආරම්භය 10:30', 'Correct! It started at 10:30') },
    { before: L('අවසානය', 'Ended'), after: ': 30', answer: 13, zeros: 'must', hint: L('පස්වරු නම් 12ක් එකතු කරන්න', 'For p.m., add 12'), praise: L('හරි! අවසානය 13:30', 'Correct! It ended at 13:30') },
    { before: L('13:30 − 10:30 = පැය', '13:30 − 10:30 = hours'), answer: 3, hint: L('අවසන් වේලාවෙන් ආරම්භක වේලාව අඩු කරන්න', 'Elapsed time is the ended time minus the started time'), praise: L('හරි! චෙස් තරගාවලිය පැය 3ක් තිබුණා', 'Correct! The chess tournament was held for 3 hours') },
  ],
}
