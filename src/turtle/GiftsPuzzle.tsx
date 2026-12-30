import { L } from '../lang'
import Pad from '../practicals/operations/Pad'
import Practical from '../practicals/Practical'
import { Asking, Message } from '../practicals/round'
import { HEAP, MANGOES, SHARES } from './divide'
import GiftsScene from './GiftsScene'
import { useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

/** Activity 1: what is left when gifts are shared, and a heap that leaves nothing. */
export default function GiftsPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const [at, setAt] = useKept(`turtle-9.${part}`, 0)
  const share = SHARES[at]
  const round = usePuzzle('turtle-9', part, L('සමාන තෑගි පාර්සල් සාදමු', 'Let us make equal gift packs'))
  const over = at > SHARES.length
  const enter = (n: number, button: Element) => {
    if (share) {
      const { count, to } = share, each = Math.floor(count / to), left = count % to
      if (n === each) return round.slip(L(`එක් අයෙකුට ${each} බැගින් ලැබේ. ඉතිරි වන ගණන කීය ද?`, `Each one gets ${each}. But how many are left?`))
      if (n !== left) return round.slip(L(`${to} × ${each} = ${to * each}. එම ගණන ${count}න් අඩු කරන්න`, `${to} × ${each} = ${to * each}. Take that away from ${count}`))
      setAt(at + 1)
      return round.hit(L(`නිවැරදියි! එක් අයෙකුට ${each} බැගින් ලැබී, ${left}ක් ඉතිරි වේ`, `Right! ${each} each, and ${left} left`), 1, button)
    }
    if (n <= HEAP) return round.slip(L(`ගොඩේ ඇති අඹ ගණන ${HEAP}ට වැඩි ය`, `There are more than ${HEAP} mangoes`))
    if (n % 2 || n % 3) return round.slip(L(`${n}, ${n % 2 ? 2 : 3}න් බෙදූ විට ඉතිරියක් ලැබේ`, `${n} leaves a remainder when divided by ${n % 2 ? 2 : 3}`))
    if (n > MANGOES) return round.slip(L(`${n} ගැළපේ. එහෙත් ඊට වඩා අඩු සංඛ්‍යාවක් ඇත`, `${n} would do, but there is a smaller one`))
    setAt(at + 1)
    round.hit(L(`නිවැරදියි! ${MANGOES}, 2න් ද 3න් ද 6න් ද බෙදේ`, `Right! ${MANGOES} is divisible by 2, 3 and 6`), 2, button)
  }
  return (
    <Practical label={L('තෑගි පාර්සල්', 'Gift packs')} page="28" onExit={onExit} scene={<GiftsScene key={part} shared={at} />}>
      {round.done ? (
        <Won puzzle="turtle-9" title={L('සියල්ල බෙදා ඇත!', 'All shared!')} onExit={onExit} onNext={onNext}>
          <p>{L(`අනෙක් පන්තිවලට ඉතිරි: ${SHARES.map((s) => `${s.name} ${s.count % s.to}`).join(', ')}`, `Left for the other classes: ${SHARES.map((s) => `${s.count % s.to} ${s.name.toLowerCase()}`).join(', ')}`)}</p>
        </Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={Math.min(at, SHARES.length)} round={round}>
          <h2>{share ? share.title : over ? L(`අඹ ${MANGOES}කි!`, `${MANGOES} mangoes!`) : L(`අඹ ගණන ${HEAP}ට වැඩි ය. එම ගණන 2න්, 3න් සහ 6න් වෙන වෙන ම බෙදූ විට ඉතිරියක් නොලැබේ. තිබිය හැකි අඩු ම අඹ ගණන කීය ද?`, `There are more than ${HEAP} mangoes. Divided by 2, 3 and 6, none are left. What is the smallest number?`)}</h2>
          <Message round={round} />
          {over ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')}</button><button className="quiet" onClick={() => { setAt(0); round.say(' ') }}>{L('මුල සිට', 'Start again')}</button></> : <Pad key={at} before={share ? L('ඉතිරිය', 'Left:') : L('අඹ', 'Mangoes:')} onEnter={enter} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
