import { L } from '../../lang'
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
  { id: ANGLE_TURN, tone: 'gold', title: L('කැරකෙන කෝණ', 'Turning angles'), about: L('ඔරලෝසුවේ කටු කරකවලා, දොර ඇරලා, කෝණයක් හැදෙන හැටි බලන්න.', 'Turn the hands of the clock, open the door, and see how an angle is formed.'), art: art('🕒', '∠', '🚪'), names: [L('ඔරලෝසුව', 'Clock'), L('දොර', 'Door')] },
  { id: ANGLE_PICK, tone: 'blue', title: L('කෝණයක්ද?', 'Is it an angle?'), about: L('කෝණ තියෙන රූප හොයන්න. පස්සේ විශාල කෝණය තෝරන්න.', 'Find the figures with angles. Then choose the larger angle.'), art: art('∠', '?', '⌒') },
  { id: ANGLE_CORNER, tone: 'green', title: L('කඩදාසි මුල්ල', 'The right angled corner'), about: L('කඩදාසියක් නවලා ඍජුකෝණී මුල්ලක් හදාගෙන, කෝණ මැනලා බලන්න.', 'Fold a paper to make a right angled corner, and check angles with it.'), art: art('📄', '📐', '∟') },
  { id: ANGLE_THINGS, tone: 'rose', title: L('වටේ තියෙන කෝණ', 'Angles around us'), about: L('කතුරේ, ජනේලේ, STOP ලෑල්ලේ හැංගිලා ඉන්නේ මොන කෝණද?', 'Which angles are hiding in the scissors, the window and the STOP sign?'), art: art('✂️', '🪟', '🛑') },
  { id: ANGLE_DOTS, tone: 'teal', title: L('තිත් කොටුව', 'Nine dots'), about: L('තිත් 9 යා කරලා, එක වර්ගයෙන් වෙනස් කෝණ 3ක් අඳින්න.', 'Join the 9 dots to draw 3 different angles of each type.'), art: art('•', '∠', '•') },
  { id: ANGLE_TAPE, tone: 'violet', title: L('පටි සෙල්ලම', 'The masking tape game'), about: L('පටි අතර කෝණ 20ක් විනාඩි 10කින් හරි පාටින් පාට කරන්න.', 'Colour 20 angles between the tapes in the right colours within 10 minutes.'), art: art('🟦', '🟥', '🟩') },
  { id: ANGLE_FLAKE, tone: 'blue', title: L('හිම පියලි', 'Snowflakes'), about: L('ඉරටු වලින් හිම පියලි හදලා, ඒවායේ කෝණ හොයන්න.', 'Make snowflakes with pieces of ekels, and find their angles.'), art: art('❄️', '∠', '❄️') },
  { id: ANGLE_NAMES, tone: 'gold', title: L('කෝණයට නමක් දෙමු', 'Let us name an angle'), about: L('ශීර්ෂය, බාහු, සහ අකුරු තුනකින් කෝණයේ නම.', 'The vertex, the arms, and the name of an angle in three letters.'), art: art('B', 'A', 'C') },
  { id: ANGLE_DANCER, tone: 'green', title: L('නටන රූපය', 'The funny figure'), about: L('A ඉඳන් N දක්වා යා කරන්න. මොකක් හැදෙයිද?', 'Join the points from A to N. What will you get?'), art: art('A', '💃', 'N') },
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
