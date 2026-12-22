import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Message, Next, useRound, type LevelProps } from '../round'
import { TRAYS } from './levels'
import { factorsOf, pairsOf } from './numbers'

const GroupScene = lazy(() => import('../GroupScene'))
/** Beyond this the rectangles are only turned ones, for the numbers of the textbook. */
const MOST = 12

/** One number of things, laid in rows until every rectangle is found. The sides are its factors. */
export default function Trays({ index, practical, onExit, onNext }: { index: number } & LevelProps) {
  const { id, page, thing, numbers, story } = TRAYS[index]
  const round = useRound(practical, id, 'පේළි ගණන වෙනස් කරලා, හරියට ම කොටුවක් හැදෙන විදි හොයමු')
  const [at, setAt] = useState(0)
  const [rows, setRows] = useState(0)
  const [found, setFound] = useState<number[]>([])
  const [phase, setPhase] = useState<'find' | 'count' | 'done'>('find')
  const n = numbers[at]
  const pairs = pairsOf(n)
  const last = at + 1 === numbers.length
  const turn = (by: number) => {
    const next = Math.max(1, Math.min(MOST, n, rows + by))
    if (next === rows) return
    play('tap')
    setRows(next)
  }
  const keep = (button: Element) => {
    if (n % rows) return round.slip(`පේළි ${rows}ක් හැදුවාම රතු ඒවා ඉතිරි වෙනවා. ඒක කොටුවක් නෙවෙයි`)
    const side = Math.min(rows, n / rows)
    if (found.includes(side)) return round.slip(side === rows ? 'ඒක කලින් ලියාගත්තා. තව විදි බලන්න' : `ඒක ${side} × ${n / side} ම තමයි, හැරෙව්වා විතරයි`)
    round.hit(`හරි! ${n} = ${side} × ${n / side}`, 1, button)
    setFound([...found, side].sort((a, b) => a - b))
  }
  const enough = (button: Element) => {
    if (found.length < pairs.length) return round.slip('තව විදියක් තියෙනවා! පේළි ගණන එකින් එක වැඩි කරලා බලන්න')
    round.hit(`ඔව්, ඔක්කොම විදි ${pairs.length}යි`, 1, button)
    setPhase('count')
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRows(0)
    setFound([])
    setPhase('find')
    round.say('අලුත් සංඛ්‍යාවක්! පේළි හදලා බලමු')
  }
  const across = rows ? Math.floor(n / rows) : 0
  return (
    <Practical
      label="සාධක හොයමු" page={page} onExit={onExit}
      scene={<GroupScene key={`tray${n}`} show={{ kind: 'heap', thing, n, rows: rows || undefined, sign: rows ? (n % rows ? `${rows} × ${across} + ${n % rows}` : `${rows} × ${across}`) : String(n) }} closed={round.done} />}
    >
      {round.done ? (
        <Result title="සාධක හොයාගත්තා!" practical={practical} part={id} stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          {numbers.length > 1 && <p className="step">සංඛ්‍යා {at + 1}/{numbers.length}</p>}
          <h2>{phase === 'find' ? `${story} ${n}ක් කොටුවකට හදන්න පුළුවන් විදි ඔක්කොම හොයමු` : phase === 'count' ? `${n}ට සාධක කීයක් තියෙනවද?` : `${n}හි සාධක: ${factorsOf(n).join(', ')}`}</h2>
          <p className="pairs">{found.map((side) => <b key={side}>{side} × {n / side}</b>)}</p>
          <Message round={round} />
          {phase === 'find' && (
            <>
              <div className="nudge">
                <button aria-label="පේළියක් අඩු කරන්න" disabled={rows < 2} onClick={() => turn(-1)}>−</button>
                <button className="main" disabled={!rows} onClick={(e) => keep(e.currentTarget)}>{rows ? `පේළි ${rows}: ලියාගමු` : 'පේළි හදමු'}</button>
                <button aria-label="පේළියක් වැඩි කරන්න" onClick={() => turn(1)}>+</button>
              </div>
              <button className="soft" disabled={!found.length} onClick={(e) => enough(e.currentTarget)}>තව විදි නැහැ!</button>
            </>
          )}
          {phase === 'count' && (
            <Pad before="සාධක" onEnter={(given, button) => {
              if (given !== factorsOf(n).length) return round.slip('හොයාගත්ත ගුණිතවල වෙනස් සංඛ්‍යා ගණන් කරන්න. එක ම එක දෙපාරක් ගන්න එපා')
              round.hit(given === 2 ? 'හරි! 1යි, ඒ සංඛ්‍යාව ම යි විතරයි' : `හරි! සාධක ${given}යි`, 2, button)
              setPhase('done')
            }} />
          )}
          {phase === 'done' && <Next last={last} onClick={next} />}
        </div>
      )}
    </Practical>
  )
}
