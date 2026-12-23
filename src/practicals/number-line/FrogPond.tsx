import { L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import Practical from '../Practical'
import { Asking, Message, useMessage } from '../round'
import { marksOf, num, type Pond } from './line'

const PondScene = lazy(() => import('./PondScene'))

/** The child sends a frog to numbers on the line, and in deeper ponds then puts those numbers in order. */
export default function FrogPond({ pond, practical, onExit, onNext }: { pond: Pond; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const { line, asks } = pond
  const [found, setFound] = useState<number[]>([])
  const [ordered, setOrdered] = useState<number[]>([])
  const [path, setPath] = useState<(number | null)[]>([])
  const [mistakes, setMistakes] = useState(0)
  const talk = useMessage(L('නෙළුම් කොළය ඔබාගෙන එහා මෙහා කරලා, හරි තැනදී අතහරින්න', 'Press the lily pad, slide it along, and let go at the right place'))
  const [done, setDone] = useState(false)
  const inOrder = useMemo(() => [...asks].sort((a, b) => a - b), [asks])
  const stars = farmStars(mistakes)
  const want = asks[found.length] as number | undefined
  const ordering = want === undefined && pond.order && ordered.length < asks.length
  const solved = want === undefined && !ordering

  const slip = (hint: string) => {
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    talk.say(hint)
  }
  const jump = (n: number) => {
    // While an answer is praised, the next number was not asked for yet.
    if (want === undefined || talk.praised) return
    if (n !== want) {
      setPath([n, null])
      const side = n < want ? L('දකුණට', 'right') : L('වමට', 'left')
      return slip(L(`${num(want)} තියෙන්නේ තව ${side}. ලකුණු දෙකක් අතර දුර ${line.step}යි`, `${num(want)} is further to the ${side}. Each mark is ${line.step} from the next`))
    }
    const last = found.length + 1 === asks.length
    setPath([n])
    setFound([...found, n])
    play(last && !pond.order ? 'right' : 'found')
    cheer(last ? 2 : 1)
    talk.say(last ? (pond.order ? L('දැන් කුඩා ම එකේ ඉඳන් පිළිවෙළට ඔබන්න', 'Now tap them in order, starting from the smallest') : L('නියමයි! ගෙම්බා ඔක්කොම හොයාගත්තා', 'Excellent! The frog found them all')) : L(`හරි! ${num(n)}`, `Correct! ${num(n)}`), !last)
  }
  const pick = (n: number, button: Element) => {
    const next = inOrder[ordered.length]
    if (n !== next) return slip(L(`${num(n)}ට වඩා කුඩා එකක් තියෙනවා. වම් පැත්තේ තියෙන එක තමයි කුඩා`, `There is one smaller than ${num(n)}. The one further to the left is smaller`))
    const all = [...ordered, n]
    const last = all.length === asks.length
    setOrdered(all)
    setPath([n])
    play(last ? 'right' : 'found')
    if (last) cheer(2, button)
    talk.say(last ? L('නියමයි! වමේ ඉඳන් දකුණට යද්දී අගය වැඩි වෙනවා', 'Excellent! From left to right, the values increase') : L('හරි! ඊළඟ කුඩා එක?', 'Correct! Which is the next smallest?'))
  }
  return (
    <Practical label={L("ගෙම්බාගේ පොකුණ", 'The frog\'s pond')} page={pond.page} onExit={onExit} scene={<PondScene key={`${practical}${pond.id}`} line={line} path={path} found={found} onPick={want === undefined ? undefined : jump} />}>
      {done ? (
        <Result title={L(`පොකුණ ${pond.id} දිනුවා!`, `You won pond ${pond.id}!`)} practical={practical} part={pond.id} stars={stars} nextLabel={L("ඊළඟ පොකුණට", 'To the next pond')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm pond">
          <Asking of={ordering || ordered.length ? 'order' : Math.min(found.length, asks.length - 1)} round={talk}>
          {want !== undefined ? <h2>{pond.about?.[found.length] ?? L('ගෙම්බා මේ සංඛ්‍යාවට පන්නන්න', 'Make the frog jump to this number')}</h2> : <h2>{pond.order ? L('කුඩා එකේ ඉඳන් විශාල එකට', 'In ascending order: from the smallest to the largest') : L('සංඛ්‍යා ඔක්කොම හොයාගත්තා!', 'You found all the numbers!')}</h2>}
          <p className={want === undefined ? 'bignumber sumline row' : 'bignumber sumline'} key={found.length}>{want !== undefined ? <i>{num(want)}</i> : (pond.order ? ordered : inOrder).map(num).join(', ') || '…'}</p>
          <Message round={talk} />
          {ordering && (
            <div className="chips">{asks.map((n) => <button key={n} disabled={ordered.includes(n)} onClick={(e) => pick(n, e.currentTarget)}>{num(n)}</button>)}</div>
          )}
          {solved && <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: pond.id, stars, feeling: 0 }) }}>{L('Result එක බලමු', 'See the result')}</button>}
          {want !== undefined && <div className="keys">{marksOf(line).map((n, i) => <button key={n} onClick={() => jump(n)}>{L(<>ලකුණ {i + 1}</>, <>Mark {i + 1}</>)}</button>)}</div>}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
