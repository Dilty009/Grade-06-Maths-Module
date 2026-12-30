import { L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_MONEY } from '../catalog'
import { learnt, Todo } from '../guide'
import Practical from '../Practical'
import { shuffle, starsFor } from './logic'
import {
  askedPlace, MONEY_PLACES, MONEY_VALUE, moneyDigits, placeOf, totalOf, type MoneyPlace, type Purse,
} from './money'
import { MONEY_AT, MONEY_COLOUR, MONEY_NAME, PARTS_OF } from './text'

const MoneyScene = lazy(() => import('./MoneyScene'))
const STEPS = ['number', 'place', 'value'] as const
const NO_DIGITS: Record<MoneyPlace, number> = { thousands: 0, hundreds: 0, tens: 0, ones: 0 }

export default function Money({ purse, onExit, onNext }: { purse: Purse; onExit(): void; onNext?: () => void }) {
  const money = useMemo(() => shuffle(purse.money), [purse])
  const [trays, setTrays] = useState<(MoneyPlace | null)[]>(() => money.map(() => null))
  const [selected, setSelected] = useState<number | null>(null)
  const [message, setMessage] = useState(' ')
  const [asking, setAsking] = useState(false)
  const left = trays.filter((t) => t === null).length

  const put = (index: number, place: MoneyPlace | null) => {
    if (trays[index] || !place) return
    const value = money[index]
    const right = placeOf(value)
    if (place !== right) {
      play('wrong')
      oops()
      setMessage(L(`රු. ${value} යනු ${PARTS_OF[right]} කොටස් ${value / MONEY_VALUE[right]}කි`, `Rs. ${value} is ${value / MONEY_VALUE[right]} ${PARTS_OF[right]}`))
      return
    }
    setTrays(trays.map((t, i) => (i === index ? place : t)))
    setSelected(null)
    learnt('money')
    play(left === 1 ? 'right' : 'place')
    if (left === 1) cheer(2)
    setMessage(left === 1 ? L('නිවැරදියි! දැන් එකතුව සොයමු', 'Correct! Now let us find the total') : L(`තවත් ${left - 1}ක් ඇත`, `${left - 1} more to go`))
  }
  const nextItem = selected ?? trays.indexOf(null)

  return (
    <Practical
      label={L(`${purse.owner}ගේ මුදල්`, `${purse.owner}'s money`)} page={purse.page} onExit={onExit} guide={left && selected === null ? { id: left, kind: 'money', once: true } : null}
      scene={(
        <MoneyScene
          key={purse.id} money={money} trays={trays} selected={selected} onPut={put}
          onSelect={(i) => { if (!trays[i]) setSelected(selected === i ? null : i) }}
          onTray={(place) => { if (selected !== null) put(selected, place) }}
        />
      )}
    >
        {asking ? <Questions purse={purse} onExit={onExit} onNext={onNext} /> : (
          <>
            <h2>{L(<>{purse.owner}සතු මුළු මුදල කීය ද?</>, <>How much money does {purse.owner} have?</>)}</h2>
            {left === 0 ? <p className="message" role="status"><span key={message}>{message}</span></p> : (
              <Todo said={message}>{selected === null ? L('නෝට්ටුවක් හෝ කාසියක් ඇද, එයට ගැළපෙන තැටියට දමන්න', 'Drag a note or a coin to the tray where it belongs') : L('දැන් එය දැමිය යුතු තැටිය ඔබන්න', 'Now tap the tray where it belongs')}</Todo>
            )}
            {left === 0 && <button className="main" onClick={() => setAsking(true)}>{L('එකතුව සොයමු', 'Find the total')}</button>}
            {nextItem >= 0 && (
              <div className="keys">
                {MONEY_PLACES.map((p) => (
                  <button key={p} onClick={() => put(nextItem, p)}>{L(<>රු. {money[nextItem]}: {MONEY_NAME[p]}</>, <>Rs. {money[nextItem]}: {MONEY_NAME[p]}</>)}</button>
                ))}
              </div>
            )}
          </>
        )}
    </Practical>
  )
}

function Questions({ purse, onExit, onNext }: { purse: Purse; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [digits, setDigits] = useState(NO_DIGITS)
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const [firstTry, setFirstTry] = useState(0)

  const total = totalOf(purse)
  const place = askedPlace(purse)
  const value = purse.digit * MONEY_VALUE[place]
  const step = STEPS[at]
  const typed = MONEY_PLACES.reduce((sum, p) => sum + digits[p] * MONEY_VALUE[p], 0)

  if (!step) {
    return (
      <Result
        title={L(`${purse.owner} සතු මුළු මුදල රු. ${total}කි!`, `${purse.owner} has Rs. ${total}!`)} practical={PLACE_VALUE_MONEY} part={purse.id}
        stars={starsFor(firstTry, STEPS.length)} nextLabel={L("මීළඟ පසුම්බියට", 'To the next purse')} onNext={onNext} onExit={onExit}
      />
    )
  }

  const answer = (given: string, correct: string) => {
    if (right) return
    if (given !== correct) {
      play('wrong')
      oops()
      setWrong([...wrong, given])
      return
    }
    play('right')
    cheer(2)
    if (!wrong.length) setFirstTry(firstTry + 1)
    setRight(true)
  }
  const next = () => {
    play('tap')
    if (at + 1 === STEPS.length) {
      void record({ practical: PLACE_VALUE_MONEY, part: purse.id, stars: starsFor(firstTry, STEPS.length), feeling: 0 })
    }
    setAt(at + 1)
    setWrong([])
    setRight(false)
  }
  const change = (p: MoneyPlace, by: number) => {
    play('tap')
    setDigits({ ...digits, [p]: (digits[p] + by + 10) % 10 })
  }

  const shown = moneyDigits(total)
  const visible = MONEY_PLACES.filter((p) => total >= MONEY_VALUE[p])
  const options = step === 'place' ? visible.map((p) => ({ id: p as string, label: MONEY_NAME[p] }))
    : visible.map((p) => ({ id: String(purse.digit * MONEY_VALUE[p]), label: String(purse.digit * MONEY_VALUE[p]) }))
  const correct = step === 'place' ? place : String(value)
  const feedback = right
    ? { number: L(`නිවැරදියි! එකතුව රු. ${total}කි`, `Correct! The total is Rs. ${total}`), place: L(`නිවැරදියි! ${purse.digit} ඇත්තේ ${MONEY_AT[place]} ය`, `Correct! ${purse.digit} is in the ${MONEY_AT[place]}`), value: L(`නිවැරදියි! ${purse.digit} × ${MONEY_VALUE[place]} = ${value}`, `Correct! ${purse.digit} × ${MONEY_VALUE[place]} = ${value}`) }[step]
    : !wrong.length ? ' '
      : { number: L('සෑම තැටියක ම ඇති මුදල බලන්න. හිස් තැටියට 0 යොදන්න', 'Look at the value on each tray. An empty tray is 0'), place: L('දකුණු පස එකස්ථානයෙන් ආරම්භ කර බලන්න', 'Start from the ones place on the right'), value: L(`${purse.digit} ඇත්තේ ${MONEY_AT[place]} ය`, `${purse.digit} is in the ${MONEY_AT[place]}`) }[step]

  return (
    <div className="quiz" key={at}>
      <p className="step">{L(<>ප්‍රශ්න {at + 1}/{STEPS.length}</>, <>Question {at + 1}/{STEPS.length}</>)}</p>
      {step === 'number' ? (
        <>
          <h2>{L('තැටිවල ඇති මුදල් ගණන් කර, මුළු මුදල සාදන්න', 'Look at the trays and make the total amount')}</h2>
          <div className="dials">
            {MONEY_PLACES.map((p) => (
              <div key={p}>
                <button disabled={right} aria-label={L(`${MONEY_NAME[p]} වැඩි කරන්න`, `Increase the ${MONEY_NAME[p]}`)} onClick={() => change(p, 1)}>+</button>
                <b style={{ background: MONEY_COLOUR[p] }}><span key={digits[p]}>{digits[p]}</span></b>
                <button disabled={right} aria-label={L(`${MONEY_NAME[p]} අඩු කරන්න`, `Decrease the ${MONEY_NAME[p]}`)} onClick={() => change(p, -1)}>−</button>
                <span>{MONEY_NAME[p]}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="bignumber" aria-label={String(total)}>
            {visible.map((p) => (
              <span key={p} style={p === place ? { color: '#fff', background: '#0d5c63' } : undefined}>{shown[p]}</span>
            ))}
          </p>
          <h2>{step === 'place' ? L(`${total} සංඛ්‍යාවේ ${purse.digit} ඉලක්කම ඇත්තේ කුමන ස්ථානයේ ද?`, `In which place is the digit ${purse.digit} in ${total}?`) : L(`${purse.digit} ඉලක්කමෙන් දැක්වෙන අගය කීය ද?`, `What is the value represented by that digit ${purse.digit}?`)}</h2>
          <div className={step === 'place' ? 'options words' : 'options'}>
            {options.map((o) => (
              <button
                key={o.id} disabled={wrong.includes(o.id)} onClick={() => answer(o.id, correct)}
                className={right && o.id === correct ? 'right' : wrong.includes(o.id) ? 'wrong' : ''}
              >{o.label}</button>
            ))}
          </div>
        </>
      )}
      <p className="message" role="status"><span key={feedback}>{feedback}</span></p>
      {right
        ? <button className="main" onClick={next}>{at + 1 === STEPS.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button>
        : step === 'number' && <button className="main" onClick={() => answer(String(typed), String(total))}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>}
    </div>
  )
}
