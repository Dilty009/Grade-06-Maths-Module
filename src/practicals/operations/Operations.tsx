import { useState, type ReactNode } from 'react'
import { ACTIVITIES, ADDING, DIVIDING, MULTIPLYING, SELLING, SHIFTING, SUBTRACTING } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import Divide from './Divide'
import { FIELDS } from './field'
import { ADDITIONS, SUBTRACTIONS } from './harvest'
import Harvest from './Harvest'
import { POSTERS } from './market'
import Market from './Market'
import Multiply from './Multiply'
import { SHARINGS } from './share'
import { MACHINES } from './shift'
import ShiftMachine from './ShiftMachine'

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: ADDING, tone: 'green', title: 'අස්වැන්න එකතු කරමු', about: 'තක්කාලි 10ක් එකතු වුණාම මල්ලක්. මලු 10ක් වුණාම පෙට්ටියක්!', art: art(8, '+', 5) },
  { id: SUBTRACTING, tone: 'rose', title: 'අස්වැන්න විකුණමු', about: 'තක්කාලි මදි වුණොත් පෙට්ටියක් කඩලා 10ක් ගන්න.', art: art(8, '-', 5) },
  { id: MULTIPLYING, tone: 'gold', title: 'ගෝවා වත්ත', about: 'වත්ත වැටකින් දෙකට බෙදලා, ලොකු ගුණ කිරීම් ලේසි කරගන්න.', art: art(8, '×', 5) },
  { id: SHIFTING, tone: 'blue', title: '×10 ÷10 යන්ත්‍රය', about: '10, 100, 1 000න් ගුණ කරද්දී සහ බෙදද්දී ඉලක්කම් තැන් මාරු වෙනවා!', art: art(1, 0, 0) },
  { id: DIVIDING, tone: 'violet', title: 'යාළුවන්ට බෙදමු', about: 'අස්වැන්න හැමෝට ම සමව බෙදන්න.', art: art(8, '÷', 5) },
  { id: SELLING, tone: 'teal', title: 'එළවළු කඩේ පෝස්ටරය', about: 'බිලෙන් 250 g මිල හොයලා, කඩේට පෝස්ටරයක් හදන්න.', art: art('🥕', '🍅', '🍆') },
]

export default function Operations({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const shared = {
    practical: activity,
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  if (activity === MULTIPLYING) return <Multiply key={index} field={FIELDS[index]} {...shared} />
  if (activity === SHIFTING) return <ShiftMachine key={index} machine={MACHINES[index]} {...shared} />
  if (activity === DIVIDING) return <Divide key={index} sharing={SHARINGS[index]} {...shared} />
  if (activity === SELLING) return <Market key={index} poster={POSTERS[index]} {...shared} />
  return <Harvest key={`${activity}${index}`} job={(activity === ADDING ? ADDITIONS : SUBTRACTIONS)[index]} {...shared} />
}
