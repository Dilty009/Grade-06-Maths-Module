import { lazy, type ReactNode } from 'react'
import { FACTOR_SHARE, FACTOR_TRAYS, FACTOR_RIDDLES, DIVIDE_SIX, DIVIDE_THREE, DIVIDE_TWO, MULTIPLES_ID } from '../catalog'
import type { Section } from '../Lesson'
import QuizLesson from '../QuizLesson'
import { MULTIPLES, RIDDLES, SHARES, SIXES, THREES, TRAYS, TWOS, type Show } from './levels'
import Trays from './Trays'

const GroupScene = lazy(() => import('../GroupScene'))
const BulbScene = lazy(() => import('../BulbScene'))
const CardScene = lazy(() => import('../CardScene'))
const TankScene = lazy(() => import('./TankScene'))
const SavingsScene = lazy(() => import('./SavingsScene'))
const VennScene = lazy(() => import('./VennScene'))

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: FACTOR_TRAYS, tone: 'green', title: 'තවාන් තැටි', about: 'බඳුන් 12ක් කොටුවකට හදන්න පුළුවන් විදි කීයද? ඒ පැති තමයි සාධක.', art: art('🌱', 3, 4) },
  { id: FACTOR_SHARE, tone: 'gold', title: 'වෙරළු බෙදමු', about: 'යාළුවන්ට, බෙහෙත් වේලාවන්ට, වතුර ටැංකිවලට. ඉතිරි නැතුව බෙදෙනවා නම් සාධකයක්!', art: art('🫒', '÷', '👫') },
  { id: MULTIPLES_ID, tone: 'rose', title: 'නිමාලිගේ කැට', about: 'දවසින් දවස එකතු වෙන ගුණාකාර, සහ පාට පාට බල්බ වැල.', art: art('🐷', '×', '💡') },
  { id: DIVIDE_TWO, tone: 'blue', title: '2, 5, 10 රහස', about: 'අන්තිම ඉලක්කම බලලා ම කියන්න, බෙදෙනවද නැද්ද කියලා.', art: art(2, 5, 10) },
  { id: DIVIDE_THREE, tone: 'violet', title: 'වාසනා අංකය', about: 'ඉලක්කම් එකතු කරලා, 3න් සහ 9න් බෙදෙනවද හොයන්න.', art: art(3, '+', 9) },
  { id: DIVIDE_SIX, tone: 'teal', title: '4යි 6යි', about: 'අග ඉලක්කම් දෙක, සහ රහස් බල්බ පරිපථය.', art: art(4, '💡', 6) },
  { id: FACTOR_RIDDLES, tone: 'gold', title: 'මම කවුද?', about: 'විවාහ මේස, කිරිටොපි, අඹ කූඩ. සාධක සහ ගුණාකාර ප්‍රහේලිකා.', art: art('🥭', '?', '🍬') },
]

function draw(show: Show, turn: string, closed: boolean) {
  switch (show.kind) {
    case 'heap': return <GroupScene key={turn} show={show} closed={closed} />
    case 'bulbs': return <BulbScene key={turn} show={show} closed={closed} />
    case 'card': return <CardScene key={turn} show={show} closed={closed} />
    case 'tanks': return <TankScene key={turn} litres={show.litres} times={show.times} closed={closed} />
    case 'savings': return <SavingsScene key={turn} days={show.days} closed={closed} />
    case 'venn': return <VennScene key={turn} show={show} closed={closed} />
  }
}

const LEVELS = { [FACTOR_SHARE]: SHARES, [MULTIPLES_ID]: MULTIPLES, [DIVIDE_TWO]: TWOS, [DIVIDE_THREE]: THREES, [DIVIDE_SIX]: SIXES, [FACTOR_RIDDLES]: RIDDLES }

export default function Factors({ title, onExit }: { title: string; onExit(): void }) {
  return <QuizLesson title={title} onExit={onExit} sections={SECTIONS} levels={LEVELS} draw={draw} other={(_, index, props) => <Trays key={index} tray={TRAYS[index]} {...props} />} />
}
