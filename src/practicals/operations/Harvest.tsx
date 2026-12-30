import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { useNumberKeys } from '../../lib/numberKeys'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { AT_PLACES, spaced } from '../place-value/zones'
import Practical from '../Practical'
import {
  countIn, farmStars, fromRight, resultOf, startFarm, touch, toTake, writeDigit, type Farm, type Job, type Move, type Reason,
} from './harvest'
import { COLUMN_COLOUR, placeName } from './text'

const HarvestScene = lazy(() => import('./HarvestScene'))

/** What to work out in the current column. */
function sumOf(farm: Farm) {
  const { job, column, columns, notes } = farm
  const [a, b] = [fromRight(job.a, columns)[column], fromRight(job.b, columns)[column]]
  return job.sign === '+'
    ? `${placeName(column)}: ${notes[column] ? '1 + ' : ''}${a} + ${b}`
    : `${placeName(column)}: ${notes[column] ?? a} - ${b}`
}

function why(farm: Farm, reason: Reason) {
  const count = countIn(farm, farm.column)
  const texts: Record<Reason, string> = {
    few: L(`මෙහි ඇත්තේ ${count}ක් පමණි. 10කට අඩු බැවින් මීළඟ තැටියට යැවීම අවශ්‍ය නැත`, `There are only ${count} here. That is less than 10, so nothing has to go to the next tray`),
    pack: L(`මෙහි ${count}ක් ඇත. පළමුව තැටිය ඔබා, 10ක් මීළඟ තැටියට යවන්න`, `There are ${count}. First tap the tray to send 10 to the next tray`),
    open: L(`${count}න් ${toTake(farm)}ක් අඩු කළ නොහැකි ය. වම් පස තැටියෙන් එකක් ${farm.job.money ? 'මාරු කරන්න' : 'කඩන්න'}`, `You cannot take ${toTake(farm)} from ${count}. ${farm.job.money ? 'Change' : 'Open'} one from the tray on the left`),
    nearer: L('ඊට වඩා ළඟ ඇති තැටියකින් එකක් ගත හැකි ය', 'You can take one from a tray that is closer'),
    enough: L('මෙහි ප්‍රමාණවත් තරම් ඇත. වම් පසින් ගැනීම අවශ්‍ය නැත', 'There are enough here. You do not need to take from the left'),
    take: L(`පළමුව දිලිසෙන තැටිය ඔබා, ${toTake(farm)}ක් ඉවත් කරන්න`, `First tap the shining tray to take away ${toTake(farm)}`),
    count: L('නැවත ගණන් කරන්න. දිලිසෙන තැටියේ දැන් කීයක් තිබේ ද?', 'Count again. How many are on the shining tray now?'),
    other: L('දැන් ගණනය කළ යුත්තේ දිලිසෙන තැටියේ ය', 'Now we are working on the shining tray'),
  }
  return texts[reason]
}
/** Reminders about the order of the steps are not counted as mistakes. */
const SLIPS: Reason[] = ['count', 'few', 'enough']

/** Column addition and subtraction with real goods: ten make a crate for the next column, and a crate opens into ten. */
export default function Harvest({ job, practical, onExit, onNext }: { job: Job; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [farm, setFarm] = useState(() => startFarm(job))
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(() => sumOf(startFarm(job)))
  const [done, setDone] = useState(false)
  const solved = farm.column === farm.columns
  const stars = farmStars(mistakes)

  const refuse = (reason: Reason) => {
    if (SLIPS.includes(reason)) setMistakes(mistakes + 1)
    play('wrong')
    oops()
    setMessage(why(farm, reason))
  }
  const press = (place: number) => {
    if (solved) return
    const move: Move = touch(farm, place)
    if ('no' in move) return refuse(move.no)
    const next = move.farm
    play(job.sign === '+' || place !== farm.column ? 'found' : 'whoosh')
    cheer(1)
    setFarm(next)
    if (job.sign === '+') setMessage(L(`10ක් එකතු වී ${AT_PLACES[farm.column + 1]} 1ක් විය! දැන් මෙහි ඉතිරි ගණන ලියන්න`, `10 came together and became 1 in the ${AT_PLACES[farm.column + 1]}! Now write how many are left here`))
    else if (place === farm.column) setMessage(L('දැන් ඉතිරි ගණන ලියන්න', 'Now write how many are left'))
    else setMessage(L(`එකක් ${job.money ? 'මාරු කළ විට' : 'කැඩූ විට'} ${AT_PLACES[place - 1]} 10ක් ලැබිණි! ${countIn(next, farm.column) < toTake(next) ? 'තවත් වරක් කරන්න' : `දැන් ${toTake(next)}ක් ඉවත් කරන්න`}`, `One became 10 in the ${AT_PLACES[place - 1]}! ${countIn(next, farm.column) < toTake(next) ? 'Do it once more' : `Now take away ${toTake(next)}`}`))
  }
  const put = (digit: number) => {
    const move = writeDigit(farm, digit)
    if ('no' in move) return refuse(move.no)
    setFarm(move.farm)
    if (move.farm.column < farm.columns) {
      play('place')
      setMessage(L(`නිවැරදියි! ${sumOf(move.farm)}`, `Correct! ${sumOf(move.farm)}`))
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

  useNumberKeys({ onDigit: solved ? undefined : put })

  const columns = Array.from({ length: farm.columns }, (_, i) => farm.columns - 1 - i)
  const row = (n: number) => {
    const digits = fromRight(n, farm.columns)
    return columns.map((place) => (n >= 10 ** place ? digits[place] : ''))
  }
  const cells = (kind: string, content: (string | number)[]) => content.map((text, i) => {
    const place = columns[i]
    return (
      <span
        key={`${kind}${place}`} className={`${kind} ${place === farm.column ? 'now' : ''} ${place % 3 === 0 && place ? 'gap' : ''}`}
        style={kind === 'answer' && text !== '' ? { color: COLUMN_COLOUR[place] } : undefined}
      >{text !== '' && (kind === 'answer' || kind === 'small') ? <i key={text}>{text}</i> : text}</span>
    )
  })
  return (
    <Practical
      label={job.sign === '+' ? L('එකතු කිරීම', 'Addition') : L('අඩු කිරීම', 'Subtraction')} page={job.page} onExit={onExit}
      scene={<HarvestScene key={job.id} farm={farm} onTouch={press} />}
    >
      {done ? (
        <Result
          title={`${spaced(job.a)} ${job.sign} ${spaced(job.b)} = ${spaced(resultOf(job))}`} practical={practical} part={job.id} stars={stars}
          nextLabel="Next" onNext={onNext} onExit={onExit}
        />
      ) : (
        <div className="quiz farm">
          {/* A number is never broken over two lines. */}
          <h2>{job.story.replace(/(\d|රු\.) (?=\d)/g, '$1\u00a0')}</h2>
          <div className="working" style={{ gridTemplateColumns: `auto repeat(${farm.columns}, auto)` }}>
            <span />{cells('small', columns.map((place) => farm.notes[place] ?? ''))}
            <span />{cells(job.sign === '-' ? 'first' : '', row(job.a)).map((cell, i) => (job.sign === '-' && farm.notes[columns[i]] !== null ? <s key={cell.key}>{cell}</s> : cell))}
            <span>{job.sign}</span>{cells('second', row(job.b))}
            <span className="answer" />{cells('answer', columns.map((place) => farm.digits[place] ?? ''))}
          </div>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {solved ? <button className="main" onClick={finish}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button> : (
            <div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => put(n)}>{n}</button>)}</div>
          )}
          {!solved && (
            <div className="keys">{columns.map((place) => <button key={place} onClick={() => press(place)}>{L(<>{placeName(place)} තැටිය</>, <>{placeName(place)} tray</>)}</button>)}</div>
          )}
        </div>
      )}
    </Practical>
  )
}
