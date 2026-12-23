import { L } from '../lang'
import { play } from '../lib/sound'
import Pad from '../practicals/operations/Pad'
import { spaced } from '../practicals/place-value/zones'
import Practical from '../practicals/Practical'
import { Asking, Message } from '../practicals/round'
import LanesScene from './LanesScene'
import { cellsOf, LANES, lanesOf, nameOf } from './multiply'
import { useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const NAME = L('චීන කොටු', 'Chinese boxes')
const start = L('උඩ ඉලක්කමෙන් දකුණු පැත්තේ ඉලක්කම ගුණ කරන්න', 'Multiply the digit above by the digit on the right')

/** Multiplying in cells: first the products of the digits, then the sums along the slanted lanes. */
export default function LanesPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const product = LANES.find((p) => p.id === part)!
  const { a, b, page } = product
  const cells = cellsOf(product), lanes = lanesOf(product)
  /** Cells first, then lanes, then the reading of the answer. */
  const [at, setAt] = useKept(`turtle-8.${part}`, 0)
  const round = usePuzzle('turtle-8', part, start)
  const filled = Math.min(at, cells.length), summed = Math.min(Math.max(at - cells.length, 0), lanes.length)
  const over = at > cells.length + lanes.length
  const cell = cells[at], lane = cell ? undefined : lanes[at - cells.length]
  const terms = lane && [...lane.digits.map((d) => d.n), ...(lane.carry ? [lane.carry] : [])]

  const next = (text: string, button: Element, size: 1 | 2 = 1) => { setAt(at + 1); round.hit(text, size, button) }
  const enter = (n: number, button: Element) => {
    if (cell) {
      const right = cell.a * cell.b
      if (n !== right) return round.slip(cell.b > 1 ? L(`${cell.a} × ${cell.b - 1} = ${right - cell.a}. ඒකට තව ${cell.a}ක් එකතු කරන්න`, `${cell.a} × ${cell.b - 1} = ${right - cell.a}. Add ${cell.a} more`) : L(`${cell.a} එක පාරයි`, `${cell.a}, just once`))
      if (at === cells.length - 1) return next(L('කොටු ඔක්කොම පිරුණා! දැන් ඇළවල් දිගේ එකතු කරමු', 'All cells are full! Now we add along the lanes'), button)
      return next(right > 9 ? L(`හරි! උඩට ${Math.floor(right / 10)}, යටට ${right % 10}`, `Right! ${Math.floor(right / 10)} goes above the line, ${right % 10} below`) : L(`හරි! ${right}ට දහයේ ඒවා නැහැ, ඒ නිසා උඩට 0`, `Right! ${right} has no tens, so 0 goes above the line`), button)
    }
    if (lane) {
      if (n !== lane.sum) return round.slip(lane.carry ? L(`කලින් ඇළෙන් ආපු ${lane.carry}ත් එකතු කරන්න`, `Add the ${lane.carry} from the lane before too`) : L('පාට ඇළේ තියෙන ඉලක්කම් විතරක් එකතු කරන්න', 'Add only the digits in the bright lane'))
      return next(n > 9 ? L(`හරි! ${n % 10} මෙතන තියලා, ${Math.floor(n / 10)} ඊළඟ ඇළට`, `Right! ${n % 10} stays here, and ${Math.floor(n / 10)} goes to the next lane`) : L(`හරි! ${n}`, `Right! ${n}`), button)
    }
    if (n !== a * b) return round.slip(L('වම් පැත්තේ උඩ ඉඳන් පල්ලෙහාට, ඊට පස්සේ යට පේළිය වමේ ඉඳන් දකුණට කියවන්න', 'Read down the left side, then along the bottom from left to right'))
    next(`${nameOf(product)} = ${spaced(n)}!`, button, 2)
  }
  return (
    <Practical label={NAME} page={page} onExit={onExit} scene={<LanesScene key={part} product={product} filled={filled} summed={summed} asking={!!cell} reading={!cell && !lane} />}>
      {round.done ? (
        <Won puzzle="turtle-8" title={`${nameOf(product)} = ${spaced(a * b)}`} onExit={onExit} onNext={onNext}>
          <p>{L('චීන ජාතිකයෝ පාවිච්චි කරපු ක්‍රමයක් නිසා මේකට කියන්නේ චීන ගුණන ක්‍රමය කියලා.', 'The Chinese used this way to multiply, so it is called the Chinese method.')}</p>
        </Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={Math.min(at, cells.length + lanes.length)} round={round}>
          <h2>{over ? `${nameOf(product)} = ${spaced(a * b)}` : cell ? `${nameOf(product)} = ?` : lane ? L('පාට ඇළේ ඉලක්කම් එකතු කරන්න', 'Add the digits in the bright lane') : L('දැන් පිළිතුර කියවන්න', 'Now read the answer')}</h2>
          <Message round={round} />
          {over ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button><button className="quiet" onClick={() => { play('whoosh'); setAt(0); round.say(start) }}>{L('මුල ඉඳන්', 'Start again')}</button></>
            : <Pad key={at} before={cell ? `${cell.a} × ${cell.b} =` : terms ? `${terms.join(' + ')} =` : `${nameOf(product)} =`} onEnter={enter} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
