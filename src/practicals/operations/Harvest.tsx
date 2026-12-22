import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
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
    few: `මෙතන තියෙන්නේ ${count}යි. 10ක් නැති නිසා ඊළඟ තැටියට යවන්න ඕන නැහැ`,
    pack: `${count}ක් තියෙනවා. මුලින් තැටිය ඔබලා, 10ක් ඊළඟ තැටියට යවන්න`,
    open: `${count}න් ${toTake(farm)}ක් අයින් කරන්න බැහැ. වම් පැත්තේ තැටියෙන් එකක් ${farm.job.money ? 'මාරු කරගන්න' : 'කඩන්න'}`,
    nearer: 'ඊට වඩා ළඟ තැටියකින් එකක් ගන්න පුළුවන්',
    enough: 'මෙතන ඇති තරම් තියෙනවා. වම් පැත්තෙන් ගන්න ඕන නැහැ',
    take: `මුලින් දිලිසෙන තැටිය ඔබලා, ${toTake(farm)}ක් අයින් කරන්න`,
    count: 'ආයේ ගණන් කරන්න. දිලිසෙන තැටියේ දැන් කීයක් තියෙනවද?',
    other: 'දැන් වැඩ කරන්නේ දිලිසෙන තැටියේ',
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
    if (job.sign === '+') setMessage(`10ක් එකතු වෙලා ${AT_PLACES[farm.column + 1]} 1ක් වුණා! දැන් ඉතිරි ගණන ලියන්න`)
    else if (place === farm.column) setMessage('දැන් ඉතිරි ගණන ලියන්න')
    else setMessage(`එකක් ${job.money ? 'මාරු කළාම' : 'කැඩුවාම'} ${AT_PLACES[place - 1]} 10ක් වුණා! ${countIn(next, farm.column) < toTake(next) ? 'තව එක පාරක් කරන්න' : `දැන් ${toTake(next)}ක් අයින් කරන්න`}`)
  }
  const put = (digit: number) => {
    const move = writeDigit(farm, digit)
    if ('no' in move) return refuse(move.no)
    setFarm(move.farm)
    if (move.farm.column < farm.columns) {
      play('place')
      setMessage(`හරි! ${sumOf(move.farm)}`)
      return
    }
    play('right')
    cheer(2)
    setMessage(`හරි! ${spaced(resultOf(job))}`)
  }
  const finish = () => {
    play('tap')
    setDone(true)
    void record({ practical, part: job.id, stars, feeling: 0 })
  }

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
      label={job.sign === '+' ? 'එකතු කිරීම' : 'අඩු කිරීම'} page={job.page} onExit={onExit}
      scene={<HarvestScene key={job.id} farm={farm} onTouch={press} />}
    >
      {done ? (
        <Result
          title={`${spaced(job.a)} ${job.sign} ${spaced(job.b)} = ${spaced(resultOf(job))}`} practical={practical} part={job.id} stars={stars}
          nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit}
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
          {solved ? <button className="main" onClick={finish}>ප්‍රතිඵලය බලමු</button> : (
            <div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => put(n)}>{n}</button>)}</div>
          )}
          {!solved && (
            <div className="keys">{columns.map((place) => <button key={place} onClick={() => press(place)}>{placeName(place)} තැටිය</button>)}</div>
          )}
        </div>
      )}
    </Practical>
  )
}
