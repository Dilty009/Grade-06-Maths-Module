import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { spaced } from '../place-value/zones'
import Practical from '../Practical'
import { farmStars } from './harvest'
import { answerOf, turn, type Machine } from './shift'
import type { Tile } from './ShiftScene'

const ShiftScene = lazy(() => import('./ShiftScene'))
const lay = (n: number, from: number): Tile[] =>
  [...String(n)].map((d, i, all) => ({ id: from + i, digit: Number(d), place: all.length - 1 - i, nought: false }))
const ZEROS: Record<number, string> = { 10: L('10න් නම් එක් වරක්', 'For 10, press once:'), 100: L('100 = 10 × 10 බැවින් දෙවරක්', '100 is 10 × 10, so press twice:'), 1000: L('1 000 = 10 × 10 × 10 බැවින් තුන් වරක්', '1 000 is 10 × 10 × 10, so press three times:') }

/** Digits slide one place for every ×10 or ÷10. */
export default function ShiftMachine({ machine, practical, onExit, onNext }: { machine: Machine; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [value, setValue] = useState(machine.tasks[0].n)
  const [tiles, setTiles] = useState(() => lay(machine.tasks[0].n, 0))
  const [right, setRight] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(L('Button එක ඔබා, ඉලක්කම් නිවැරදි ස්ථානවලට ගෙන යන්න', 'Press the button to move the digits to new places'))
  const task = machine.tasks[at]
  const stars = farmStars(mistakes)
  // The groups of three stay together, and a long sum breaks only before its sign.
  const firm = (n: number) => spaced(n).replace(/ /g, '\u00a0')
  const sum = task && `${firm(task.n)} ${task.op}\u00a0${firm(task.by)}`

  const press = (op: '×' | '÷') => {
    if (right || !task) return
    const next = turn(value, op)
    if (next === null) {
      play('wrong')
      setMessage(op === '÷' ? L('අගට 0ක් නොමැති බැවින් තවත් 10න් බෙදිය නොහැකි ය', 'There is no 0 at the end, so it cannot be divided by 10 again') : L('මේසයේ ඉඩ ප්‍රමාණවත් නොවේ', 'There is no more room on the table'))
      return
    }
    play('place')
    const id = Math.max(...tiles.map((t) => t.id)) + 1
    const here = tiles.filter((t) => t.place >= 0)
    setTiles(op === '×'
      ? [...here.map((t) => ({ ...t, place: t.place + 1 })), { id, digit: 0, place: 0, nought: true }]
      : here.map((t) => ({ ...t, place: t.place - 1 })))
    setValue(next)
    setMessage(op === '×' ? L('සෑම ඉලක්කමක් ම එක් ස්ථානයක් වමට ගමන් කර ඇත', 'Every digit moved one place to the left') : L('සෑම ඉලක්කමක් ම එක් ස්ථානයක් දකුණට ගමන් කර ඇත', 'Every digit moved one place to the right'))
  }
  const check = (button: Element) => {
    if (value !== answerOf(task)) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      setMessage(L(`${ZEROS[task.by]} ${task.op}10 ඔබන්න`, `${ZEROS[task.by]} ${task.op}10`))
      return
    }
    play('right')
    cheer(2, button)
    setRight(true)
    setMessage(L(`නිවැරදියි! ${sum} = ${spaced(value)}`, `Correct! ${sum} = ${spaced(value)}`))
  }
  const next = () => {
    play('tap')
    const following = machine.tasks[at + 1]
    setAt(at + 1)
    setRight(false)
    if (!following) return void record({ practical, part: machine.id, stars, feeling: 0 })
    setValue(following.n)
    setTiles(lay(following.n, Math.max(...tiles.map((t) => t.id)) + 1))
    setMessage(' ')
  }
  return (
    <Practical label={L(`යන්ත්‍රය ${machine.id}`, `Machine ${machine.id}`)} page={machine.page} onExit={onExit} scene={<ShiftScene key={machine.id} tiles={tiles} locked={right || !task} onTurn={press} />}>
      {!task ? (
        <Result title={L(`${machine.id} වන යන්ත්‍රය ජය ගෙන ඇත!`, `You won machine ${machine.id}!`)} practical={practical} part={machine.id} stars={stars} nextLabel={L("මීළඟ යන්ත්‍රයට", 'To the next machine')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{machine.tasks.length}</>, <>Question {at + 1}/{machine.tasks.length}</>)}</p>
          {task.story && <h2>{task.story.replace(/(\d) (?=\d)/g, '$1\u00a0')}</h2>}
          <p className="bignumber sumline">{sum}</p>
          <p className="split">{L(<>දැන් ඇති සංඛ්‍යාව: <b key={value}>{spaced(value)}</b></>, <>Now you have <b key={value}>{spaced(value)}</b></>)}</p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {right ? <button className="main" onClick={next}>{at + 1 === machine.tasks.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button>
            : <button className="main" onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>}
          <div className="keys"><button onClick={() => press('×')}>×10</button><button onClick={() => press('÷')}>÷10</button></div>
        </div>
      )}
    </Practical>
  )
}
