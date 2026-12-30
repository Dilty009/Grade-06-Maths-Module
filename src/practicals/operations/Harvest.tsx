import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { useNumberKeys } from '../../lib/numberKeys'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { AT_PLACES, spaced } from '../place-value/zones'
import { KeysOr, Todo, useHand } from '../guide'
import Practical from '../Practical'
import {
  countIn, farmStars, fromRight, resultOf, startFarm, stepOf, touch, writeDigit, type Farm, type Job, type Move, type Reason, type Step,
} from './harvest'
import { COLUMN_COLOUR, placeName } from './text'

const HarvestScene = lazy(() => import('./HarvestScene'))

/** "from the tens place" and "to the tens place". */
const from = (place: number) => L(`${AT_PLACES[place].slice(0, -1)}\u0DD9න්`, `the ${AT_PLACES[place]}`)
const to = (place: number) => L(`${placeName(place)}ට`, `the ${AT_PLACES[place]}`)

/** The one thing to do now, in words, and what the big button says when it is not a number. */
function todoOf(farm: Farm, { act, place }: Step): { text: string; button: string | null } {
  const { job, column, columns, notes } = farm
  const [a, b] = [fromRight(job.a, columns)[column], fromRight(job.b, columns)[column]]
  const count = countIn(farm, column)
  const here = AT_PLACES[column]
  if (act === 'pack') return {
    text: L(`${here} 10ක් සම්පූර්ණ වී ඇත. එම 10, ${to(column + 1)} යවන්න`, `There is a full 10 in the ${here}. Send that 10 to ${to(column + 1)}`),
    button: L('10ක් යවන්න', 'Send 10'),
  }
  if (act === 'open') return {
    text: L(`${count}න් ${b}ක් අඩු කළ නොහැකි ය. ${from(place)} එකක් ගෙන ${job.money ? 'මාරු කරන්න' : 'කඩන්න'}`, `You cannot take ${b} from ${count}. ${job.money ? 'Change' : 'Open'} one from ${from(place)}`),
    button: job.money ? L('එකක් මාරු කරන්න', 'Change one') : L('එකක් කඩන්න', 'Open one'),
  }
  if (act === 'take') return { text: L(`${from(column)} ${b}ක් ඉවත් කරන්න`, `Take away ${b} from ${from(column)}`), button: L(`${b}ක් ඉවත් කරන්න`, `Take away ${b}`) }
  // After a 10 has gone, or some were taken away, what is left is counted. Otherwise the digits are worked out.
  const packed = job.sign === '+' && a + b + (notes[column] ?? 0) > 9
  if (packed || farm.taken) return { text: L(`දැන් ${here} ඉතිරි ගණන කීය ද? එම ඉලක්කම ඔබන්න`, `How many are left in the ${here}? Tap that number`), button: null }
  const sum = job.sign === '+' ? `${notes[column] ? '1 + ' : ''}${a} + ${b}` : `${notes[column] ?? a} - ${b}`
  return { text: L(`${placeName(column)}: ${sum} කීය ද? පිළිතුර ඔබන්න`, `${here}: what is ${sum}? Tap the answer`).replace(/^o/, 'O').replace(/^t/, 'T').replace(/^h/, 'H'), button: null }
}

function why(farm: Farm, reason: Reason) {
  const count = countIn(farm, farm.column)
  const texts: Partial<Record<Reason, string>> = {
    few: L(`මෙහි ඇත්තේ ${count}ක් පමණි. 10කට අඩු බැවින් මීළඟ තැටියට යැවීම අවශ්‍ය නැත`, `There are only ${count} here. That is less than 10, so nothing has to go to the next tray`),
    nearer: L('ඊට වඩා ළඟ ඇති තැටියකින් එකක් ගත හැකි ය', 'You can take one from a tray that is closer'),
    enough: L('මෙහි ප්‍රමාණවත් තරම් ඇත. වම් පසින් ගැනීම අවශ්‍ය නැත', 'There are enough here. You do not need to take from the left'),
    count: L('නැවත ගණන් කරන්න. දිලිසෙන තැටියේ දැන් කීයක් තිබේ ද?', 'Count again. How many are on the shining tray now?'),
  }
  return texts[reason] ?? ''
}
/** Reminders about the order of the steps are not counted as mistakes. */
const SLIPS: Reason[] = ['count', 'few', 'enough']
const ORDER: Reason[] = ['pack', 'open', 'take', 'other']

/** Column addition and subtraction with real goods: ten make a crate for the next column, and a crate opens into ten. */
export default function Harvest({ job, practical, onExit, onNext }: { job: Job; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [farm, setFarm] = useState(() => startFarm(job))
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const solved = farm.column === farm.columns
  const stars = farmStars(mistakes)
  const step = stepOf(farm)
  const begun = message !== ''
  const todo = step && todoOf(farm, step)
  const guide = useHand(`${job.id} ${farm.column} ${farm.pieces.length} ${farm.taken}`, step && step.act)

  const refuse = (reason: Reason) => {
    if (SLIPS.includes(reason)) setMistakes(mistakes + 1)
    play('wrong')
    oops()
    guide.help()
    // Where only the order was wrong, the line about the step says it all.
    setMessage(ORDER.includes(reason) ? ' ' : why(farm, reason))
  }
  const press = (place: number) => {
    if (solved) return
    const move: Move = touch(farm, place)
    if ('no' in move) return refuse(move.no)
    const next = move.farm
    guide.learnt(step!.act)
    play(job.sign === '+' || place !== farm.column ? 'found' : 'whoosh')
    cheer(1)
    setFarm(next)
    if (job.sign === '+') setMessage(L(`10ක් එකතු වී ${AT_PLACES[farm.column + 1]} 1ක් විය!`, `10 came together and became 1 in the ${AT_PLACES[farm.column + 1]}!`))
    else if (place === farm.column) setMessage(L('ඉතා හොඳයි!', 'Very good!'))
    else setMessage(L(`එකක් ${job.money ? 'මාරු කළ විට' : 'කැඩූ විට'} ${AT_PLACES[place - 1]} 10ක් ලැබිණි!`, `One became 10 in the ${AT_PLACES[place - 1]}!`))
  }
  const put = (digit: number) => {
    const move = writeDigit(farm, digit)
    if ('no' in move) return refuse(move.no)
    guide.learnt('write')
    setFarm(move.farm)
    if (move.farm.column < farm.columns) {
      play('place')
      setMessage(L('නිවැරදියි!', 'Correct!'))
      return
    }
    play('right')
    cheer(2)
    setMessage(L(`නිවැරදියි! ${spaced(resultOf(job))}`, `Correct! ${spaced(resultOf(job))}`))
  }
  const finish = () => {
    play('tap')
    setDone(true)
    void record({ practical, part: job.id, stars, feeling: 0 })
  }

  const act = () => { if (step && step.act !== 'write') press(step.place) }
  useNumberKeys({ onDigit: solved ? undefined : put, onEnter: todo?.button ? act : undefined })

  const columns = Array.from({ length: farm.columns }, (_, i) => farm.columns - 1 - i)
  const row = (n: number) => {
    const digits = fromRight(n, farm.columns)
    return columns.map((place) => (n >= 10 ** place ? digits[place] : ''))
  }
  const cells = (kind: string, content: (string | number)[]) => content.map((text, i) => {
    const place = columns[i]
    return (
      <span
        key={`${kind}${place}`} className={`${kind} ${place === farm.column ? 'now' : ''} ${text === '?' ? 'asked' : ''} ${place % 3 === 0 && place ? 'gap' : ''}`}
        style={kind === 'answer' && text !== '' ? { color: COLUMN_COLOUR[place] } : undefined}
      >{text !== '' && (kind === 'answer' || kind === 'small') ? <i key={text}>{text}</i> : text}</span>
    )
  })
  return (
    <Practical
      label={job.sign === '+' ? L('එකතු කිරීම', 'Addition') : L('අඩු කිරීම', 'Subtraction')} page={job.page} onExit={onExit}
      scene={<HarvestScene key={job.id} farm={farm} step={step} hand={guide.hand} onTouch={press} />}
    >
      {done ? (
        <Result
          title={`${spaced(job.a)} ${job.sign} ${spaced(job.b)} = ${spaced(resultOf(job))}`} practical={practical} part={job.id} stars={stars}
          nextLabel="Next" onNext={onNext} onExit={onExit}
        />
      ) : (
        <div className="quiz farm">
          <div className="given">
          {/* A number is never broken over two lines. */}
          <h2 className={`${job.story.length > 60 ? 'long' : ''} ${todo && begun ? 'begun' : ''}`}>{job.story.replace(/(\d|රු\.) (?=\d)/g, '$1\u00a0')}</h2>
          <div className="working" style={{ gridTemplateColumns: `auto repeat(${farm.columns}, auto)` }}>
            <span />{cells('small', columns.map((place) => farm.notes[place] ?? ''))}
            <span />{cells(job.sign === '-' ? 'first' : '', row(job.a)).map((cell, i) => (job.sign === '-' && farm.notes[columns[i]] !== null ? <s key={cell.key}>{cell}</s> : cell))}
            <span>{job.sign}</span>{cells('second', row(job.b))}
            <span className="answer" />{cells('answer', columns.map((place) => farm.digits[place] ?? (step?.act === 'write' && place === farm.column ? '?' : '')))}
          </div>
          </div>
          <div className="doing">
            {todo ? <Todo said={message}>{todo.text}</Todo> : <p className="message" role="status"><span key={message}>{message}</span></p>}
            {!todo ? <button className="main" onClick={finish}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button> : (
              <KeysOr action={todo.button} onAction={act}>
                <div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => put(n)}>{n}</button>)}</div>
              </KeysOr>
            )}
          </div>
          {!solved && (
            <div className="keys">{columns.map((place) => <button key={place} onClick={() => press(place)}>{L(<>{placeName(place)} තැටිය</>, <>{placeName(place)} tray</>)}</button>)}</div>
          )}
        </div>
      )}
    </Practical>
  )
}
