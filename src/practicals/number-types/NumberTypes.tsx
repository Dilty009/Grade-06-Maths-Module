import { lazy, type ReactNode } from 'react'
import { KIND_ODD, KIND_PRIME, KIND_SHAPE, PATTERN } from '../catalog'
import Trays from '../factors/Trays'
import type { Section } from '../Lesson'
import QuizLesson, { type QuizLevel } from '../QuizLesson'
import { EGGS, ODD_EVEN, PATTERNS, PRIMES, SHAPES, type Show } from './levels'

const GroupScene = lazy(() => import('../GroupScene'))
const BulbScene = lazy(() => import('../BulbScene'))
const CardScene = lazy(() => import('../CardScene'))
const SignScene = lazy(() => import('./SignScene'))
const StripScene = lazy(() => import('./StripScene'))
const WordScene = lazy(() => import('./WordScene'))

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: KIND_ODD, tone: 'blue', title: 'ඔත්තේ ද, ඉරට්ට ද?', about: 'තිත් යුගල කරලා, පාරේ පුවරු කියවලා, මැකුණු ඉලක්කම හොයන්න.', art: art(1, '🚗', 2) },
  { id: KIND_PRIME, tone: 'gold', title: 'ප්‍රථමක සහ සංයුත', about: 'බිත්තර ඇසුරුම් හදලා, කොටුවකට හදන්න බැරි සංඛ්‍යා දඩයම් කරන්න.', art: art('🥚', 7, '🔍') },
  { id: KIND_SHAPE, tone: 'rose', title: 'හැඩ හදන සංඛ්‍යා', about: 'උද්‍යානේ ගල් අතුරලා, සමචතුරස්‍ර සහ ත්‍රිකෝණ සංඛ්‍යා හොයාගන්න.', art: art('◼', 9, '▲') },
  { id: PATTERN, tone: 'violet', title: 'සංඛ්‍යා රටා', about: 'සලිතාගේ කැටය, සාරියේ පබළු, PVC බට, රහස් වචන තුනක්.', art: art('📿', '…', '🔤') },
]

function draw(show: Show, turn: string, closed: boolean) {
  switch (show.kind) {
    case 'heap': return <GroupScene key={turn} show={show} closed={closed} />
    case 'bulbs': return <BulbScene key={turn} show={show} closed={closed} />
    case 'card': return <CardScene key={turn} show={show} closed={closed} />
    case 'sign': return <SignScene key={turn} bars={show.bars} day={show.day} may={show.may} closed={closed} />
    case 'strip': return <StripScene key={turn} terms={show.terms} closed={closed} />
    case 'word': return <WordScene numbers={show.numbers} known={show.known} closed={closed} />
  }
}

// The first level of the primes is played with egg boxes.
const LEVELS = { [KIND_ODD]: ODD_EVEN, [KIND_PRIME]: [undefined, ...PRIMES], [KIND_SHAPE]: SHAPES, [PATTERN]: PATTERNS } as Record<string, (QuizLevel<Show> | undefined)[]>

export default function NumberTypes({ title, onExit }: { title: string; onExit(): void }) {
  return <QuizLesson title={title} onExit={onExit} sections={SECTIONS} levels={LEVELS} draw={draw} other={(_, __, props) => <Trays tray={EGGS} {...props} />} />
}
