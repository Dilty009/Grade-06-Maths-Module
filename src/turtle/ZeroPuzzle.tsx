import { useEffect, useState } from 'react'
import { L } from '../lang'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import Pad from '../practicals/operations/Pad'
import Practical from '../practicals/Practical'
import { Asking, Message, type Round } from '../practicals/round'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'
import { begin, fill, isDone, MANY, OWN, pairAt, squares, STARTS, type Row, type Start } from './zero'
import ZeroScene, { type Shown } from './ZeroScene'

const NAME = L('බිංදුවට යන කොටු', 'Squares down to zero')
const show = L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')
const start = L('එක ළඟ ඇති සංඛ්‍යා දෙකේ වෙනස සොයන්න', 'Find the difference of the two neighbours')
interface GameProps { round: Round; onShow(shown: Shown): void }

export default function ZeroPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const [shown, setShown] = useState<Shown>({ rows: [[null, null, null, null]], corner: null })
  const round = usePuzzle('turtle-5', part, part === OWN ? ' ' : start)
  const given = STARTS.find((s) => s.id === part)
  const many = shown.rows.length
  // The same four numbers as in another part, at other corners.
  const twin = given && STARTS.find((s) => s !== given && [...s.numbers].sort().join() === [...given.numbers].sort().join())
  return (
    <Practical label={NAME} page={given?.page ?? '16'} onExit={onExit} scene={<ZeroScene key={part} {...shown} done={isDone(shown.rows)} />}>
      {round.done ? (
        <Won puzzle="turtle-5" title={L(`කොටු ${many}කින් බිංදුවට ළඟා වී ඇත!`, `Down to zero in ${many} squares!`)} onExit={onExit} onNext={onNext}>
          {twin && <p>{L(`${twin.numbers.join(', ')} ගත් විට කොටු ගණන ${squares(twin.numbers).length}කි. සංඛ්‍යා හතර ම සමාන ය! ඒවායේ ස්ථාන මාරු කළ විට කොටු ගණන ද වෙනස් වේ.`, `With ${twin.numbers.join(', ')} it takes ${squares(twin.numbers).length} squares. The four numbers are the same! When they change places, the number of squares changes too.`)}</p>}
        </Won>
      ) : <div className="quiz magic zero">{given ? <Climb given={given} round={round} onShow={setShown} /> : <Own round={round} onShow={setShown} />}</div>}
    </Practical>
  )
}

/** The child works out one difference after the other. */
function Climb({ given, round, onShow }: GameProps & { given: Start }) {
  const [rows, setRows] = useKept<Row[]>(`turtle-5.${given.id}`, begin(given))
  const done = isDone(rows)
  const corner = rows.at(-1)!.indexOf(null)
  useEffect(() => onShow({ rows, corner: done ? null : corner }), [rows]) // eslint-disable-line react-hooks/exhaustive-deps
  if (done) {
    return (
      <>
        <h2>{L('හතර ම බිංදුව වේ!', 'All four are zero!')}</h2>
        <Message round={round} />
        <button className="main" onClick={round.finish}>{show}</button>
        <button className="quiet" onClick={() => { play('whoosh'); setRows(begin(given)); round.say(start) }}>{L('මුල සිට', 'Start again')}</button>
      </>
    )
  }
  const [a, b] = pairAt(rows.at(-2)!, corner)
  const enter = (n: number, button: Element) => {
    if (n !== a - b) {
      const tens = Math.floor(b / 10) * 10
      return round.slip(tens && b % 10 ? L(`පළමු ව ${a} − ${tens} = ${a - tens}. දැන් එයින් තවත් ${b % 10}ක් අඩු කරන්න`, `First ${a} − ${tens} = ${a - tens}. Now take away ${b % 10} more`) : L(`${a}න් ${b}ක් අඩු කර, නැවත බලන්න`, `Take ${b} away from ${a} and look again`))
    }
    const next = fill(rows, corner)
    setRows(next)
    const right = `${a} − ${b} = ${n}`
    if (isDone(next)) return round.hit(L(`${right}. කොටු ${next.length}කින් බිංදුවට!`, `${right}. Down to zero in ${next.length} squares!`), 2, button)
    if (next.length > rows.length) return round.hit(L(`${right}. කොටුව සම්පූර්ණ ය. මීළඟ කොටුව බලමු!`, `${right}. The square is full, now the next one!`), 1, button)
    play('found')
    const filled = (all: Row[]) => all.at(-1)!.filter((x) => x !== null).length
    round.say(filled(next) - filled(rows) > 1 ? L(`${right}. එම සංඛ්‍යා දෙක ම ඇති අනෙක් ස්ථානයේ ද ${n} වේ`, `${right}. The other place between the same numbers is ${n} too`) : right, true)
  }
  return (
    <Asking of={`${rows.length}.${corner}`} round={round}>
      <p className="step">{L(`${rows.length} වන කොටුව`, `Square ${rows.length}`)}</p>
      <Message round={round} />
      <Pad key={`${rows.length}.${corner}`} before={`${a} − ${b} =`} onEnter={enter} />
    </Asking>
  )
}

/** Page 16: any four numbers below 100, that need more than five squares. */
function Own({ round, onShow }: GameProps) {
  const [mine, setMine] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const [tried, setTried] = useState<{ numbers: number[]; many: number }[]>([])
  const all = mine.length === 4 ? squares(mine) : null
  const over = !!all && step === all.length - 1
  useEffect(() => {
    onShow(all ? { rows: all.slice(0, step + 1), corner: null } : { rows: [[0, 1, 2, 3].map((i) => mine[i] ?? null)], corner: mine.length })
  }, [mine, step]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!all || over) return
    const timer = setTimeout(() => {
      setStep(step + 1)
      if (step + 2 < all.length) return play('place')
      const many = all.length
      if (many > MANY) round.hit(L(`කොටු ${many}ක් ලැබුණි! එය ${MANY}ට වඩා වැඩි ය`, `${many} squares! That is more than ${MANY}`))
      else round.slip(L(`කොටු ${many}කි. ${MANY}ට වඩා ලැබිය යුතු ය. වෙනත් සංඛ්‍යා 4ක් සිතමු`, `Only ${many} squares. We need more than ${MANY}, so think of other numbers`))
    }, still ? 60 : 1100)
    return () => clearTimeout(timer)
  }, [mine, step]) // eslint-disable-line react-hooks/exhaustive-deps
  const enter = (n: number) => {
    if (n > 99) return round.slip(L('100ට අඩු සංඛ්‍යාවක් ලියන්න', 'Take a number below 100'))
    if (mine.length === 3 && [...mine, n].every((m) => m === 0)) return round.slip(L('හතර ම 0 විය නොහැකි ය', 'They cannot all be 0'))
    play('place')
    round.say(' ')
    setMine([...mine, n])
  }
  const again = () => {
    play('whoosh')
    setTried([{ numbers: mine, many: all!.length }, ...tried].slice(0, 3))
    setMine([])
    setStep(0)
    round.say(' ')
  }
  const list = tried.length > 0 && <p className="pairs bonds">{tried.map((t, i) => <b key={i}>{L(`${t.numbers.join(', ')}: කොටු ${t.many}`, `${t.numbers.join(', ')}: ${t.many} squares`)}</b>)}</p>
  if (all) {
    return (
      <>
        <p className="step">{L(`කොටු ${step + 1}`, `${step + 1} ${step ? 'squares' : 'square'}`)}</p>
        <p className="bignumber word">{mine.join(', ')}</p>
        <Message round={round} />
        {over && all.length > MANY && <button className="main" onClick={round.finish}>{show}</button>}
        {over && <button className={all.length > MANY ? 'quiet' : 'main'} onClick={again}>{L('වෙනත් සංඛ්‍යා 4ක්', 'Four other numbers')}</button>}
      </>
    )
  }
  return (
    <>
      <h2>{L(`කොටු ${MANY}කට වඩා ලැබෙන සංඛ්‍යා 4ක් සොයන්න`, `Find 4 numbers that need more than ${MANY} squares`)}</h2>
      {list || <p>{L('100ට අඩු සංඛ්‍යා 4ක් ලියන්න. එවිට කොටු ඉබේ ම සෑදේ', 'Give 4 numbers below 100. The squares build themselves')}</p>}
      <Message round={round} />
      <Pad key={mine.length} before={L(`${mine.length + 1} වන සංඛ්‍යාව:`, `Number ${mine.length + 1}:`)} onEnter={enter} />
      {tried.length > 1 && <div className="helpers"><button className="ask" onClick={() => { play('found'); round.say(L('සෑම සංඛ්‍යාවක් ම, පෙර සංඛ්‍යාව මෙන් දෙගුණයක් පමණ ගන්න. 3න් හෝ ඊට වැඩි සංඛ්‍යාවකින් ආරම්භ කරන්න', 'Make each number about twice the one before. Start with 3 or more')) }}><i aria-hidden="true">🐢</i> {ASK}</button></div>}
    </>
  )
}
