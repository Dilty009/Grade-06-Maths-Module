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
    setMessage(`හරි! ${run.down ? 'උඩ ඉඳන් පහළට' : 'වමේ ඉඳන් දකුණට'} ඉලක්කම් ${run.cells.length}යි`)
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
    setMessage(cells.length < 2 ? 'පළවෙනි ඉලක්කමේ ඉඳන් අන්තිම ඉලක්කමට ඇඟිල්ල අදින්න' : 'සංඛ්‍යාව කළු කොටුවක ඉඳන් ඊළඟ කළු කොටුව දක්වා ම තෝරන්න')
    if (cells.length > 1 && grid.cells[cells[0]] === 0) setMessage('0න් පටන් ගන්න කොටස් සංඛ්‍යා විදියට ගන්නේ නැහැ')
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
          title={late ? 'තරඟය ඉවර කළා!' : 'ඉබ්බාට කලින් දිනුවා!'} practical={PLACE_VALUE_GRID} part={race.id} stars={stars}
          nextLabel="ඊළඟ තරඟයට" onNext={onNext} onExit={onExit}
        />
      ) : phase === 'ready' ? (
        <div className="quiz">
          <h2>ඉබ්බාට කලින් ඉවර කරන්න!</h2>
          <ul className="rules">
            <li>සංඛ්‍යා කියවන්නේ වමේ ඉඳන් දකුණට, නැත්නම් උඩ ඉඳන් පහළට.</li>
            <li>සංඛ්‍යාවක් කළු කොටුවක ඉඳන් ඊළඟ කළු කොටුව දක්වා යනවා.</li>
            <li>මුල් ඉලක්කමේ ඉඳන් අන්තිම ඉලක්කමට ඇඟිල්ල අදින්න.</li>
          </ul>
          <p className="message">ප්‍රශ්න {grid.tasks.length}යි, විනාඩි {limit / 60}යි</p>
          <button className="main" onClick={() => { play('horn'); setPhase('look') }}>තරඟය පටන් ගමු</button>
        </div>
      ) : (
        <div className="quiz race" key={at}>
          <p className="step">
            ප්‍රශ්න {at + 1}/{grid.tasks.length} · {late ? 'ඉබ්බා ගියා, ඒත් දිගට ම කරන්න' : `ඉතිරි කාලය ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
          </p>
          <h2>{task.ask}</h2>
          <p className={digits.length > 7 ? 'bignumber long' : 'bignumber'}>
            {found
              ? groups.map((group, i) => <b key={i} style={{ background: ZONES[groups.length - 1 - i].colour }}>{group}</b>)
              : digits || '…'}
          </p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {phase === 'found' && <button className="main" onClick={next}>{answered === grid.tasks.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button>}
          {phase === 'look' && (
            <div className="keys">
              {grid.runs.map((run) => (
                <button key={`${run.down}${run.cells[0]}`} onClick={() => answer(run)}>{run.down ? 'පහළට' : 'දකුණට'} {run.number}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
