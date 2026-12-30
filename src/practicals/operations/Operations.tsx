import { L } from '../../lang'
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
  { id: ADDING, tone: 'green', title: L('එකතු කරමු', 'Let us add'), about: L('තැටියක 10ක් එකතු වූ විට, මීළඟ ස්ථානයට 1ක් යයි!', 'When a tray has 10, 1 goes to the next place!'), art: art(8, '+', 5) },
  { id: SUBTRACTING, tone: 'rose', title: L('අඩු කරමු', 'Let us subtract'), about: L('අඩු කිරීමට ප්‍රමාණවත් නොවන විට, වම් පසින් එකක් ගෙන 10කට වෙන් කරන්න.', 'If there are not enough, open one from the left to get 10.'), art: art(8, '-', 5) },
  { id: MULTIPLYING, tone: 'gold', title: L('වෙරළු ගොඩවල්', 'Lots of veralu'), about: L('ගොඩවල් ලෑල්ලකින් දෙකට වෙන් කර, විශාල ගුණ කිරීම් පහසුවෙන් කරන්න.', 'Split the lots in two with a plank and make big multiplications easy.'), art: art(8, '×', 5) },
  { id: SHIFTING, tone: 'blue', title: L('×10 ÷10 යන්ත්‍රය', 'The ×10 ÷10 machine'), about: L('10න්, 100න් හා 1 000න් ගුණ කරන විට ද බෙදන විට ද ඉලක්කම්වල ස්ථාන මාරු වේ!', 'When you multiply or divide by 10, 100 and 1 000, the digits change places!'), art: art(1, 0, 0) },
  { id: DIVIDING, tone: 'violet', title: L('සමව බෙදමු', 'Let us share equally'), about: L('බණ්ඩක්කා, වෙරළු සහ තක්කාලි සමව බෙදන්න.', 'Divide lady\'s fingers, veralu and tomatoes equally.'), art: art(8, '÷', 5) },
  { id: SELLING, tone: 'teal', title: L('එළවළු කඩයේ පෝස්ටරය', 'The Fresh Market poster'), about: L('බිලට අනුව 250 gක මිල සොයා, කඩයට පෝස්ටරයක් සාදන්න.', 'Find the price of 250 g from the invoice and make a poster for the shop.'), art: art(<Picture kind="carrot" />, <Picture kind="beetroot" />, <Picture kind="redCabbage" />) },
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
