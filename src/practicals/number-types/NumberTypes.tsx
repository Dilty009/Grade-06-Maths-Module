import { L } from '../../lang'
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
  { id: KIND_ODD, tone: 'blue', title: L('ඔත්තේ ද, ඉරට්ට ද?', 'Odd or even?'), about: L('තිත් යුගල කර, මාර්ග පුවරු කියවා, මැකී ගිය ඉලක්කම සොයන්න.', 'Pair the dots, read the road signs and find the deleted digit.'), art: art(1, '🚗', 2) },
  { id: KIND_PRIME, tone: 'gold', title: L('ප්‍රථමක සහ සංයුත', 'Prime and composite'), about: L('බිත්තර ඇසුරුම් සාදා, සෘජුකෝණාස්‍රයකට සකස් කළ නොහැකි සංඛ්‍යා සොයන්න.', 'Pack eggs, and hunt for the numbers that cannot be packed in a rectangle.'), art: art('🥚', 7, '🔍') },
  { id: KIND_SHAPE, tone: 'rose', title: L('හැඩ සාදන සංඛ්‍යා', 'Numbers that make shapes'), about: L('උද්‍යානයේ ගල් අතුරා, සමචතුරස්‍ර සහ ත්‍රිකෝණ සංඛ්‍යා සොයන්න.', 'Lay paving blocks in the garden and discover square and triangular numbers.'), art: art('◼', 9, '▲') },
  { id: PATTERN, tone: 'violet', title: L('සංඛ්‍යා රටා', 'Number patterns'), about: L('සලිතාගේ කැටය, සාරියේ පබළු, PVC බට සහ රහස් වචන තුනක්.', 'Salitha\'s till, beads on a saree, PVC pipes and three secret words.'), art: art('📿', '…', '🔤') },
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
