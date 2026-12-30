import { L } from '../../lang'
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
  { id: FROG, tone: 'green', title: L('ගෙම්බාගේ පොකුණ', 'The frog\'s pond'), about: L('සංඛ්‍යා රේඛාවේ නිවැරදි ස්ථානයට ගෙම්බා ගෙන යන්න.', 'Make the frog jump to the right place on the number line.'), art: art('🐸', 5, 6) },
  { id: GAUGE, tone: 'rose', title: L('උණුසුම සහ සීතල', 'Hot and cold'), about: L('උෂ්ණත්වය බිංදුවට වඩා පහළට ගියහොත් කුමක් වේ ද? සෘණ සංඛ්‍යා හඳුනා ගනිමු.', 'What if the temperature goes below zero? Let us identify negative numbers.'), art: art('☀️', 0, '❄️') },
  { id: FROG_BELOW, tone: 'blue', title: L('බිංදුවෙන් ඔබ්බට', 'Beyond zero'), about: L('සෘණ සංඛ්‍යා මතට ද පනිමු. ඉන්පසු සංඛ්‍යා ආරෝහණ පටිපාටියට සකස් කරමු!', 'Jump on negative numbers too. Then put them in ascending order!'), art: art(num(-1), 0, 1) },
  { id: COMPARING, tone: 'violet', title: L('කුසගිනි කිඹුලා', 'The hungry crocodile'), about: L('කිඹුලාගේ කට විවෘත වන්නේ විශාල සංඛ්‍යාව දෙසට ය. < = > අතරින් තෝරන්න.', 'The crocodile opens its mouth towards the larger number. Choose < = >.'), art: art(4, '>', 3) },
  { id: BETWEEN, tone: 'gold', title: L('කොඩි දෙකක් අතර', 'Between two flags'), about: L('නිඛිල දෙකක් අතර ඇති නිඛිල සියල්ල සොයා මල් පුබුදුවන්න.', 'Find all the integers between two integers and make the flowers open.'), art: art('🚩', '🪷', '🚩') },
  { id: CLINIC, tone: 'teal', title: L('සෞඛ්‍ය සායනය', 'Health clinic'), about: L('මනඃකල්පිත සිසුන් 8 දෙනෙකුගේ අගයන් සංඛ්‍යා රේඛාවේ ලකුණු කර, එය කියවමු.', 'Put the values of 8 made-up students on the number line and read it.'), art: art(num(-3), 0, '+3') },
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
