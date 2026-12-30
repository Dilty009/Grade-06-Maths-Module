import { L } from '../../lang'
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
  { id: FACTOR_TRAYS, tone: 'green', title: L('තවාන් තැටි', 'Nursery trays'), about: L('බඳුන් 12ක් සෘජුකෝණාස්‍රයකට සකස් කළ හැකි ආකාර සොයන්න. එහි පැතිවලින් දැක්වෙන්නේ සාධක ය.', 'In how many ways can 12 pots be arranged in a rectangle? The sides are the factors.'), art: art('🌱', 3, 4) },
  { id: FACTOR_SHARE, tone: 'gold', title: L('වෙරළු බෙදමු', 'Share the veralu'), about: L('මිතුරන් අතර, බෙහෙත් වේලාවලට සහ ජල ටැංකිවලට. ඉතිරියක් නොමැති ව බෙදේ නම් එය සාධකයකි!', 'Among friends, for pill times, for water tanks. If nothing is remaining, it is a factor!'), art: art('🫒', '÷', '👫') },
  { id: MULTIPLES_ID, tone: 'rose', title: L('නිමාලිගේ කැට දෙක', 'Nimali\'s tills'), about: L('දිනෙන් දින එකතු වන ගුණාකාර සහ විවිධ පාටින් දැල්වෙන බල්බ වැල.', 'Multiples that grow day by day, and a string of colourful bulbs.'), art: art('🐷', '×', '💡') },
  { id: DIVIDE_TWO, tone: 'blue', title: L('2, 5 සහ 10හි රහස', 'The secret of 2, 5 and 10'), about: L('අවසන් ඉලක්කම පමණක් බලා, සංඛ්‍යාව බෙදේ ද, නොබෙදේ ද යන්න කියන්න.', 'Look at the last digit and tell whether the number is divisible.'), art: art(2, 5, 10) },
  { id: DIVIDE_THREE, tone: 'violet', title: L('වාසනා අංකය', 'Lucky number'), about: L('ඉලක්කම් එකතු කර, සංඛ්‍යාව 3න් සහ 9න් බෙදේ දැයි සොයන්න.', 'Add the digits and find out whether a number is divisible by 3 and 9.'), art: art(3, '+', 9) },
  { id: DIVIDE_SIX, tone: 'teal', title: L('4 සහ 6', '4 and 6'), about: L('අග ඉලක්කම් දෙක සහ රහස් බල්බ පරිපථය.', 'The last two digits, and a secret circuit of bulbs.'), art: art(4, '💡', 6) },
  { id: FACTOR_RIDDLES, tone: 'gold', title: L('මම කවුරුන් ද?', 'Who am I?'), about: L('විවාහ මේස, කිරිටොෆි සහ අඹ කූඩය. සාධක සහ ගුණාකාර ප්‍රහේලිකා.', 'Wedding tables, milk toffees, a basket of mangoes. Riddles on factors and multiples.'), art: art('🥭', '?', '🍬') },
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
