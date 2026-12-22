import { useState, type ReactNode } from 'react'
import { ACTIVITIES, ANGLE_CORNER, ANGLE_DANCER, ANGLE_DOTS, ANGLE_FLAKE, ANGLE_NAMES, ANGLE_PICK, ANGLE_TAPE, ANGLE_THINGS, ANGLE_TURN } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import CornerCheck from './CornerCheck'
import Dancer from './Dancer'
import Dots from './Dots'
import { CHECKS, DOT_GAMES, FLAKES, HUNTS, NAMINGS } from './figures'
import Flake from './Flake'
import Names from './Names'
import { Bigger, PickAngles } from './Pick'
import Tape from './Tape'
import Things from './Things'
import Turn from './Turn'

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: ANGLE_TURN, tone: 'gold', title: 'කැරකෙන කෝණ', about: 'ඔරලෝසුවේ කටු කරකවලා, දොර ඇරලා, කෝණයක් හැදෙන හැටි බලන්න.', art: art('🕒', '∠', '🚪'), names: ['ඔරලෝසුව', 'දොර'] },
  { id: ANGLE_PICK, tone: 'blue', title: 'කෝණයක්ද?', about: 'කෝණ තියෙන රූප හොයන්න. පස්සේ විශාල කෝණය තෝරන්න.', art: art('∠', '?', '⌒') },
  { id: ANGLE_CORNER, tone: 'green', title: 'කඩදාසි මුල්ල', about: 'කඩදාසියක් නවලා ඍජුකෝණී මුල්ලක් හදාගෙන, කෝණ මැනලා බලන්න.', art: art('📄', '📐', '∟') },
  { id: ANGLE_THINGS, tone: 'rose', title: 'වටේ තියෙන කෝණ', about: 'කතුරේ, ජනේලේ, STOP ලෑල්ලේ හැංගිලා ඉන්නේ මොන කෝණද?', art: art('✂️', '🪟', '🛑') },
  { id: ANGLE_DOTS, tone: 'teal', title: 'තිත් කොටුව', about: 'තිත් 9 යා කරලා, එක වර්ගයෙන් වෙනස් කෝණ 3ක් අඳින්න.', art: art('•', '∠', '•') },
  { id: ANGLE_TAPE, tone: 'violet', title: 'පටි සෙල්ලම', about: 'පටි අතර කෝණ 20ක් විනාඩි 10කින් හරි පාටින් පාට කරන්න.', art: art('🟦', '🟥', '🟩') },
  { id: ANGLE_FLAKE, tone: 'blue', title: 'හිම පියලි', about: 'ඉරටු වලින් හිම පියලි හදලා, ඒවායේ කෝණ හොයන්න.', art: art('❄️', '∠', '❄️') },
  { id: ANGLE_NAMES, tone: 'gold', title: 'කෝණයට නමක් දෙමු', about: 'ශීර්ෂය, බාහු, සහ අකුරු තුනකින් කෝණයේ නම.', art: art('B', 'A', 'C') },
  { id: ANGLE_DANCER, tone: 'green', title: 'නටන රූපය', about: 'A ඉඳන් N දක්වා යා කරන්න. මොකක් හැදෙයිද?', art: art('A', '💃', 'N') },
]

export default function Angles({ title, onExit }: { title: string; onExit(): void }) {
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
    case ANGLE_TURN: return <Turn key={index} kind={index ? 'door' : 'clock'} {...shared} />
    case ANGLE_PICK: return index ? <Bigger {...shared} /> : <PickAngles {...shared} />
    case ANGLE_CORNER: return <CornerCheck key={index} check={CHECKS[index]} {...shared} />
    case ANGLE_THINGS: return <Things key={index} hunt={HUNTS[index]} {...shared} />
    case ANGLE_DOTS: return <Dots key={index} game={DOT_GAMES[index]} {...shared} />
    case ANGLE_TAPE: return <Tape {...shared} />
    case ANGLE_FLAKE: return <Flake key={index} flake={FLAKES[index]} {...shared} />
    case ANGLE_NAMES: return <Names key={index} naming={NAMINGS[index]} {...shared} />
    default: return <Dancer {...shared} />
  }
}
