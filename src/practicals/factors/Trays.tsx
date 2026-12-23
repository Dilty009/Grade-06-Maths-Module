import { L } from '../../lang'
import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Asking, Message, Next, useRound, type LevelProps } from '../round'
import type { Tray } from './levels'
import { factorsOf, pairsOf } from './numbers'

const GroupScene = lazy(() => import('../GroupScene'))
/** Beyond this the rectangles are only turned ones, for the numbers of the textbook. */
const MOST = 12

/** One number of things, laid in rows until every rectangle is found. The sides are its factors. */
export default function Trays({ tray, practical, onExit, onNext }: { tray: Tray } & LevelProps) {
  const { id, page, thing, numbers, story } = tray
  const round = useRound(practical, id, L('පේළි ගණන වෙනස් කරලා, හරියට ම කොටුවක් හැදෙන විදි හොයමු', 'Change the number of rows and find the ways that make an exact rectangle'))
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
    if (n % rows) return round.slip(L(`පේළි ${rows}ක් හැදුවාම රතු ඒවා ඉතිරි වෙනවා. ඒක කොටුවක් නෙවෙයි`, `With ${rows} rows, the red ones are left over. That is not a rectangle`))
    const side = Math.min(rows, n / rows)
    if (found.includes(side)) return round.slip(side === rows ? L('ඒක කලින් ලියාගත්තා. තව විදි බලන්න', 'You have already noted that one. Look for more ways') : L(`ඒක ${side} × ${n / side} ම තමයි, හැරෙව්වා විතරයි`, `That is the same as ${side} × ${n / side}, only turned around`))
    round.hit(L(`හරි! ${n} = ${side} × ${n / side}`, `Correct! ${n} = ${side} × ${n / side}`), 1, button)
    setFound([...found, side].sort((a, b) => a - b))
  }
  const enough = (button: Element) => {
    if (found.length < pairs.length) return round.slip(L('තව විදියක් තියෙනවා! පේළි ගණන එකින් එක වැඩි කරලා බලන්න', 'There is one more way! Increase the number of rows one by one'))
    round.hit(L(`ඔව්, ඔක්කොම විදි ${pairs.length}යි`, `Yes, there ${pairs.length === 1 ? 'is only 1 way' : `are ${pairs.length} ways in all`}`), 1, button)
    setPhase('count')
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRows(0)
    setFound([])
    setPhase('find')
    round.say(L('අලුත් සංඛ්‍යාවක්! පේළි හදලා බලමු', 'A new number! Let us make rows'))
  }
  const across = rows ? Math.floor(n / rows) : 0
  return (
    <Practical
      label={L("සාධක හොයමු", 'Find the factors')} page={page} onExit={onExit}
      scene={<GroupScene key={`tray${n}`} show={{ kind: 'heap', thing, n, rows: rows || undefined, sign: rows ? (n % rows ? `${rows} × ${across} + ${n % rows}` : `${rows} × ${across}`) : String(n) }} closed={round.done} />}
    >
      {round.done ? (
        <Result title={L("සාධක හොයාගත්තා!", 'You found the factors!')} practical={practical} part={id} stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          {numbers.length > 1 && <p className="step">{L(<>සංඛ්‍යා {at + 1}/{numbers.length}</>, <>Number {at + 1}/{numbers.length}</>)}</p>}
          <Asking of={phase === 'find' ? 'find' : 'count'} round={round}>
          <h2>{phase === 'find' ? L(`${story} ${n}ක් කොටුවකට හදන්න පුළුවන් විදි ඔක්කොම හොයමු`, `${story}: find all the ways of arranging ${n} in a rectangle`) : phase === 'count' ? L(`${n}ට සාධක කීයක් තියෙනවද?`, `How many factors does ${n} have?`) : L(`${n}හි සාධක: ${factorsOf(n).join(', ')}`, `The factors of ${n}: ${factorsOf(n).join(', ')}`)}</h2>
          <p className="pairs">{found.map((side) => <b key={side}>{side} × {n / side}</b>)}</p>
          <Message round={round} />
          {phase === 'find' && (
            <>
              <div className="nudge">
                <button aria-label={L("පේළියක් අඩු කරන්න", 'One row less')} disabled={rows < 2} onClick={() => turn(-1)}>−</button>
                <button className="main" disabled={!rows} onClick={(e) => keep(e.currentTarget)}>{rows ? L(`පේළි ${rows}: ලියාගමු`, `${rows} ${rows === 1 ? 'row' : 'rows'}: note it down`) : L('පේළි හදමු', 'Make rows')}</button>
                <button aria-label={L("පේළියක් වැඩි කරන්න", 'One row more')} onClick={() => turn(1)}>+</button>
              </div>
              <button className="soft" disabled={!found.length} onClick={(e) => enough(e.currentTarget)}>{L('තව විදි නැහැ!', 'No more ways!')}</button>
            </>
          )}
          {phase === 'count' && (
            <Pad before={L("සාධක", 'Factors')} onEnter={(given, button) => {
              if (given !== factorsOf(n).length) return round.slip(L('හොයාගත්ත ගුණිතවල වෙනස් සංඛ්‍යා ගණන් කරන්න. එක ම එක දෙපාරක් ගන්න එපා', 'Count the different numbers in the products you found. Do not count the same one twice'))
              round.hit(given === 2 ? L('හරි! 1යි, ඒ සංඛ්‍යාව ම යි විතරයි', 'Correct! Only 1 and the number itself') : L(`හරි! සාධක ${given}යි`, `Correct! ${given} factors`), 2, button)
              setPhase('done')
            }} />
          )}
          {phase === 'done' && <Next last={last} onClick={next} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
