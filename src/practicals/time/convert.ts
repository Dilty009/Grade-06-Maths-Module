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
const [SEC, MIN, HOUR, DAY] = ['තත්පර', 'මිනිත්තු', 'පැය', 'දින']
/** p. 109 asks about the current year. */
const YEAR = new Date(new Date().getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365
const minutes = { big: MIN, small: SEC, per: 60 }
const hours = { big: HOUR, small: MIN, per: 60 }
const days = { big: DAY, small: HOUR, per: 24 }

// All amounts and stories are the pupils' textbook's.
export const CONVERSIONS: Conversion[] = [
  { id: '1', page: '102', ...minutes, way: 'up', amounts: [2, 15, 5, 9, 45, 60, 20, 30], stories: { 6: 'පාසල් විවේක කාලය මිනිත්තු 20යි', 7: 'තරුෂ දවසකට මිනිත්තු 30ක් ව්‍යායාම කරනවා' } },
  { id: '2', page: '102-103', ...minutes, way: 'down', amounts: [240, 420, 120, 300, 3600, 4800] },
  { id: '3', page: '103', ...minutes, way: 'split', amounts: [90, 375, 85, 140, 305, 500] },
  { id: '4', page: '104', ...minutes, way: 'join', amounts: [[2, 30], [10, 8], [5, 20], [11, 14], [25, 5], [55, 50], [20, 30]], stories: { 6: 'සරඹ සංදර්ශනයේ සංගීතය මිනිත්තු 20යි තත්පර 30ක් වාදනය වුණා' } },
  { id: '5', page: '105', ...hours, way: 'up', amounts: [4, 13, 6, 12, 30, 72] },
  { id: '6', page: '106', ...hours, way: 'down', amounts: [120, 300, 180, 360, 480, 600, 120], stories: { 6: 'බිනර පාසල් වැඩවලට මිනිත්තු 120ක් යොදවනවා' } },
  { id: '7', page: '106-107', ...hours, way: 'split', amounts: [100, 345, 150, 245, 400, 666, 75], stories: { 6: 'ගුරුතුමිය ක්‍රියාකාරකමට මිනිත්තු 75ක් දුන්නා' } },
  { id: '8', page: '107-108', ...hours, way: 'join', amounts: [[2, 40], [11, 5], [5, 15], [10, 8], [18, 20], [24, 5]] },
  { id: '9', page: '108-109', ...days, way: 'up', amounts: [4, 11, 5, 7, 14, 30, YEAR], stories: { 6: `මේ අවුරුද්දට දින ${YEAR}යි` } },
  { id: '10', page: '109', ...days, way: 'down', amounts: [72, 120, 48, 96, 240, 576] },
  { id: '11', page: '110', ...days, way: 'split', amounts: [50, 85, 60, 99, 245, 360] },
  { id: '12', page: '110-111', ...days, way: 'join', amounts: [[1, 3], [7, 12], [2, 8], [5, 10], [10, 21], [30, 15]] },
]
/** p. 105: the last two questions about hours reach down to seconds. */
const TO_SECONDS: Question[] = [
  {
    text: 'දවසකට පාසලේ ඉන්නේ පැය 6යි. ඒක තත්පර කීයද?', steps: [
      { before: '6 × 60 =', after: MIN, answer: 360, hint: 'පැය 1ක් මිනිත්තු 60යි', praise: 'හරි! දැන් මිනිත්තු 360, තත්පර කරමු' },
      { before: '360 × 60 =', after: SEC, answer: 21600, hint: '36 × 6 හොයලා, අගට 0 දෙකක් දාන්න', praise: 'හරි! පැය 6 = තත්පර 21 600' },
    ],
  },
  {
    text: '2020 ඔලිම්පික් මැරතන් තරගය කිප්චෝගේ නිම කළේ පැය 2යි මිනිත්තු 8යි තත්පර 38කින්. ඒක තත්පර කීයද?', steps: [
      { before: '2 × 60 + 8 =', after: MIN, answer: 128, hint: 'පැය 2 මුලින් මිනිත්තු කරලා, 8ක් එකතු කරන්න', praise: 'හරි! මිනිත්තු 128යි තත්පර 38යි' },
      { before: '128 × 60 =', after: SEC, answer: 7680, hint: '128 × 6 හොයලා, අගට 0ක් දාන්න', praise: 'හරි! දැන් තත්පර 38 එකතු කරමු' },
      { before: '7 680 + 38 =', after: SEC, answer: 7718, hint: 'තත්පර 38 එකතු කරන්න', praise: 'හරි! කිප්චෝගේ දිව්වේ තත්පර 7 718ක්' },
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
    const mixed = amount.rest ? `${big} ${amount.big}යි ${small} ${amount.rest}` : `${big} ${amount.big}`
    const given = way === 'up' || way === 'join' ? mixed : `${small} ${spaced(total)}`
    const wanted = way === 'up' || way === 'join' ? small : way === 'down' ? big : `${big} සහ ${small}`
    const steps: Step[] = []
    if (i === 0) steps.push({ before: `${big} 1 =`, after: small, answer: per, hint: `${big} 1ක ${small} ${per}ක් තියෙනවා`, praise: `හරි! ${big} 1 = ${small} ${per}` })
    if (way === 'up' || way === 'join') {
      const last = way === 'up'
      steps.push({ before: `${amount.big} × ${per} =`, after: small, answer: amount.big * per, hint: `${per} ඒවා ${amount.big}ක් එකතු කරන්න`, praise: last ? `හරි! ${mixed} = ${small} ${spaced(total)}` : `හරි! තව ${small} ${amount.rest}ක් තියෙනවා` })
      if (!last) steps.push({ before: `${spaced(amount.big * per)} + ${amount.rest} =`, after: small, answer: total, hint: 'තනියට තියෙන ටිකත් එකතු කරන්න', praise: `හරි! ${mixed} = ${small} ${spaced(total)}` })
    } else if (way === 'down') {
      steps.push({ before: `${spaced(total)} ÷ ${per} =`, after: big, answer: amount.big, hint: `${total} ඇතුළේ ${per} ඒවා කීයක් තියෙනවද?`, praise: `හරි! ${small} ${spaced(total)} = ${big} ${amount.big}` })
    } else {
      steps.push({ ask: `${small} ${total} ඇතුළේ සම්පූර්ණ ${big} කීයක් තියෙනවද?`, before: big, answer: amount.big, hint: `${per}, ${per * 2}, ${per * 3} වගේ ${per} ගුණාකාර හිතන්න. ${total} පන්නන්න එපා`, praise: `හරි! ${amount.big} × ${per} = ${amount.big * per}` })
      steps.push({ before: `${total} − ${amount.big * per} =`, after: small, answer: amount.rest, hint: `${total} වලින් ${amount.big * per}ක් අඩු කරන්න`, praise: amount.rest ? `හරි! ${small} ${total} = ${mixed}` : `හරි! ඉතුරු නැහැ. ${small} ${total} = ${mixed}` })
    }
    const story = stories?.[i]
    return { text: story ? `${story}. ඒක ${wanted} වලින් කීයද?` : `${given}, ${wanted} වලින් කියමු`, steps }
  })
  return conversion.id === '5' ? [...made, ...TO_SECONDS] : made
}
