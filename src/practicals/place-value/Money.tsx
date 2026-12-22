import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_MONEY } from '../catalog'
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
  const [message, setMessage] = useState('සල්ලි හරි තැටියට දාන්න')
  const [asking, setAsking] = useState(false)
  const left = trays.filter((t) => t === null).length

  const put = (index: number, place: MoneyPlace | null) => {
    if (trays[index] || !place) return
    const value = money[index]
    const right = placeOf(value)
    if (place !== right) {
      play('wrong')
      oops()
      setMessage(`රු. ${value} කියන්නේ ${PARTS_OF[right]} කොටස් ${value / MONEY_VALUE[right]}යි`)
      return
    }
    setTrays(trays.map((t, i) => (i === index ? place : t)))
    setSelected(null)
    play(left === 1 ? 'right' : 'place')
    if (left === 1) cheer(2)
    setMessage(left === 1 ? 'හරි! දැන් එකතුව හොයමු' : `තව ${left - 1}ක් තියෙනවා`)
  }
  const nextItem = selected ?? trays.indexOf(null)

  return (
    <Practical
      label={`${purse.owner}ගේ සල්ලි`} page={purse.page} onExit={onExit}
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
            <h2>{purse.owner}ගේ සල්ලි කීයද?</h2>
            <p className="note">නෝට්ටුව හෝ කාසිය තැටියට අදින්න. නැත්නම් ඒක ඔබලා, ඊට පස්සේ තැටිය ඔබන්න.</p>
            <p className="message" role="status"><span key={message}>{message}</span></p>
            {left === 0 && <button className="main" onClick={() => setAsking(true)}>එකතුව හොයමු</button>}
            {nextItem >= 0 && (
              <div className="keys">
                {MONEY_PLACES.map((p) => (
                  <button key={p} onClick={() => put(nextItem, p)}>රු. {money[nextItem]}: {MONEY_NAME[p]}</button>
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
        title={`${purse.owner} ළඟ රු. ${total}යි!`} practical={PLACE_VALUE_MONEY} part={purse.id}
        stars={starsFor(firstTry, STEPS.length)} nextLabel="ඊළඟ පසුම්බියට" onNext={onNext} onExit={onExit}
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
    ? { number: `හරි! එකතුව රු. ${total}`, place: `හරි! ${purse.digit} තියෙන්නේ ${MONEY_AT[place]}`, value: `හරි! ${purse.digit} × ${MONEY_VALUE[place]} = ${value}` }[step]
    : !wrong.length ? ' '
      : { number: 'හැම තැටියක ම වටිනාකම බලන්න. හිස් තැටියට 0', place: 'දකුණු පැත්තේ එකස්ථානයෙන් පටන් ගෙන බලන්න', value: `${purse.digit} තියෙන්නේ ${MONEY_AT[place]}` }[step]

  return (
    <div className="quiz" key={at}>
      <p className="step">ප්‍රශ්න {at + 1}/{STEPS.length}</p>
      {step === 'number' ? (
        <>
          <h2>තැටි බලලා සම්පූර්ණ මුදල හදන්න</h2>
          <div className="dials">
            {MONEY_PLACES.map((p) => (
              <div key={p}>
                <button disabled={right} aria-label={`${MONEY_NAME[p]} වැඩි කරන්න`} onClick={() => change(p, 1)}>+</button>
                <b style={{ background: MONEY_COLOUR[p] }}><span key={digits[p]}>{digits[p]}</span></b>
                <button disabled={right} aria-label={`${MONEY_NAME[p]} අඩු කරන්න`} onClick={() => change(p, -1)}>−</button>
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
          <h2>{step === 'place' ? `${total} සංඛ්‍යාවේ ${purse.digit} තියෙන්නේ කොයි ස්ථානයේද?` : `ඒ ${purse.digit} ඉලක්කමෙන් දැක්වෙන අගය කීයද?`}</h2>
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
        ? <button className="main" onClick={next}>{at + 1 === STEPS.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button>
        : step === 'number' && <button className="main" onClick={() => answer(String(typed), String(total))}>හරිද බලමු</button>}
    </div>
  )
}
