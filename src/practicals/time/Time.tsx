import { L } from '../../lang'
import { useState, type ReactNode } from 'react'
import { ACTIVITIES, TIME_ADD, TIME_CLOCK, TIME_DATE, TIME_DAY, TIME_ELAPSED, TIME_GLASS, TIME_SUBTRACT } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import { CONVERSIONS } from './convert'
import Day from './Day'
import { Convert, Dates, Digital, Elapsed, Halved, Hands, Reading, Units } from './levels'
import Sums from './Sums'
import { TIME_DIFFERENCES, TIME_SUMS } from './sums'
import Track from './Track'

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: TIME_CLOCK, tone: 'gold', title: L('ටික් ටික් ඔරලෝසුව', 'Tik Tik Tik, the clock'), about: L('කටු තුනෙන් දැක්වෙන දේ හඳුනා ගෙන, වේලාව තත්පරයට ම කියවන්න.', 'Find out what the three hands do, and read the time to the second.'), art: art('🕙', 60, '⏱️') },
  { id: TIME_GLASS, tone: 'blue', title: L('පැය වීදුරු', 'Hourglasses'), about: L('තත්පර, මිනිත්තු, පැය, දින. වැලි ගොඩ වීදුරුවලට පුරවමින් කාලය එක් ඒකකයකින් තවත් ඒකකයකට හරවන්න.', 'Seconds, minutes, hours, days. Fill the sand into hourglasses to change the units.'), art: art('⏳', '=', 60) },
  { id: TIME_DAY, tone: 'rose', title: L('හිරු සහ සඳ', 'The sun and the moon'), about: L('හිරු ගෙන යමින් දවසේ වරු දෙක හඳුනා ගන්න. ඉන්පසු පැය 24 ඔරලෝසුව කියවන්න.', 'Move the sun to find the two periods of the day. Then the 24 - hour clock.'), art: art('🌅', '24', '🌙') },
  { id: TIME_DATE, tone: 'green', title: L('දිනය ලියමු', 'Let us write the date'), about: L('වර්ෂය, මාසය, දිනය. ලොව පුරා භාවිත වන සම්මත ආකාරයට දිනය ලියන්න.', 'Year, month, date. Write it in the standard form that the whole world understands.'), art: art('Y', 'M', 'D') },
  { id: TIME_ELAPSED, tone: 'teal', title: L('ගත වූ කාලය කොපමණ ද?', 'How much time has elapsed?'), about: L('පාසල් දවස, චෙස් තරගය සහ විරාම ඔරලෝසුවෙන් මනින මීටර් 100 දිවීම.', 'The school day, the chess tournament, and 100 metres with a stopwatch.'), art: art('♟️', '⏱️', '🏃') },
  { id: TIME_ADD, tone: 'violet', title: L('කාලය එකතු කරමු', 'Addition of time'), about: L('මිනිත්තු 60ක් එකතු වූ විට කුමක් සිදු වේ ද? අලුත් පැය වීදුරුවක් ලැබේ!', 'What happens when there are 60? A new hourglass!'), art: art('⏳', '+', '⏳') },
  { id: TIME_SUBTRACT, tone: 'gold', title: L('කාලය අඩු කරමු', 'Subtraction of time'), about: L('මිනිත්තු ප්‍රමාණවත් නොවේ නම්, පැය 1ක් ගෙන මිනිත්තු 60කට හරවන්න.', 'If there are not enough minutes, open one hour to get 60.'), art: art('⏳', '−', '⏳') },
]

export default function Time({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const shared = {
    practical: activity,
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  switch (activity) {
    case TIME_CLOCK: return [<Hands key="1" {...shared} />, <Reading key="2" {...shared} />, <Units key="3" {...shared} />][index]
    case TIME_GLASS: return <Convert key={index} conversion={CONVERSIONS[index]} {...shared} />
    case TIME_DAY: return [<Day key="1" {...shared} />, <Digital key="2" {...shared} />, <Halved key="3" {...shared} />][index]
    case TIME_DATE: return <Dates {...shared} />
    case TIME_ELAPSED: return index ? <Track {...shared} /> : <Elapsed {...shared} />
    case TIME_ADD: return <Sums key={index} level={TIME_SUMS[index]} {...shared} />
    default: return <Sums key={index} level={TIME_DIFFERENCES[index]} {...shared} />
  }
}
