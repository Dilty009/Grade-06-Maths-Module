import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import Practical from '../Practical'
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
  const [message, setMessage] = useState('නෙළුම් කොළය ඔබාගෙන එහා මෙහා කරලා, හරි තැනදී අතහරින්න')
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
    setMessage(hint)
  }
  const jump = (n: number) => {
    if (want === undefined) return
    if (n !== want) {
      setPath([n, null])
      const side = n < want ? 'දකුණට' : 'වමට'
      return slip(`${num(want)} තියෙන්නේ තව ${side}. ලකුණු දෙකක් අතර දුර ${line.step}යි`)
    }
    const last = found.length + 1 === asks.length
    setPath([n])
    setFound([...found, n])
    play(last && !pond.order ? 'right' : 'found')
    cheer(last ? 2 : 1)
    setMessage(last ? (pond.order ? 'දැන් කුඩා ම එකේ ඉඳන් පිළිවෙළට ඔබන්න' : 'නියමයි! ගෙම්බා ඔක්කොම හොයාගත්තා') : `හරි! ${num(n)}`)
  }
  const pick = (n: number, button: Element) => {
    const next = inOrder[ordered.length]
    if (n !== next) return slip(`${num(n)}ට වඩා කුඩා එකක් තියෙනවා. වම් පැත්තේ තියෙන එක තමයි කුඩා`)
    const all = [...ordered, n]
    const last = all.length === asks.length
    setOrdered(all)
    setPath([n])
    play(last ? 'right' : 'found')
    if (last) cheer(2, button)
    setMessage(last ? 'නියමයි! වමේ ඉඳන් දකුණට යද්දී අගය වැඩි වෙනවා' : 'හරි! ඊළඟ කුඩා එක?')
  }
  return (
    <Practical label="ගෙම්බාගේ පොකුණ" page={pond.page} onExit={onExit} scene={<PondScene key={`${practical}${pond.id}`} line={line} path={path} found={found} onPick={want === undefined ? undefined : jump} />}>
      {done ? (
        <Result title={`පොකුණ ${pond.id} දිනුවා!`} practical={practical} part={pond.id} stars={stars} nextLabel="ඊළඟ පොකුණට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm pond">
          {want !== undefined ? <h2>{pond.about?.[found.length] ?? 'ගෙම්බා මේ සංඛ්‍යාවට පන්නන්න'}</h2> : <h2>{pond.order ? 'කුඩා එකේ ඉඳන් විශාල එකට' : 'සංඛ්‍යා ඔක්කොම හොයාගත්තා!'}</h2>}
          <p className={want === undefined ? 'bignumber sumline row' : 'bignumber sumline'} key={found.length}>{want !== undefined ? <i>{num(want)}</i> : (pond.order ? ordered : inOrder).map(num).join(', ') || '…'}</p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {ordering && (
            <div className="chips">{asks.map((n) => <button key={n} disabled={ordered.includes(n)} onClick={(e) => pick(n, e.currentTarget)}>{num(n)}</button>)}</div>
          )}
          {solved && <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: pond.id, stars, feeling: 0 }) }}>ප්‍රතිඵලය බලමු</button>}
          {want !== undefined && <div className="keys">{marksOf(line).map((n, i) => <button key={n} onClick={() => jump(n)}>ලකුණ {i + 1}</button>)}</div>}
        </div>
      )}
    </Practical>
  )
}
