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
  { id: TIME_CLOCK, tone: 'gold', title: 'ටික් ටික් ඔරලෝසුව', about: 'කටු තුනේ වැඩ හොයලා, තත්පරයට ම වේලාව කියවන්න.', art: art('🕙', 60, '⏱️') },
  { id: TIME_GLASS, tone: 'blue', title: 'පැය වීදුරු', about: 'තත්පර, මිනිත්තු, පැය, දින. වැලි ගොඩ වීදුරුවලට පුරවලා ඒකක මාරු කරන්න.', art: art('⏳', '=', 60) },
  { id: TIME_DAY, tone: 'rose', title: 'ඉර නැගලා, හඳ පායලා', about: 'ඉර ඇදලා දවසේ වරු දෙක හොයන්න. පස්සේ පැය 24 ඔරලෝසුව.', art: art('🌅', '24', '🌙') },
  { id: TIME_DATE, tone: 'green', title: 'දිනය ලියමු', about: 'වර්ෂය, මාසය, දිනය. ලෝකේ ම තේරෙන විදියට ලියන්න.', art: art('Y', 'M', 'D') },
  { id: TIME_ELAPSED, tone: 'teal', title: 'කොච්චර වෙලා ගියාද?', about: 'පාසල් දවස, චෙස් තරගය, සහ විරාම ඔරලෝසුවෙන් මනින මීටර් 100.', art: art('♟️', '⏱️', '🏃') },
  { id: TIME_ADD, tone: 'violet', title: 'කාලය එකතු කරමු', about: '60ක් එකතු වුණාම මොකද වෙන්නේ? අලුත් පැය වීදුරුවක්!', art: art('⏳', '+', '⏳') },
  { id: TIME_SUBTRACT, tone: 'gold', title: 'කාලය අඩු කරමු', about: 'මිනිත්තු මදි නම් පැයක් කඩලා 60ක් ගන්න.', art: art('⏳', '−', '⏳') },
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
