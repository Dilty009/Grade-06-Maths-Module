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
const ZEROS: Record<number, string> = { 10: '10 කියන්නේ එක පාරක්', 100: '100 කියන්නේ 10 × 10, ඒ නිසා දෙපාරක්', 1000: '1 000 කියන්නේ 10 × 10 × 10, ඒ නිසා තුන් පාරක්' }

/** Digits slide one place for every ×10 or ÷10. */
export default function ShiftMachine({ machine, practical, onExit, onNext }: { machine: Machine; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [value, setValue] = useState(machine.tasks[0].n)
  const [tiles, setTiles] = useState(() => lay(machine.tasks[0].n, 0))
  const [right, setRight] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState('බොත්තම ඔබලා ඉලක්කම් තැන් මාරු කරන්න')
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
      setMessage(op === '÷' ? 'අගට 0ක් නැහැ, ඒ නිසා තව 10න් බෙදන්න බැහැ' : 'මේසේ ඉඩ මදි')
      return
    }
    play('place')
    const id = Math.max(...tiles.map((t) => t.id)) + 1
    const here = tiles.filter((t) => t.place >= 0)
    setTiles(op === '×'
      ? [...here.map((t) => ({ ...t, place: t.place + 1 })), { id, digit: 0, place: 0, nought: true }]
      : here.map((t) => ({ ...t, place: t.place - 1 })))
    setValue(next)
    setMessage(op === '×' ? 'හැම ඉලක්කමක් ම එක තැනක් වමට ගියා' : 'හැම ඉලක්කමක් ම එක තැනක් දකුණට ගියා')
  }
  const check = (button: Element) => {
    if (value !== answerOf(task)) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      setMessage(`${ZEROS[task.by]} ${task.op}10 ඔබන්න`)
      return
    }
    play('right')
    cheer(2, button)
    setRight(true)
    setMessage(`හරි! ${sum} = ${spaced(value)}`)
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
    <Practical label={`යන්ත්‍රය ${machine.id}`} page={machine.page} onExit={onExit} scene={<ShiftScene key={machine.id} tiles={tiles} locked={right || !task} onTurn={press} />}>
      {!task ? (
        <Result title={`යන්ත්‍රය ${machine.id} දිනුවා!`} practical={practical} part={machine.id} stars={stars} nextLabel="ඊළඟ යන්ත්‍රයට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">ප්‍රශ්න {at + 1}/{machine.tasks.length}</p>
          {task.story && <h2>{task.story.replace(/(\d) (?=\d)/g, '$1\u00a0')}</h2>}
          <p className="bignumber sumline">{sum}</p>
          <p className="split">දැන් තියෙන්නේ <b key={value}>{spaced(value)}</b></p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {right ? <button className="main" onClick={next}>{at + 1 === machine.tasks.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button>
            : <button className="main" onClick={(e) => check(e.currentTarget)}>හරිද බලමු</button>}
          <div className="keys"><button onClick={() => press('×')}>×10</button><button onClick={() => press('÷')}>÷10</button></div>
        </div>
      )}
    </Practical>
  )
}
