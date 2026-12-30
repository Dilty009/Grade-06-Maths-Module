import { L } from '../../lang'
import { lazy, useEffect, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_GRID } from '../catalog'
import Practical from '../Practical'
import { between, limitOf, makeGrid, raceStars, runOf, type Race, type Run } from './grid'
import { spaced, ZONES } from './zones'

const GridScene = lazy(() => import('./GridScene'))
const NOTHING: number[] = []

/** The child looks for numbers in a grid of digits, in a race with a tortoise that keeps the time of the book. */
export default function GridRace({ race, onExit, onNext }: { race: Race; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const grid = useMemo(() => makeGrid(race), [race])
  const limit = limitOf(race, grid.tasks.length)
  const [phase, setPhase] = useState<'ready' | 'look' | 'found' | 'done'>('ready')
  const [at, setAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [picked, setPicked] = useState(NOTHING)
  const [found, setFound] = useState<Run | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [slips, setSlips] = useState(0)
  const [message, setMessage] = useState(' ')
  const task = grid.tasks[at]
  const late = seconds >= limit
  const stars = raceStars(mistakes, late)

  // The clock rests while an answer is being read, and while the app is hidden.
  useEffect(() => {
    if (phase !== 'look') return
    const timer = setInterval(() => { if (!document.hidden) setSeconds((s) => s + 1) }, 1000)
    return () => clearInterval(timer)
  }, [phase])

  const answer = (run: Run) => {
    if (phase !== 'look') return
    setPicked(run.cells)
    if (!task.answers.includes(run)) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      setSlips(slips + 1)
      setMessage(task.hint(run))
      return
    }
    play('right')
    play('horn')
    cheer(2)
    setFound(run)
    setPhase('found')
    setMessage(L(`නිවැරදියි! ${run.down ? 'ඉහළ සිට පහළට' : 'වමේ සිට දකුණට'} ඉලක්කම් ${run.cells.length}කි`, `Correct! ${run.cells.length} digits, from ${run.down ? 'top to bottom' : 'left to right'}`))
  }
  const slide = (from: number, to: number) => {
    const cells = between(from, to, grid.size)
    if (cells.length !== picked.length || cells.some((c, i) => c !== picked[i])) {
      play('tap')
      setPicked(cells)
    }
  }
  const lift = (from: number, to: number) => {
    const cells = between(from, to, grid.size)
    const run = runOf(cells, grid)
    if (run) return answer(run)
    // Not a whole number yet, so it is not counted as a mistake.
    setPicked(NOTHING)
    setMessage(cells.length < 2 ? L('සංඛ්‍යාවේ පළමු ඉලක්කමේ සිට අවසන් ඉලක්කම දක්වා ඇඟිල්ල අදින්න', 'Slide your finger from the first digit to the last digit') : L('එක් කළු කොටුවක සිට මීළඟ කළු කොටුව දක්වා ඇති මුළු සංඛ්‍යාව ම තෝරන්න', 'Choose the whole number, from one black square to the next'))
    if (cells.length > 1 && grid.cells[cells[0]] === 0) setMessage(L('0න් ආරම්භ වන කොටස්, සංඛ්‍යා ලෙස නොගැනේ', 'A part that starts with 0 is not taken as a number'))
  }
  const next = () => {
    play('tap')
    setPicked(NOTHING)
    setFound(null)
    setSlips(0)
    setMessage(' ')
    if (at + 1 < grid.tasks.length) {
      setAt(at + 1)
      setPhase('look')
      return
    }
    setPhase('done')
    void record({ practical: PLACE_VALUE_GRID, part: race.id, stars, feeling: 0 })
  }

  const left = Math.max(0, limit - seconds)
  const digits = picked.map((c) => grid.cells[c] ?? '■').join('')
  const groups = found ? spaced(found.number).split(' ') : []
  const answered = at + (phase === 'found' || phase === 'done' ? 1 : 0)
  return (
    <Practical
      label={race.name} page={race.book ? '18-20' : undefined} onExit={onExit}
      scene={(
        <GridScene
          key={race.id} size={grid.size} cells={grid.cells} picked={picked} found={!!found} locked={phase !== 'look'}
          help={phase === 'look' && slips > 1 ? task.answers[0].cells[0] : null}
          child={answered / grid.tasks.length} rival={seconds / limit} onSlide={slide} onLift={lift}
        />
      )}
    >
      {phase === 'done' ? (
        <Result
          title={late ? L('තරඟය නිම කර ඇත!', 'You finished the race!') : L('ඔබ ඉබ්බා පරදවා ඇත!', 'You beat the tortoise!')} practical={PLACE_VALUE_GRID} part={race.id} stars={stars}
          nextLabel={L("මීළඟ තරඟයට", 'To the next race')} onNext={onNext} onExit={onExit}
        />
      ) : phase === 'ready' ? (
        <div className="quiz">
          <h2>{L('ඉබ්බාට පෙර නිම කරන්න!', 'Finish before the tortoise!')}</h2>
          <ul className="rules">
            <li>{L('සංඛ්‍යා කියවිය යුත්තේ වමේ සිට දකුණට හෝ ඉහළ සිට පහළට ය.', 'Read the numbers from left to right or from top to bottom.')}</li>
            <li>{L('සංඛ්‍යාවක් එක් කළු කොටුවක සිට මීළඟ කළු කොටුව දක්වා ඇත.', 'A number goes from one black square to the next.')}</li>
            <li>{L('පළමු ඉලක්කමේ සිට අවසන් ඉලක්කම දක්වා ඇඟිල්ල අදින්න.', 'Slide your finger from the first digit to the last digit.')}</li>
          </ul>
          <p className="message">{L(<>ප්‍රශ්න {grid.tasks.length}කි. ලැබෙන කාලය මිනිත්තු {limit / 60}කි</>, <>{grid.tasks.length} questions, {limit / 60} minutes</>)}</p>
          <button className="main" onClick={() => { play('horn'); setPhase('look') }}>{L('තරඟය ආරම්භ කරමු', 'Start the race')}</button>
        </div>
      ) : (
        <div className="quiz race" key={at}>
          <p className="step">{L(<>
            ප්‍රශ්න {at + 1}/{grid.tasks.length} · {late ? 'ඉබ්බා තරඟය නිම කළේ ය. ඔබ දිගට ම කරන්න' : `ඉතිරි කාලය ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
          </>, <>Question {at + 1}/{grid.tasks.length} · {late ? 'The tortoise has finished, but keep going' : `Time left ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</>)}</p>
          <h2>{task.ask}</h2>
          <p className={digits.length > 7 ? 'bignumber long' : 'bignumber'}>
            {found
              ? groups.map((group, i) => <b key={i} style={{ background: ZONES[groups.length - 1 - i].colour }}>{group}</b>)
              : digits || '…'}
          </p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {phase === 'found' && <button className="main" onClick={next}>{answered === grid.tasks.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button>}
          {phase === 'look' && (
            <div className="keys">
              {grid.runs.map((run) => (
                <button key={`${run.down}${run.cells[0]}`} onClick={() => answer(run)}>{run.down ? L('පහළට', 'Down') : L('දකුණට', 'Across')} {run.number}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
