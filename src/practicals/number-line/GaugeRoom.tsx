import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import { learnt, Todo } from '../guide'
import Practical from '../Practical'
import type { Gauge, Reading } from './heat'
import { num } from './line'

const GaugeScene = lazy(() => import('./GaugeScene'))

const WORDS = {
  heat: { label: L('උෂ්ණත්වමානය', 'Thermometer'), win: L('උෂ්ණත්වමානය ජය ගෙන ඇත!', 'You mastered the thermometer!') },
  sea: { label: L('අයිස් කන්ද', 'Iceberg'), win: L('අයිස් කන්දේ රහස සොයා ගෙන ඇත!', 'You found the secret of the iceberg!') },
  canal: { label: L('වාන් ඇළ', 'Spillway'), win: L('ජල මට්ටම් සියල්ල කියවා ඇත!', 'You read all the water levels!') },
}

/** A thermometer, or the depth of the sea, to set and to read. */
export default function GaugeRoom({ gauge, practical, onExit, onNext }: { gauge: Gauge; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const words = WORDS[gauge.scene]
  const first = gauge.tasks[0]
  const [at, setAt] = useState(0)
  const [level, setLevel] = useState(first.kind === 'read' ? first.to : gauge.start)
  /** The ball has been moved for this question. */
  const [moved, setMoved] = useState(false)
  const [found, setFound] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const [wrong, setWrong] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(first.kind === 'set' ? ' ' : L('කහ පාට ඉර අසල ඇති සංඛ්‍යාව කියවන්න', 'Read the number near the yellow line'))
  const task = gauge.tasks[at] as Reading | undefined
  const stars = farmStars(mistakes)
  const movable = task?.kind === 'set' && !right

  const slide = (to: number) => {
    if (to !== level) setMoved(true)
    setLevel(to)
  }
  const slip = (hint: string) => {
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    setMessage(hint)
  }
  const win = (text: string, button: Element) => {
    play('right')
    cheer(2, button)
    setRight(true)
    setMessage(text)
  }
  const check = (button: Element) => {
    if (task?.kind !== 'set') return
    if (level !== task.to) {
      if (task.to < 0 && level === -task.to) return slip(L('අගය තිබිය යුත්තේ බිංදුවට පහළින් ය, ඉහළින් නොවේ', 'The value has to be below zero, not above it'))
      return slip(level < task.to ? L('තවත් ඉහළට ගෙන යන්න', 'Further up') : L('තවත් පහළට ගෙන යන්න', 'Further down'))
    }
    learnt('gauge')
    setFound([...found, level])
    win(L(`නිවැරදියි! ${task.done}`, `Correct! ${task.done}`), button)
  }
  const answer = (option: string, button: Element) => {
    if (task?.kind === 'read') {
      if (option === num(task.to)) {
        setFound([...found, task.to])
        return win(L(`නිවැරදියි! ${task.done}`, `Correct! ${task.done}`), button)
      }
      slip(L('බිංදුවේ සිට ගණන් කරන්න. බිංදුවට පහළ අගයන් සෘණ වේ', 'Count from zero. Below zero is negative'))
    } else if (task?.kind === 'ask') {
      if (option === task.right) return win(L('නිවැරදියි!', 'Correct!'), button)
      slip(task.hint)
    }
    setWrong([...wrong, option])
  }
  const next = () => {
    play('tap')
    const following = gauge.tasks[at + 1] as Reading | undefined
    setAt(at + 1)
    setRight(false)
    setMoved(false)
    setWrong([])
    setMessage(' ')
    if (!following) return void record({ practical, part: gauge.id, stars, feeling: 0 })
    if (following.kind === 'read') setLevel(following.to)
  }
  const nudge = (by: number) => {
    play('tap')
    slide(Math.min(gauge.to, Math.max(gauge.from, level + by * gauge.step)))
  }
  const options = task?.kind === 'read' ? task.options.map(num) : task?.kind === 'ask' ? task.options : null
  return (
    <Practical label={words.label} page={gauge.page} onExit={onExit} scene={<GaugeScene key={gauge.id} gauge={gauge} level={level} found={found} closed={!task} onSlide={movable ? slide : undefined} />} guide={movable ? { id: at, kind: 'gauge' } : null}>
      {!task ? (
        <Result title={words.win} practical={practical} part={gauge.id} stars={stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{gauge.tasks.length}</>, <>Question {at + 1}/{gauge.tasks.length}</>)}</p>
          <h2>{task.kind === 'set' ? `${task.icon} ${task.text}` : task.text}</h2>
          {movable ? <Todo said={message}>{moved ? L('මට්ටම නිවැරදි නම්, පිළිතුර පරීක්ෂා කරන්න', 'When the level is right, check your answer') : L('කහ පාට බෝලය ඇද, මට්ටම සකස් කරන්න', 'Drag the yellow ball to set the level')}</Todo> : <p className="message" role="status"><span key={message}>{message}</span></p>}
          {right ? <button className="main" onClick={next}>{at + 1 === gauge.tasks.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button> : options ? (
            <div className="options">
              {options.map((o) => <button key={o} className={wrong.includes(o) ? 'wrong' : ''} disabled={wrong.includes(o)} onClick={(e) => answer(o, e.currentTarget)}>{o}</button>)}
            </div>
          ) : (
            <div className="nudge">
              <button aria-label={L("එකක් පහළට", 'One down')} onClick={() => nudge(-1)}>▼</button>
              <button className={moved ? 'main' : 'main early'} onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>
              <button aria-label={L("එකක් ඉහළට", 'One up')} onClick={() => nudge(1)}>▲</button>
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
