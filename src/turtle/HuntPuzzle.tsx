import { useState } from 'react'
import { L } from '../lang'
import { play } from '../lib/sound'
import Pad from '../practicals/operations/Pad'
import { spaced } from '../practicals/place-value/zones'
import Practical from '../practicals/Practical'
import { Asking, Message } from '../practicals/round'
import { divided, HUNTS, isFinished, RULE, stepsOf } from './divide'
import HuntScene from './HuntScene'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const PICK = L('මේසය මත ඇති සංඛ්‍යාවක් ඔබන්න', 'Tap a number on the table')

/** Testing numbers for 7, 8, 11 or 13 without dividing them. */
export default function HuntPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const hunt = HUNTS.find((h) => h.id === part)!
  const { divisor, numbers, tests, page } = hunt
  const [tested, setTested] = useKept<number[]>(`turtle-9.${part}`, [])
  // A secret starts with the number that the book works out.
  const [work, setWork] = useState<{ n: number; at: number; told: boolean } | null>(tests && !tested.length ? { n: numbers[0], at: 0, told: false } : null)
  const [glow, setGlow] = useState<number | null>(null)
  const round = usePuzzle('turtle-9', part, work ? L('නොබෙදා සොයමු!', 'Let us find out without dividing!') : PICK)
  const finished = isFinished(hunt, tested)
  const found = tested.filter((n) => n % divisor === 0), wanted = numbers.filter((n) => n % divisor === 0).length
  const steps = work ? stepsOf(divisor, work.n) : []
  const step = work && steps[work.at]

  const pick = (n: number) => {
    if (n === work?.n && !work.told) return
    play('whoosh')
    setGlow(null)
    setWork({ n, at: 0, told: false })
    round.say(L(`${spaced(n)}, ${divisor}න් බෙදෙන සංඛ්‍යාවක් ද?`, `Is ${spaced(n)} divisible by ${divisor}?`))
  }
  const enter = (n: number, button: Element) => {
    if (n !== step!.answer) return round.slip(step!.hint)
    setWork({ ...work!, at: work!.at + 1 })
    round.hit(L(`නිවැරදියි! ${n}`, `Right! ${n}`), 1, button)
  }
  const tell = (yes: boolean, button: Element) => {
    const { n } = work!
    if (yes !== (n % divisor === 0)) return round.slip(RULE[divisor])
    setWork({ ...work!, told: true })
    const next = tested.includes(n) ? tested : [...tested, n]
    setTested(next)
    round.hit(divided(n, divisor), isFinished(hunt, next) && !finished ? 2 : 1, button)
  }
  const ask = () => {
    const n = numbers.find((m) => !tested.includes(m) && (tests || m % divisor === 0))
    if (!n) return
    play('found')
    setGlow(n)
    round.say(L(`${spaced(n)} ගැන මට සැකයක් ඇත. එය පරීක්ෂා කරමු ද?`, `I wonder about ${spaced(n)}. Shall we look at it?`))
  }
  const count = tests ? L(`සංඛ්‍යා ${Math.min(tested.length, tests)}/${tests}`, `Numbers ${Math.min(tested.length, tests)} of ${tests}`) : L(`${divisor}න් බෙදෙන සංඛ්‍යා ${found.length}/${wanted}`, `Divisible by ${divisor}: ${found.length} of ${wanted}`)
  return (
    <Practical label={hunt.label} page={page} onExit={onExit} scene={<HuntScene key={part} hunt={hunt} tested={tested} work={work} glow={glow} onNumber={pick} />}>
      {round.done ? (
        <Won puzzle="turtle-9" title={tests ? L(`දැන් ඔබ ${divisor}හි රහස දනී!`, `Now you know the secret of ${divisor}!`) : L(`${divisor}න් බෙදෙන සංඛ්‍යා සියල්ල සොයා ගෙන ඇත!`, `You found all the numbers divisible by ${divisor}!`)} onExit={onExit} onNext={onNext}>
          <p>{RULE[divisor]}</p>
          {found.length > 0 && <p className="chain"><b>{L(`${divisor}න් බෙදෙන සංඛ්‍යා: `, `Divisible by ${divisor}: `)}{found.map(spaced).join(', ')}</b></p>}
        </Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={work ? `${work.n}/${work.at}` : 'pick'} round={round}>
          <h2>{!work || work.told ? count : step ? step.title : L(`ඒ අනුව, ${spaced(work.n)}, ${divisor}න් බෙදෙන සංඛ්‍යාවක් ද?`, `So, is ${spaced(work.n)} divisible by ${divisor}?`)}</h2>
          <Message round={round} />
          {!work || work.told ? (
            <>
              {finished && tested.length < numbers.length && <p className="note">{L('තවත් සංඛ්‍යා පරීක්ෂා කළ හැකි ය', 'You can test more numbers too')}</p>}
              {finished && <button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')}</button>}
              {work?.told && !finished && <p className="note">{L('මීළඟට තවත් සංඛ්‍යාවක් ඔබන්න', 'Now tap another one')}</p>}
              {!finished && <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button></div>}
            </>
          ) : step ? <Pad key={`${work.n}/${work.at}`} before={step.before} onEnter={enter} /> : (
            <div className="options words">
              <button onClick={(e) => tell(true, e.currentTarget)}>{L('බෙදේ', 'Yes, it is')}</button>
              <button onClick={(e) => tell(false, e.currentTarget)}>{L('නොබෙදේ', 'No, it is not')}</button>
            </div>
          )}
          <div className="keys">{numbers.map((n) => <button key={n} onClick={() => pick(n)}>{spaced(n)}{tested.includes(n) && ' ✓'}</button>)}</div>
          </Asking>
        </div>
      )}
    </Practical>
  )
}
