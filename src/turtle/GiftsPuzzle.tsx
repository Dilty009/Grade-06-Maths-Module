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
  const round = usePuzzle('turtle-9', part, L('එක වගේ තෑගි පාර්සල් හදමු', 'Let us make equal gift packs'))
  const over = at > SHARES.length
  const enter = (n: number, button: Element) => {
    if (share) {
      const { count, to } = share, each = Math.floor(count / to), left = count % to
      if (n === each) return round.slip(L(`එක්කෙනෙකුට ලැබෙන්නේ ${each}යි. ඒත් කීයක් ඉතුරු ද?`, `Each one gets ${each}. But how many are left?`))
      if (n !== left) return round.slip(L(`${to} × ${each} = ${to * each}. ${count}න් ඒක අඩු කරන්න`, `${to} × ${each} = ${to * each}. Take that away from ${count}`))
      setAt(at + 1)
      return round.hit(L(`හරි! එක්කෙනෙකුට ${each}යි, ඉතුරු ${left}යි`, `Right! ${each} each, and ${left} left`), 1, button)
    }
    if (n <= HEAP) return round.slip(L(`ගොඩේ අඹ ${HEAP}කට වැඩියි`, `There are more than ${HEAP} mangoes`))
    if (n % 2 || n % 3) return round.slip(L(`${n}, ${n % 2 ? 2 : 3}න් බෙදුවාම ඉතිරි වෙනවා`, `${n} leaves a remainder when divided by ${n % 2 ? 2 : 3}`))
    if (n > MANGOES) return round.slip(L(`${n} හරියනවා, ඒත් ඊටත් වඩා අඩු එකක් තියෙනවා`, `${n} would do, but there is a smaller one`))
    setAt(at + 1)
    round.hit(L(`හරි! ${MANGOES}, 2නුත් 3නුත් 6නුත් බෙදෙනවා`, `Right! ${MANGOES} is divisible by 2, 3 and 6`), 2, button)
  }
  return (
    <Practical label={L('තෑගි පාර්සල්', 'Gift packs')} page="28" onExit={onExit} scene={<GiftsScene key={part} shared={at} />}>
      {round.done ? (
        <Won puzzle="turtle-9" title={L('බෙදීම ඉවරයි!', 'All shared!')} onExit={onExit} onNext={onNext}>
          <p>{L(`අනිත් පන්තිවලට ඉතුරු: ${SHARES.map((s) => `${s.name} ${s.count % s.to}`).join(', ')}`, `Left for the other classes: ${SHARES.map((s) => `${s.count % s.to} ${s.name.toLowerCase()}`).join(', ')}`)}</p>
        </Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={Math.min(at, SHARES.length)} round={round}>
          <h2>{share ? share.title : over ? L(`අඹ ${MANGOES}යි!`, `${MANGOES} mangoes!`) : L(`අඹ ${HEAP}කට වැඩියි. 2න්, 3න්, 6න් බෙදුවාම මුකුත් ඉතිරි නැහැ. අඩු ම ගාණ කීය ද?`, `There are more than ${HEAP} mangoes. Divided by 2, 3 and 6, none are left. What is the smallest number?`)}</h2>
          <Message round={round} />
          {over ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button><button className="quiet" onClick={() => { setAt(0); round.say(' ') }}>{L('මුල ඉඳන්', 'Start again')}</button></> : <Pad key={at} before={share ? L('ඉතුරු', 'Left:') : L('අඹ', 'Mangoes:')} onEnter={enter} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
