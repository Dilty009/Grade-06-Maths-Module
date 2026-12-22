import { useState, type ReactNode } from 'react'
import { ACTIVITIES, BETWEEN, CLINIC, COMPARING, FROG, FROG_BELOW, GAUGE } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import Clinic from './Clinic'
import { FEASTS } from './croc'
import CrocRiver from './CrocRiver'
import FrogPond from './FrogPond'
import GapPond from './GapPond'
import GaugeRoom from './GaugeRoom'
import { GAUGES } from './heat'
import { DEEP_PONDS, GAPS, num, PONDS } from './line'

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: FROG, tone: 'green', title: 'ගෙම්බාගේ පොකුණ', about: 'ගෙම්බා සංඛ්‍යා රේඛාවේ හරි තැනට පන්නන්න.', art: art('🐸', 5, 6) },
  { id: GAUGE, tone: 'rose', title: 'රස්නෙයි සීතලයි', about: 'උෂ්ණත්වය බිංදුවටත් වඩා පහළට ගියොත්? සෘණ සංඛ්‍යා හඳුනාගමු.', art: art('☀️', 0, '❄️') },
  { id: FROG_BELOW, tone: 'blue', title: 'බිංදුවෙන් එහාට', about: 'සෘණ සංඛ්‍යාත් එක්ක පනිමු. පස්සේ කුඩා එකේ ඉඳන් පිළිවෙළට!', art: art(num(-1), 0, 1) },
  { id: COMPARING, tone: 'violet', title: 'බඩගිනි කිඹුලා', about: 'කිඹුලාගේ කට ඇරෙන්නේ විශාල සංඛ්‍යාවට. < = > තෝරන්න.', art: art(4, '>', 3) },
  { id: BETWEEN, tone: 'gold', title: 'කොඩි දෙකක් අතර', about: 'නිඛිල දෙකක් අතර තියෙන නිඛිල ඔක්කොම හොයලා මල් පුබුදවන්න.', art: art('🚩', '🪷', '🚩') },
  { id: CLINIC, tone: 'teal', title: 'සෞඛ්‍ය සායනය', about: 'හිතලු ළමයි 8 දෙනෙක්ගේ අගයන් සංඛ්‍යා රේඛාවේ තියලා, ඒක කියවමු.', art: art(num(-3), 0, '+3') },
]

export default function NumberLine({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const shared = {
    practical: activity,
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  if (activity === GAUGE) return <GaugeRoom key={index} gauge={GAUGES[index]} {...shared} />
  if (activity === COMPARING) return <CrocRiver key={index} feast={FEASTS[index]} {...shared} />
  if (activity === BETWEEN) return <GapPond key={index} level={GAPS[index]} {...shared} />
  if (activity === CLINIC) return <Clinic key={index} index={index} {...shared} />
  return <FrogPond key={`${activity}${index}`} pond={(activity === FROG ? PONDS : DEEP_PONDS)[index]} {...shared} />
}
