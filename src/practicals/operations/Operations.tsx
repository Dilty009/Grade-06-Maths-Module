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
import Picture from './Picture'
import { SHARINGS } from './share'
import { MACHINES } from './shift'
import ShiftMachine from './ShiftMachine'

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: ADDING, tone: 'green', title: 'එකතු කරමු', about: 'තැටියක 10ක් එකතු වුණාම ඊළඟ ස්ථානයට 1ක් යනවා!', art: art(8, '+', 5) },
  { id: SUBTRACTING, tone: 'rose', title: 'අඩු කරමු', about: 'මදි වුණොත් වම් පැත්තේ එකක් කඩලා 10ක් ගන්න.', art: art(8, '-', 5) },
  { id: MULTIPLYING, tone: 'gold', title: 'වෙරළු ගොඩවල්', about: 'ගොඩවල් ලෑල්ලකින් දෙකට බෙදලා, ලොකු ගුණ කිරීම් ලේසි කරගන්න.', art: art(8, '×', 5) },
  { id: SHIFTING, tone: 'blue', title: '×10 ÷10 යන්ත්‍රය', about: '10, 100, 1 000න් ගුණ කරද්දී සහ බෙදද්දී ඉලක්කම් තැන් මාරු වෙනවා!', art: art(1, 0, 0) },
  { id: DIVIDING, tone: 'violet', title: 'සමව බෙදමු', about: 'බණ්ඩක්කා, වෙරළු සහ තක්කාලි සමව බෙදන්න.', art: art(8, '÷', 5) },
  { id: SELLING, tone: 'teal', title: 'එළවළු කඩේ පෝස්ටරය', about: 'බිලෙන් 250 g මිල හොයලා, කඩේට පෝස්ටරයක් හදන්න.', art: art(<Picture kind="carrot" />, <Picture kind="beetroot" />, <Picture kind="redCabbage" />) },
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
