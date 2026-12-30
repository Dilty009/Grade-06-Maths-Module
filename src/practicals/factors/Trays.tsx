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
  const round = useRound(practical, id, L('පේළි ගණන වෙනස් කරමින්, සම්පූර්ණ සෘජුකෝණාස්‍රයක් සෑදෙන ආකාර සොයන්න', 'Change the number of rows and find the ways that make an exact rectangle'))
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
    if (n % rows) return round.slip(L(`පේළි ${rows}ක් සෑදූ විට රතු පාටින් දක්වා ඇති ඒවා ඉතිරි වේ. එය සෘජුකෝණාස්‍රයක් නොවේ`, `With ${rows} rows, the red ones are left over. That is not a rectangle`))
    const side = Math.min(rows, n / rows)
    if (found.includes(side)) return round.slip(side === rows ? L('එම ආකාරය ඔබ කලින් ලියා ඇත. තවත් ආකාර සොයන්න', 'You have already noted that one. Look for more ways') : L(`එය ${side} × ${n / side} ම වේ. වෙනස් වී ඇත්තේ හැරවුම පමණි`, `That is the same as ${side} × ${n / side}, only turned around`))
    round.hit(L(`නිවැරදියි! ${n} = ${side} × ${n / side}`, `Correct! ${n} = ${side} × ${n / side}`), 1, button)
    setFound([...found, side].sort((a, b) => a - b))
  }
  const enough = (button: Element) => {
    if (found.length < pairs.length) return round.slip(L('තවත් ආකාරයක් ඇත! පේළි ගණන එකින් එක වැඩි කර බලන්න', 'There is one more way! Increase the number of rows one by one'))
    round.hit(L(`නිවැරදියි, ඇති ආකාර ගණන ${pairs.length}කි`, `Yes, there ${pairs.length === 1 ? 'is only 1 way' : `are ${pairs.length} ways in all`}`), 1, button)
    setPhase('count')
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRows(0)
    setFound([])
    setPhase('find')
    round.say(L('අලුත් සංඛ්‍යාවක්! පේළි සාදා බලමු', 'A new number! Let us make rows'))
  }
  const across = rows ? Math.floor(n / rows) : 0
  return (
    <Practical
      label={L("සාධක සොයමු", 'Find the factors')} page={page} onExit={onExit}
      scene={<GroupScene key={`tray${n}`} show={{ kind: 'heap', thing, n, rows: rows || undefined, sign: rows ? (n % rows ? `${rows} × ${across} + ${n % rows}` : `${rows} × ${across}`) : String(n) }} closed={round.done} />}
    >
      {round.done ? (
        <Result title={L("සාධක සොයා ගෙන ඇත!", 'You found the factors!')} practical={practical} part={id} stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          {numbers.length > 1 && <p className="step">{L(<>සංඛ්‍යා {at + 1}/{numbers.length}</>, <>Number {at + 1}/{numbers.length}</>)}</p>}
          <Asking of={phase === 'find' ? 'find' : 'count'} round={round}>
          <h2>{phase === 'find' ? L(`${story} ${n}ක් සෘජුකෝණාස්‍රයකට සකස් කළ හැකි ආකාර සියල්ල සොයන්න`, `${story}: find all the ways of arranging ${n} in a rectangle`) : phase === 'count' ? L(`${n}ට ඇති සාධක ගණන කීය ද?`, `How many factors does ${n} have?`) : L(`${n}හි සාධක: ${factorsOf(n).join(', ')}`, `The factors of ${n}: ${factorsOf(n).join(', ')}`)}</h2>
          <p className="pairs">{found.map((side) => <b key={side}>{side} × {n / side}</b>)}</p>
          <Message round={round} />
          {phase === 'find' && (
            <>
              <div className="nudge">
                <button aria-label={L("පේළියක් අඩු කරන්න", 'One row less')} disabled={rows < 2} onClick={() => turn(-1)}>−</button>
                <button className="main" disabled={!rows} onClick={(e) => keep(e.currentTarget)}>{rows ? L(`පේළි ${rows}: ලියා ගන්න`, `${rows} ${rows === 1 ? 'row' : 'rows'}: note it down`) : L('පේළි සාදන්න', 'Make rows')}</button>
                <button aria-label={L("පේළියක් වැඩි කරන්න", 'One row more')} onClick={() => turn(1)}>+</button>
              </div>
              <button className="soft" disabled={!found.length} onClick={(e) => enough(e.currentTarget)}>{L('තවත් ආකාර නැත!', 'No more ways!')}</button>
            </>
          )}
          {phase === 'count' && (
            <Pad before={L("සාධක", 'Factors')} onEnter={(given, button) => {
              if (given !== factorsOf(n).length) return round.slip(L('ඔබ සොයා ගත් ගුණිතවල ඇති එකිනෙකට වෙනස් සංඛ්‍යා ගණන් කරන්න. එක ම සංඛ්‍යාව දෙවරක් නොගන්න', 'Count the different numbers in the products you found. Do not count the same one twice'))
              round.hit(given === 2 ? L('නිවැරදියි! සාධක වන්නේ 1 සහ එම සංඛ්‍යාව පමණි', 'Correct! Only 1 and the number itself') : L(`නිවැරදියි! සාධක ${given}කි`, `Correct! ${given} factors`), 2, button)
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
