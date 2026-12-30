import { count, L } from '../../lang'
import { spaced } from '../place-value/zones'
import type { Question, Step } from '../question'

/** What lies on the table: full hourglasses and the single small units beside them. */
export interface Amount { big: number; rest: number }
type Way = 'up' | 'down' | 'split' | 'join'
export interface Conversion {
  id: string
  page: string
  big: string
  small: string
  per: number
  way: Way
  /** Only the big unit for `up`, only the small one for `down` and `split`, both for `join`. The first ones are worked in the book. */
  amounts: (number | [number, number])[]
  /** Stories of the book, for the amount with that place in the list. */
  stories?: Record<number, string>
}
const [SEC, MIN, HOUR, DAY] = [L('තත්පර', 'seconds'), L('මිනිත්තු', 'minutes'), L('පැය', 'hours'), L('දින', 'days')]
/** p. 109 asks about the current year. */
const YEAR = new Date(new Date().getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365
const minutes = { big: MIN, small: SEC, per: 60 }
const hours = { big: HOUR, small: MIN, per: 60 }
const days = { big: DAY, small: HOUR, per: 24 }

// All amounts and stories are the pupils' textbook's.
export const CONVERSIONS: Conversion[] = [
  { id: '1', page: '102', ...minutes, way: 'up', amounts: [2, 15, 5, 9, 45, 60, 20, 30], stories: { 6: L('පාසල් විවේක කාලය මිනිත්තු 20කි', 'You have a 20 minutes break during school time'), 7: L('තරුෂ දිනකට මිනිත්තු 30ක් ව්‍යායාම සඳහා ගත කරයි', 'Tharusha spends 30 minutes per day on physical exercises') } },
  { id: '2', page: '102-103', ...minutes, way: 'down', amounts: L([240, 420, 120, 300, 3600, 4800], [240, 420, 120, 300, 4800]) },
  { id: '3', page: '103', ...minutes, way: 'split', amounts: [90, 375, 85, 140, 305, 500] },
  { id: '4', page: '104', ...minutes, way: 'join', amounts: [[2, 30], [10, 8], [5, 20], [11, 14], [25, 5], [55, 50], [20, 30]], stories: { 6: L('සරඹ සංදර්ශනයේ සංගීතය මිනිත්තු 20යි තත්පර 30ක් වාදනය විය', 'The music of the drill display was played for 20 minutes and 30 seconds') } },
  { id: '5', page: '105', ...hours, way: 'up', amounts: [4, 13, 6, 12, 30, 72] },
  { id: '6', page: '106', ...hours, way: 'down', amounts: [120, 300, 180, 360, 480, 600, 120], stories: { 6: L('බිනර පාසල් වැඩ සඳහා මිනිත්තු 120ක් ගත කරයි', 'Binara spends 120 minutes to complete the school homework') } },
  { id: '7', page: '106-107', ...hours, way: 'split', amounts: [100, 345, 150, 245, 400, 666, 75], stories: { 6: L('ගුරුතුමිය ක්‍රියාකාරකම සඳහා මිනිත්තු 75ක් ලබා දුන්නා ය', 'The teacher gave the students a task to complete within 75 minutes') } },
  { id: '8', page: '107-108', ...hours, way: 'join', amounts: [[2, 40], [11, 5], [5, 15], [10, 8], [18, 20], [24, 5]] },
  { id: '9', page: '108-109', ...days, way: 'up', amounts: [4, 11, 5, 7, 14, 30, YEAR], stories: { 6: L(`මෙම වර්ෂයේ දින ${YEAR}ක් ඇත`, `This year has ${YEAR} days`) } },
  { id: '10', page: '109', ...days, way: 'down', amounts: [72, 120, 48, 96, 240, 576] },
  { id: '11', page: '110', ...days, way: 'split', amounts: [50, 85, 60, 99, 245, 360] },
  { id: '12', page: '110-111', ...days, way: 'join', amounts: [[1, 3], [7, 12], [2, 8], [5, 10], [10, 21], [30, 15]] },
]
/** p. 105: the last two questions about hours reach down to seconds. */
const TO_SECONDS: Question[] = [
  {
    text: L('ඔබ දිනකට පාසලේ පැය 6ක් ගත කරයි නම්, එම කාලය තත්පර කීයක් ද?', 'You spend 6 hours a day in school. How many seconds is that?'), steps: [
      { before: '6 × 60 =', after: MIN, answer: 360, hint: L('පැය 1ක් මිනිත්තු 60කි', '1 hour is 60 minutes'), praise: L('නිවැරදියි! දැන් මිනිත්තු 360 තත්පරවලින් දක්වමු', 'Correct! Now let us express the 360 minutes in seconds') },
      { before: '360 × 60 =', after: SEC, answer: 21600, hint: L('36 × 6 හි අගය සොයා, අගට 0 දෙකක් යොදන්න', 'Find 36 × 6 and put two 0s at the end'), praise: L('නිවැරදියි! පැය 6 = තත්පර 21 600', 'Correct! 6 hours = 21 600 seconds') },
    ],
  },
  {
    text: L('2020 ඔලිම්පික් මැරතන් තරගය නිම කිරීමට කිප්චෝගේට පැය 2යි මිනිත්තු 8යි තත්පර 38ක් ගත විය. එම කාලය තත්පරවලින් දක්වන්න', 'Kipchoge won the men\'s marathon of the 2020 Tokyo Olympics in 2 hours 8 minutes and 38 seconds. How many seconds is that?'), steps: [
      { before: '2 × 60 + 8 =', after: MIN, answer: 128, hint: L('පළමුව පැය 2 මිනිත්තුවලට හරවා, මිනිත්තු 8ක් එකතු කරන්න', 'First express 2 hours in minutes, then add 8'), praise: L('නිවැරදියි! මිනිත්තු 128යි තත්පර 38යි', 'Correct! 128 minutes and 38 seconds') },
      { before: '128 × 60 =', after: SEC, answer: 7680, hint: L('128 × 6 හි අගය සොයා, අගට 0ක් යොදන්න', 'Find 128 × 6 and put a 0 at the end'), praise: L('නිවැරදියි! දැන් තත්පර 38 එකතු කරමු', 'Correct! Now add the 38 seconds') },
      { before: '7 680 + 38 =', after: SEC, answer: 7718, hint: L('තත්පර 38 එකතු කරන්න', 'Add the 38 seconds'), praise: L('නිවැරදියි! කිප්චෝගේ දිවූ කාලය තත්පර 7 718කි', 'Correct! Kipchoge ran for 7 718 seconds') },
    ],
  },
]
const TO_SECONDS_AMOUNTS: Amount[] = [{ big: 6, rest: 0 }, { big: 2, rest: 8 }]

export const totalOf = ({ big, rest }: Amount, per: number) => big * per + rest
export function amountsOf({ way, per, amounts, id }: Conversion): Amount[] {
  const list = amounts.map((a): Amount => (Array.isArray(a) ? { big: a[0], rest: a[1] } : way === 'up' ? { big: a, rest: 0 } : { big: Math.floor(a / per), rest: a % per }))
  return id === '5' ? [...list, ...TO_SECONDS_AMOUNTS] : list
}

export function questionsOf(conversion: Conversion): Question[] {
  const { big, small, per, way, stories } = conversion
  const made = amountsOf(conversion).slice(0, conversion.amounts.length).map((amount, i): Question => {
    const total = totalOf(amount, per)
    const mixed = amount.rest ? L(`${big} ${amount.big}යි ${small} ${amount.rest}`, `${count(amount.big, big)} and ${count(amount.rest, small)}`) : L(`${big} ${amount.big}`, count(amount.big, big))
    const given = way === 'up' || way === 'join' ? mixed : L(`${small} ${spaced(total)}`, `${spaced(total)} ${small}`)
    const wanted = way === 'up' || way === 'join' ? small : way === 'down' ? big : L(`${big} සහ ${small}`, `${big} and ${small}`)
    const steps: Step[] = []
    if (i === 0) steps.push({ before: L(`${big} 1 =`, `${count(1, big)} =`), after: small, answer: per, hint: L(`${big} 1ක ${small} ${per}ක් ඇත`, `There are ${per} ${small} in ${count(1, big)}`), praise: L(`නිවැරදියි! ${big} 1 = ${small} ${per}`, `Correct! ${count(1, big)} = ${per} ${small}`) })
    if (way === 'up' || way === 'join') {
      const last = way === 'up'
      steps.push({ before: `${amount.big} × ${per} =`, after: small, answer: amount.big * per, hint: L(`${per} ඒවා ${amount.big}ක් එකතු කරන්න`, `Add ${per}, ${amount.big} times`), praise: last ? L(`නිවැරදියි! ${mixed} = ${small} ${spaced(total)}`, `Correct! ${mixed} = ${spaced(total)} ${small}`) : L(`නිවැරදියි! තවත් ${small} ${amount.rest}ක් ඇත`, `Correct! There are ${count(amount.rest, small)} more`) })
      if (!last) steps.push({ before: `${spaced(amount.big * per)} + ${amount.rest} =`, after: small, answer: total, hint: L('ඉතිරි ව ඇති ගණන ද එකතු කරන්න', 'Add the ones on the side too'), praise: L(`නිවැරදියි! ${mixed} = ${small} ${spaced(total)}`, `Correct! ${mixed} = ${spaced(total)} ${small}`) })
    } else if (way === 'down') {
      steps.push({ before: `${spaced(total)} ÷ ${per} =`, after: big, answer: amount.big, hint: L(`${total} තුළ ${per} ඒවා කීයක් තිබේ ද?`, `How many ${per}s are there in ${total}?`), praise: L(`නිවැරදියි! ${small} ${spaced(total)} = ${big} ${amount.big}`, `Correct! ${spaced(total)} ${small} = ${count(amount.big, big)}`) })
    } else {
      steps.push({ ask: L(`${small} ${total} තුළ සම්පූර්ණ ${big} කීයක් තිබේ ද?`, `How many full ${big} are there in ${total} ${small}?`), before: big, answer: amount.big, hint: L(`${per}, ${per * 2}, ${per * 3} වැනි ${per}හි ගුණාකාර සිතන්න. ${total}ට වඩා විශාල සංඛ්‍යා නොගන්න`, `Think of the multiples of ${per}: ${per}, ${per * 2}, ${per * 3}. Do not go past ${total}`), praise: L(`නිවැරදියි! ${amount.big} × ${per} = ${amount.big * per}`, `Correct! ${amount.big} × ${per} = ${amount.big * per}`) })
      steps.push({ before: `${total} − ${amount.big * per} =`, after: small, answer: amount.rest, hint: L(`${total}න් ${amount.big * per}ක් අඩු කරන්න`, `Subtract ${amount.big * per} from ${total}`), praise: amount.rest ? L(`නිවැරදියි! ${small} ${total} = ${mixed}`, `Correct! ${total} ${small} = ${mixed}`) : L(`නිවැරදියි! ඉතිරියක් නැත. ${small} ${total} = ${mixed}`, `Correct! Nothing is left over. ${total} ${small} = ${mixed}`) })
    }
    const story = stories?.[i]
    return { text: story ? L(`${story}. එම කාලය ${wanted}වලින් දක්වන්න`, `${story}. Express that time in ${wanted}`) : L(`${given}, ${wanted}වලින් දක්වන්න`, `Express ${given} in ${wanted}`), steps }
  })
  return conversion.id === '5' ? [...made, ...TO_SECONDS] : made
}
