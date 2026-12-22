import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import Practical from '../Practical'
import type { Gauge, Reading } from './heat'
import { num } from './line'

const GaugeScene = lazy(() => import('./GaugeScene'))

const WORDS = {
  heat: { label: 'උෂ්ණත්වමානය', win: 'උෂ්ණත්වමානය දිනුවා!' },
  sea: { label: 'අයිස් කන්ද', win: 'අයිස් කන්දේ රහස හොයාගත්තා!' },
  canal: { label: 'වාන් ඇළ', win: 'ජල මට්ටම් ඔක්කොම කියෙව්වා!' },
}

/** A thermometer, or the depth of the sea, to set and to read. */
export default function GaugeRoom({ gauge, practical, onExit, onNext }: { gauge: Gauge; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const words = WORDS[gauge.scene]
  const first = gauge.tasks[0]
  const [at, setAt] = useState(0)
  const [level, setLevel] = useState(first.kind === 'read' ? first.to : gauge.start)
  const [found, setFound] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const [wrong, setWrong] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(first.kind === 'set' ? 'කහ පාට බෝලය ඇදලා මට්ටම හදන්න' : 'කහ පාට ඉර ළඟ සංඛ්‍යාව කියවන්න')
  const task = gauge.tasks[at] as Reading | undefined
  const stars = farmStars(mistakes)
  const movable = task?.kind === 'set' && !right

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
      if (task.to < 0 && level === -task.to) return slip('අගය බිංදුවට පහළින් වෙන්න ඕන, උඩින් නෙවෙයි')
      return slip(level < task.to ? 'තව උඩට' : 'තව පහළට')
    }
    setFound([...found, level])
    win(`හරි! ${task.done}`, button)
  }
  const answer = (option: string, button: Element) => {
    if (task?.kind === 'read') {
      if (option === num(task.to)) {
        setFound([...found, task.to])
        return win(`හරි! ${task.done}`, button)
      }
      slip('බිංදුවේ ඉඳන් ගණන් කරන්න. පහළට නම් සෘණයි')
    } else if (task?.kind === 'ask') {
      if (option === task.right) return win('හරි!', button)
      slip(task.hint)
    }
    setWrong([...wrong, option])
  }
  const next = () => {
    play('tap')
    const following = gauge.tasks[at + 1] as Reading | undefined
    setAt(at + 1)
    setRight(false)
    setWrong([])
    setMessage(' ')
    if (!following) return void record({ practical, part: gauge.id, stars, feeling: 0 })
    if (following.kind === 'read') setLevel(following.to)
  }
  const nudge = (by: number) => {
    play('tap')
    setLevel(Math.min(gauge.to, Math.max(gauge.from, level + by * gauge.step)))
  }
  const options = task?.kind === 'read' ? task.options.map(num) : task?.kind === 'ask' ? task.options : null
  return (
    <Practical label={words.label} page={gauge.page} onExit={onExit} scene={<GaugeScene key={gauge.id} gauge={gauge} level={level} found={found} closed={!task} onSlide={movable ? setLevel : undefined} />}>
      {!task ? (
        <Result title={words.win} practical={practical} part={gauge.id} stars={stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">ප්‍රශ්න {at + 1}/{gauge.tasks.length}</p>
          <h2>{task.kind === 'set' ? `${task.icon} ${task.text}` : task.text}</h2>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {right ? <button className="main" onClick={next}>{at + 1 === gauge.tasks.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button> : options ? (
            <div className="options">
              {options.map((o) => <button key={o} className={wrong.includes(o) ? 'wrong' : ''} disabled={wrong.includes(o)} onClick={(e) => answer(o, e.currentTarget)}>{o}</button>)}
            </div>
          ) : (
            <div className="nudge">
              <button aria-label="එකක් පහළට" onClick={() => nudge(-1)}>▼</button>
              <button className="main" onClick={(e) => check(e.currentTarget)}>හරිද බලමු</button>
              <button aria-label="එකක් උඩට" onClick={() => nudge(1)}>▲</button>
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
