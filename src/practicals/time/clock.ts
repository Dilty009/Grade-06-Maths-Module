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
    show: { from: START, to: START + 60 }, question: { text: L('ඔරලෝසුව බලන්න. වේගයෙන් ම කරකැවෙන කටුව කුමක් ද?', 'Which is the fastest hand in a clock? Look at the clock'), steps: [{ options: [L('පැය කටුව', 'Hour hand'), L('මිනිත්තු කටුව', 'Minute hand'), L('තත්පර කටුව', 'Second hand')], right: [L('තත්පර කටුව', 'Second hand')], hint: L('රතු කටුව බලන්න', 'Look at the red hand'), praise: L('නිවැරදියි! රතු කටුව තත්පර කටුව වේ', 'Correct! The red one is the second hand') }] },
  },
  { show: { from: START, to: START + 3600 }, question: { text: L('නිල් පාට, කෙටි කටුව කුමක් ද?', 'Which is the short blue hand?'), steps: [{ options: [L('පැය කටුව', 'Hour hand'), L('මිනිත්තු කටුව', 'Minute hand'), L('තත්පර කටුව', 'Second hand')], right: [L('පැය කටුව', 'Hour hand')], hint: L('කළු කටුව එක් සම්පූර්ණ වටයක් කරකැවුණු විට, මෙම කටුව එක් අංකයක් ඉදිරියට යයි', 'When the black hand goes one whole round, this one moves on by one number'), praise: L('නිවැරදියි! කෙටි කටුව පැය කටුව ද, දිග කළු කටුව මිනිත්තු කටුව ද වේ', 'Correct! The short one is the hour hand, and the long black one is the minute hand') }] } },
  { show: { from: START, to: START }, question: { text: L('ඔරලෝසුව වටා ඇති කුඩා ඉරිවලින් එය සමාන කොටස් කීයකට බෙදා තිබේ ද?', 'Into how many equal parts is the outer circle of the clock divided by the short lines?'), steps: [{ after: L('කට', 'equal parts'), answer: 60, hint: L('අංක 12කි. එක ළඟ අංක දෙකක් අතර කොටස් 5කි', 'There are 12 numbers, with 5 parts between two numbers'), praise: L('නිවැරදියි! කොටස් 60කි', 'Correct! 60 parts') }] } },
  { show: { from: START, to: START }, question: { text: L('එක ළඟ ඇති අංක දෙකක් අතර ඇති සමාන කොටස් ගණන කීය ද?', 'How many equal parts are between two consecutive numbers?'), steps: [{ answer: 5, hint: L('12 සිට 1 දක්වා ඇති කුඩා කොටස් ගණන් කරන්න', 'Count the small parts from 12 to 1'), praise: L('නිවැරදියි! කොටස් 5කි', 'Correct! 5 parts') }] } },
  { show: { from: START, to: START + 5 }, question: { text: L('තත්පර කටුවට එක් කුඩා ඉරක සිට මීළඟ ඉරට යාමට තත්පර කීයක් ගත වේ ද?', 'How many seconds does the second hand take to move from one short line to the next?'), steps: [{ before: L('තත්පර', 'Seconds'), answer: 1, hint: L('සම්පූර්ණ වටයට තත්පර 60කි. එහි කොටස් 60කි', 'The whole circle is 60 seconds, and it has 60 parts'), praise: L('නිවැරදියි! තත්පර 1කි', 'Correct! 1 second') }] } },
  { show: { from: START, to: START + 60 }, question: { text: L('තත්පර කටුව එක් සම්පූර්ණ වටයක් කරකැවෙන විට, මිනිත්තු කටුව මිනිත්තු කීයක් ඉදිරියට යයි ද?', 'When the second hand rotates one whole round, how far does the minute hand move?'), steps: [{ before: L('මිනිත්තු', 'Minutes'), answer: 1, hint: L('තත්පර 60ක් යනු මිනිත්තු කීයක් ද?', 'How many minutes are 60 seconds?'), praise: L('නිවැරදියි! මිනිත්තු 1 = තත්පර 60', 'Correct! 1 minute = 60 seconds') }] } },
  { show: { from: START, to: START + 3600 }, question: { text: L('මිනිත්තු කටුව එක් සම්පූර්ණ වටයක් කරකැවෙන විට, පැය කටුව පැය කීයක් ඉදිරියට යයි ද?', 'When the minute hand rotates one whole round, how far does the hour hand move?'), steps: [{ before: L('පැය', 'Hours'), answer: 1, hint: L('මිනිත්තු 60ක් යනු පැය කීයක් ද?', 'How many hours are 60 minutes?'), praise: L('නිවැරදියි! පැය 1 = මිනිත්තු 60', 'Correct! 1 hour = 60 minutes') }] } },
  { show: { from: 0, to: 86400 }, question: { text: L('දින 1ක් තුළ පැය කටුව සම්පූර්ණ වට කීයක් කරකැවේ ද?', 'How many whole rounds of the hour hand make one day?'), steps: [{ before: L('වට', 'Rounds'), answer: 2, hint: L('එක් වටයක් පැය 12කි. දින 1ක පැය 24ක් ඇත', 'One round is 12 hours. A day has 24 hours'), praise: L('නිවැරදියි! වට 2කි. දින 1 = පැය 24', 'Correct! 2 rounds. 1 day = 24 hours') }] } },
]

/** p. 100: the four clocks. Read off the pictures. */
export const FACES = [at(1, 15, 58), at(8, 28, 12), at(10, 0, 15), at(3, 30, 56)]
export const readingOf = (time: number): Question => {
  const { hour, minute, second } = partsOf(time)
  return {
    text: L('මෙම ඔරලෝසුවෙන් දැක්වෙන වේලාව ලියන්න', 'What time does this clock show?'), steps: [
      { ask: L('පැය ගණන කීය ද? නිල් කටුව බලන්න', 'How many hours? Look at the blue hand'), before: L('පැය', 'Hours'), answer: hour, zeros: 'may', hint: L('නිල් කටුව අවසන් වරට පසු කළ අංකය බලන්න', 'Look at the last number the blue hand has passed'), praise: L(`නිවැරදියි! පැය ${hour}යි`, `Correct! ${count(hour, 'hours')}`) },
      { ask: L('මිනිත්තු ගණන කීය ද? කළු කටුව බලන්න', 'How many minutes? Look at the black hand'), before: L('මිනිත්තු', 'Minutes'), answer: minute, zeros: 'may', hint: L('අංක දෙකක් අතර මිනිත්තු 5කි. කටුව පසු කළ කුඩා ඉරි ගණන් කරන්න', 'Each number is 5 minutes. Count the short lines the hand has passed'), praise: L(`නිවැරදියි! මිනිත්තු ${minute}යි`, `Correct! ${count(minute, 'minutes')}`) },
      { ask: L('තත්පර ගණන කීය ද? රතු කටුව බලන්න', 'How many seconds? Look at the red hand'), before: L('තත්පර', 'Seconds'), answer: second, zeros: 'may', hint: L('අංක දෙකක් අතර තත්පර 5කි. ඉතිරි කුඩා ඉරි ද එකතු කරන්න', 'Each number is 5 seconds. Add the short lines that are left too'), praise: L(`නිවැරදියි! පැය ${hour}යි මිනිත්තු ${minute}යි තත්පර ${second}යි`, `Correct! ${count(hour, 'hours')} ${count(minute, 'minutes')} ${count(second, 'seconds')}`) },
    ],
  }
}

/** p. 99: a unit that suits each thing we do. */
const UNITS = [L('තත්පර', 'seconds'), L('මිනිත්තු', 'minutes'), L('පැය', 'hours'), L('දින', 'days'), L('සති', 'weeks'), L('අවුරුදු', 'years')]
const unit = (text: string, right: string[], hint: string): Question => ({ text, steps: [{ options: UNITS, right, hint, praise: L(`නිවැරදියි! එම කාලය ${right[0]}වලින් දැක්වීම වඩාත් සුදුසු ය`, `Correct! It is easy to tell it in ${right[0]}`) }] })
export const DEEDS: Question[] = [
  unit(L('වරක් හුස්ම ගෙන පිට කිරීමට ගත වන කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Time you need to exhale and inhale once'), [L('තත්පර', 'seconds')], L('ඔබ ම එක් වරක් හුස්ම ගෙන බලන්න. ඒ සඳහා ගත වන්නේ ඉතා කෙටි කාලයකි', 'Take one breath yourself. It is very quick!')),
  unit(L('පාසලේ දිවා ආහාරය සඳහා වෙන් කළ කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Time allocated for the interval in your school'), [L('මිනිත්තු', 'minutes')], L('ඒ සඳහා පැයකට වඩා අඩු කාලයක් ගත වේ', 'It is less than an hour')),
  unit(L('දිනකට පාසලේ ගත කරන කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Time you spend per day in the school'), [L('පැය', 'hours')], L('උදෑසන සිට දහවල් දක්වා කාලය සිතා බලන්න', 'From the morning until the afternoon')),
  unit(L('කතා පොතක් කියවීමට ගත වන කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Time you spend to read a story book'), [L('පැය', 'hours'), L('දින', 'days'), L('සති', 'weeks')], L('මිනිත්තු කිහිපයකින් කියවා අවසන් කළ නොහැකි ය. එහෙත් වසර ගණනක් ද ගත නොවේ', 'You cannot read it in one breath. But it does not take years either')),
  unit(L('පාසල් වාරයක කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Duration of a school term'), [L('සති', 'weeks')], L('මාස කිහිපයක් ගත වේ. එහෙත් එය අවුරුද්දකට වඩා අඩු ය', 'It takes a few months, but less than a year')),
  unit(L('පාසලේ එක් ශ්‍රේණියක ඉගෙන ගන්නා කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය කුමක් ද?', 'Time period you study in one grade of the school'), [L('අවුරුදු', 'years')], L('ඔබ මීළඟ ශ්‍රේණියට යන්නේ කවදා ද?', 'When do you go to the next grade?')),
]

/** p. 115 and p. 117. */
export const TO_24 = [at(0, 20), at(7, 45), at(10, 30), at(11, 55), at(12, 42), at(14, 15), at(21, 10)]
export const TO_12 = [at(2, 5), at(7, 45), at(11, 59), at(16, 16), at(5, 10, 30), at(10, 30, 48), at(18, 55, 5), at(23, 20, 45)]
const HALVES = [L('පෙරවරු (පෙ.ව.)', 'Ante meridiem (a.m.)'), L('පස්වරු (ප.ව.)', 'Post meridiem (p.m.)')]
export const to24 = (time: number): Question => {
  const { hour } = partsOf(time)
  return {
    text: L(`${spoken(time)} යන වේලාව, පැය 24 ඔරලෝසුවට අනුව ලියන්න`, `What is ${spoken(time)} in the 24 - hour clock?`), steps: [{
      before: L('පැය', ''), after: `: ${two(partsOf(time).minute)}`, answer: hour, zeros: 'must', praise: L(`නිවැරදියි! ${digital(time)}`, `Correct! ${digital(time)}`),
      hint: hour === 0 ? L('මධ්‍යම රාත්‍රී 12 යනු අලුත් දිනයේ ආරම්භය යි. එය 0 ලෙස ලියනු ලැබේ', '12 midnight is the start of a new day, and that is 0') : hour < 13 ? L('මධ්‍යාහ්න 12 තෙක් පැය ගණන වෙනස් නොවේ', 'Until 12 noon the hours do not change') : L('පස්වරු නම් පැය ගණනට 12ක් එකතු කරන්න. රතු අංක බලන්න', 'For p.m., add 12 to the hours. Look at the red numbers'),
    }],
  }
}
export const to12 = (time: number): Question => {
  const { hour, second } = partsOf(time)
  const long = second > 0
  return {
    text: L(`${digital(time, long)} යන වේලාව, පැය 12 ඔරලෝසුවට අනුව ලියන්න`, `Express ${digital(time, long)} in terms of the 12 - hour clock`), steps: [
      { options: HALVES, right: [HALVES[hour < 12 ? 0 : 1]], hint: L('12:00 යනු මධ්‍යාහ්නය යි. මෙම වේලාව ඊට පෙර ද, පසු ද?', '12:00 is 12 noon. Is this before or after it?'), praise: L('නිවැරදියි! දැන් පැය ගණන ලියන්න', 'Correct! Now the hours') },
      { before: hour < 12 ? L('පෙ.ව.', '') : L('ප.ව.', ''), after: `. ${two(partsOf(time).minute)}${long ? ` . ${two(second)}` : ''}${L('', hour < 12 ? ' a.m.' : ' p.m.')}`, answer: hour % 12 || 12, hint: hour > 12 ? L('පැය ගණනින් 12ක් අඩු කරන්න', 'Subtract 12 from the hours') : L('පෙරවරු නම් පැය ගණන වෙනස් නොවේ', 'For a.m., the hours stay the same'), praise: L(`නිවැරදියි! ${spoken(time, long)}`, `Correct! ${spoken(time, long)}`) },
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
  { text: L('හිරු උදා වන වේලාව පෙ.ව. 6.38 යි. හිරු එම වේලාවට ගෙන යන්න', 'Move to the sunrise at 6.38 a.m.'), time: at(6, 38), exact: true, said: L('හිරු උදාව, පෙරවරු 6.38', 'The sun rises at 6.38 ante meridiem') },
  { text: L('හිරු ඉහළින් ම පිහිටන වේලාවට හිරු ගෙන යන්න', 'Move to the time when the sun is at the top'), time: at(12), exact: false, said: L('මධ්‍යාහ්න 12. පස්වරුව ආරම්භ වන්නේ මෙතැනින් ය', '12 noon. Post meridiem starts here') },
  { text: L('හිරු බැස යන වේලාව ප.ව. 6.38 යි. හිරු එම වේලාවට ගෙන යන්න', 'Move to the sunset at 6.38 p.m.'), time: at(18, 38), exact: true, said: L('හිරු බැසීම, පස්වරු 6.38', 'The sunset is at 6.38 post meridiem') },
  { text: L('දිනය අවසන් වන වේලාවට හිරු ගෙන යන්න', 'Move to the time when the day ends'), time: at(24), exact: false, said: L('මධ්‍යම රාත්‍රී 12. දිනය අවසන් වී, අලුත් දිනයක් ආරම්භ වේ', '12 midnight. The day is over, and a new day starts') },
]
const half = (text: string, evening: boolean): Question => ({ text, steps: [{ options: HALVES, right: [HALVES[evening ? 1 : 0]], hint: L('එම වේලාව මධ්‍යාහ්න 12ට පෙර ද, පසු ද?', 'Is it before or after 12 noon?'), praise: evening ? L('නිවැරදියි! මධ්‍යාහ්න 12 සිට මධ්‍යම රාත්‍රී 12 දක්වා කාලය පස්වරුව යි', 'Correct! From 12 noon to 12 midnight is post meridiem (p.m.)') : L('නිවැරදියි! මධ්‍යම රාත්‍රී 12 සිට මධ්‍යාහ්න 12 දක්වා කාලය පෙරවරුව යි', 'Correct! From 12 midnight to 12 noon is ante meridiem (a.m.)') }] })
export const HALF_DAYS: Question[] = [
  { text: L('දින 1ක ඇති පැය ගණන කීය ද?', 'How many hours are in a day?'), steps: [{ before: L('පැය', 'Hours'), answer: 24, hint: L('දින 1ක් තුළ පැය කටුව වට 2ක් කරකැවේ', 'The hour hand goes 2 rounds'), praise: L('නිවැරදියි! පැය 24කි', 'Correct! 24 hours') }] },
  { text: L('දින 1ක ඇති පැය ගණන සමාන කොටස් දෙකකට බෙදූ විට, එක් වරුවකට අයත් පැය ගණන කීය ද?', 'When these hours are divided into two equal parts, how many hours belong to one part?'), steps: [{ before: '24 ÷ 2 =', after: L('පැය', 'hours'), answer: 12, hint: L('24න් අඩක් සොයන්න', 'Find half of 24'), praise: L('නිවැරදියි! දින 1 = වරු 2 = පැය 24', 'Correct! 1 day = 2 periods = 24 hours') }] },
  half(L('ඔබ උදෑසන ආහාරය ගන්නා වේලාව අයත් වන්නේ පෙරවරුවට ද, පස්වරුවට ද?', 'Your breakfast time'), false), half(L('පාසල ආරම්භ වන වේලාව අයත් වන්නේ පෙරවරුවට ද, පස්වරුවට ද?', 'Starting time of the school'), false), half(L('පාසල නිම වී නිවසට පැමිණෙන වේලාව අයත් වන්නේ පෙරවරුවට ද, පස්වරුවට ද?', 'Time to come home after school'), true), half(L('ක්‍රීඩා කර අවසන් වන වේලාව අයත් වන්නේ පෙරවරුවට ද, පස්වරුවට ද?', 'Time to finish playing'), true), half(L('නින්දට යන වේලාව අයත් වන්නේ පෙරවරුවට ද, පස්වරුවට ද?', 'Bed time'), true),
]

/** p. 118. `today` is filled in when the level opens. */
export interface Stamp { question: Question; tiles: string }
const dateSteps = (y: number, m: number, d: number, month: string): Step[] => [
  { before: L('වර්ෂය', 'Year'), answer: y, hint: L('පළමුව ලියන්නේ වර්ෂය යි. එය ඉලක්කම් 4කින් ලියන්න', 'The year comes first, with 4 digits'), praise: L('නිවැරදියි! දැන් මාසය ලියන්න', 'Correct! Now the month') },
  { before: `${y} -`, after: '- __', answer: m, zeros: 'must', hint: L(`${month} යනු වර්ෂයේ කීවන මාසය ද?`, `Which month of the year is ${month}?`), praise: L(`නිවැරදියි! මාසය ${two(m)} ලෙස ඉලක්කම් දෙකකින් ලියනු ලැබේ. දැන් දිනය ලියන්න`, `Correct! It is written with two digits, ${two(m)}. Now the date`) },
  { before: `${y}-${two(m)} -`, answer: d, zeros: 'must', hint: L('අවසානයට ලියන්නේ දිනය යි', 'The date comes last'), praise: L(`නිවැරදියි! ${y}-${two(m)}-${two(d)}`, `Correct! ${y}-${two(m)}-${two(d)}`) },
]
const MONTHS = [L('ජනවාරි', 'January'), L('පෙබරවාරි', 'February'), L('මාර්තු', 'March'), L('අප්‍රේල්', 'April'), L('මැයි', 'May'), L('ජූනි', 'June'), L('ජූලි', 'July'), L('අගෝස්තු', 'August'), L('සැප්තැම්බර්', 'September'), L('ඔක්තෝබර්', 'October'), L('නොවැම්බර්', 'November'), L('දෙසැම්බර්', 'December')]
const stamp = (text: string, y: number, m: number, d: number): Stamp => ({ tiles: `${y}-${two(m)}-${two(d)}`, question: { text: L(`${text}: ${y} ${MONTHS[m - 1]} ${d}. එම දිනය සම්මත ආකාරයට ලියන්න`, `${text}: ${MONTHS[m - 1]} ${d}, ${y}. Write it in standard form`), steps: dateSteps(y, m, d, MONTHS[m - 1]) } })
export const stampsOf = (today: Date): Stamp[] => [
  { tiles: '', question: { text: L('සති 1ක ඇති දින ගණන කීය ද?', 'How many days make 1 week?'), steps: [{ before: L('දින', ''), after: L('= සති 1', 'days = 1 week'), answer: 7, hint: L('සඳුදා සිට ඉරිදා දක්වා ගණන් කරන්න', 'Count from Monday to Sunday'), praise: L('නිවැරදියි! දින 7 = සති 1', 'Correct! 7 days = 1 week') }] } },
  { tiles: '', question: { text: L('අවුරුදු 1ක ඇති මාස ගණන කීය ද?', 'How many months make 1 year?'), steps: [{ before: L('මාස', ''), after: L('= අවුරුදු 1', 'months = 1 year'), answer: 12, hint: L('ජනවාරි සිට දෙසැම්බර් දක්වා ගණන් කරන්න', 'Count from January to December'), praise: L('නිවැරදියි! මාස 12 = අවුරුදු 1', 'Correct! 12 months = 1 year') }] } },
  stamp(L('පොතේ උදාහරණය', 'The example in the book'), 2024, 12, 1),
  stamp(L('ශ්‍රී ලංකාවට නිදහස ලැබුණු දිනය', 'The independence day of Sri Lanka'), 1948, 2, 4),
  stamp(L('අද දිනය', 'Today\'s date'), today.getFullYear(), today.getMonth() + 1, today.getDate()),
  stamp(L('අලුත් නිවසට මුල්ගල තැබූ දිනය', 'The day the foundation stone was laid for the new house'), 2021, 3, L(18, 8)),
  {
    tiles: '06:21:30', question: {
      text: L('අලුත් නිවසට මුල්ගල තබන ලද්දේ පෙ.ව. 6ට මිනිත්තු 21යි තත්පර 30කට පසු ව ය. එම වේලාව සම්මත ආකාරයට ලියන්න', 'The foundation stone was laid 21 minutes and 30 seconds after 6 a.m. Write the time in standard form'), steps: [
        { before: L('පැය', 'Hours'), answer: 6, zeros: 'must', hint: L('පෙරවරු 6, පැය 24 ඔරලෝසුවේ ද 6 වේ', 'For 6 a.m., the 24 - hour clock also shows 6'), praise: L('නිවැරදියි! එය 06 ලෙස ඉලක්කම් දෙකකින් ලියනු ලැබේ', 'Correct! It is written with two digits, 06') },
        { before: '06 :', answer: 21, zeros: 'must', hint: L('දැන් මිනිත්තු ගණන ලියන්න', 'Now the minutes'), praise: L('නිවැරදියි! දැන් තත්පර ගණන ලියන්න', 'Correct! Now the seconds') }, { before: '06:21 :', answer: 30, zeros: 'must', hint: L('අවසානයට ලියන්නේ තත්පර ගණන යි', 'The seconds come last'), praise: L('නිවැරදියි! 06:21:30', 'Correct! 06:21:30') },
      ],
    },
  },
]
/** The tiles that are known after some steps. A step fills everything up to the next mark. */
export const shownTiles = (tiles: string, steps: number) => (tiles.match(/[^-:]*[-:]|[^-:]+/g) ?? []).slice(0, steps).join('')

/** p. 120. */
export const CHESS = { from: at(10, 30), to: at(13, 30) }
export const chess: Question = {
  text: L('චෙස් තරගාවලියක් පෙ.ව. 10.30ට ආරම්භ වී ප.ව. 1.30ට අවසන් විය. තරගාවලිය පැවති කාලය කොපමණ ද?', 'The inter school chess tournament was started at 10.30 a.m. and finished at 1.30 p.m. How long was it held?'), steps: [
    { before: L('ආරම්භය', 'Started'), after: ': 30', answer: 10, zeros: 'must', hint: L('පෙරවරු 10, පැය 24 ඔරලෝසුවේ ද 10 වේ', 'For 10 a.m., the 24 - hour clock also shows 10'), praise: L('නිවැරදියි! තරගාවලිය ආරම්භ වූයේ 10:30ට ය', 'Correct! It started at 10:30') },
    { before: L('අවසානය', 'Ended'), after: ': 30', answer: 13, zeros: 'must', hint: L('පස්වරු නම් 12ක් එකතු කරන්න', 'For p.m., add 12'), praise: L('නිවැරදියි! තරගාවලිය අවසන් වූයේ 13:30ට ය', 'Correct! It ended at 13:30') },
    { before: L('13:30 − 10:30 = පැය', '13:30 − 10:30 = hours'), answer: 3, hint: L('අවසන් වූ වේලාවෙන් ආරම්භ වූ වේලාව අඩු කරන්න', 'Elapsed time is the ended time minus the started time'), praise: L('නිවැරදියි! චෙස් තරගාවලිය පැය 3ක් පැවතිණි', 'Correct! The chess tournament was held for 3 hours') },
  ],
}
