import { lazy, useCallback, useMemo, useRef, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { Stars } from '../../screens/ui'
import { useApp } from '../../store'
import Hole from '../../three/Hole'
import { ACTIVITIES, PLACE_VALUE_CARDS, PLACE_VALUE_DIGITS, PLACE_VALUE_GRID, PLACE_VALUE_MONEY, PLACE_VALUE_ZONES } from '../catalog'
import Practical from '../Practical'
import {
  allNumbers, CARD_SETS, digitsOf, EMPTY_SLOTS, makeQuestions, numberFrom, PLACES, PLACE_VALUE, shuffle, starsFor,
  type CardSet, type Place, type Question, type Slots,
} from './logic'
import Digits from './Digits'
import { DIGITS, MISSIONS } from './missions'
import { RACES } from './grid'
import GridRace from './GridRace'
import Money from './Money'
import { PURSES } from './money'
import type { Card } from './Scene'
import Train from './Train'
import { CARGOES } from './zones'
import { AT_PLACE, PLACE_COLOUR, PLACE_NAME, WRONG_PLACE } from './text'

const ALL_FOUND = 'නියමයි! සංඛ්‍යා 12 ම හොයාගත්තා'

const Scene = lazy(() => import('./Scene'))

type Open = { activity: 'cards' | 'money' | 'digits' | 'train' | 'grid'; index: number } | null

export default function PlaceValue({ onExit }: { onExit(): void }) {
  const [open, setOpen] = useState<Open>(null)
  if (!open) return <Picker onPick={setOpen} onExit={onExit} />
  const { activity, index } = open
  const count = { cards: CARD_SETS, money: PURSES, digits: MISSIONS, train: CARGOES, grid: RACES }[activity].length
  const shared = {
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  if (activity === 'cards') return <Group key={index} set={CARD_SETS[index]} {...shared} />
  if (activity === 'money') return <Money key={index} purse={PURSES[index]} {...shared} />
  if (activity === 'train') return <Train key={index} cargo={CARGOES[index]} {...shared} />
  if (activity === 'grid') return <GridRace key={index} race={RACES[index]} {...shared} />
  return <Digits key={index} mission={MISSIONS[index]} {...shared} />
}

function Picker({ onPick, onExit }: { onPick(open: Open): void; onExit(): void }) {
  const progress = useApp((s) => s.progress)
  const stars = (practical: string, part: string) =>
    progress.find((p) => p.practical === practical && p.part === part)?.stars ?? 0
  // The first level without stars is the one to try next.
  const next = ACTIVITIES.flatMap((a) => a.parts.map((p) => ({ practical: a.id, part: p.id }))).find((l) => !stars(l.practical, l.part))
  const level = (practical: string, part: string, label: string, open: Open) => {
    const won = stars(practical, part)
    const suggested = next?.practical === practical && next.part === part
    return (
      <button key={part} className={`level ${won ? 'won' : ''} ${suggested ? 'next' : ''}`} onClick={() => { play('tap'); onPick(open) }}>
        <strong>{label}</strong>
        <Stars count={won} />
      </button>
    )
  }
  return (
    <main className="practical lesson">
      <Hole shot="lesson"><button className="back over" onClick={onExit}>සිතියමට</button></Hole>
      <div className="panel">
        <h1>ස්ථානීය අගය</h1>
        <section className="activity green">
          <span className="fan" aria-hidden="true">
            {PLACES.map((p) => <i key={p} style={{ background: PLACE_COLOUR[p] }}>{CARD_SETS[0].digits[p][0]}</i>)}
          </span>
          <h2>කාඩ්පත් තුනකින් සංඛ්‍යාවක්</h2>
          <p>හැම කට්ටලයකින් ම සංඛ්‍යා 12ක් හදන්න පුළුවන්. ඔක්කොම හොයාගන්න!</p>
          <div className="levels">{CARD_SETS.map((set, index) => level(PLACE_VALUE_CARDS, set.id, set.id, { activity: 'cards', index }))}</div>
        </section>
        <section className="activity gold">
          <span className="fan coins" aria-hidden="true"><i>1</i><i>10</i><i>5</i></span>
          <h2>සල්ලි කීයද?</h2>
          <p>නෝට්ටු සහ කාසි හරි තැටියට දාලා, මුදල හොයාගන්න.</p>
          <div className="levels names">{PURSES.map((purse, index) => level(PLACE_VALUE_MONEY, purse.id, purse.owner, { activity: 'money', index }))}</div>
        </section>
        <section className="activity blue">
          <span className="fan tiles" aria-hidden="true">{DIGITS.slice(0, 3).map((d) => <i key={d}>{d}</i>)}</span>
          <h2>ලොකු ම සහ කුඩා ම සංඛ්‍යා</h2>
          <p>{DIGITS.join(', ')} ඉලක්කම් මාරු කරලා අභියෝග {MISSIONS.length} ම දිනන්න.</p>
          <div className="levels">{MISSIONS.map((mission, index) => level(PLACE_VALUE_DIGITS, mission.id, mission.id, { activity: 'digits', index }))}</div>
        </section>
        <section className="activity rose">
          <span className="fan train" aria-hidden="true"><i>1</i><i>444</i><i>885</i></span>
          <h2>සංඛ්‍යා දුම්රිය</h2>
          <p>බිලියන දක්වා ලොකු සංඛ්‍යා කලාප වලට වෙන් කරලා, දුම්රියට පටවලා කියවන්න.</p>
          <div className="levels">{CARGOES.map((cargo, index) => level(PLACE_VALUE_ZONES, cargo.id, cargo.id, { activity: 'train', index }))}</div>
        </section>
        <section className="activity violet">
          <span className="fan tiles" aria-hidden="true"><i>4</i><i /><i>7</i></span>
          <h2>ඉලක්කම් කොටුවේ තරඟය</h2>
          <p>කොටුවේ හැංගුණු සංඛ්‍යා ඉබ්බාට කලින් හොයාගන්න.</p>
          <div className="levels names">{RACES.map((race, index) => level(PLACE_VALUE_GRID, race.id, `${race.size} × ${race.size}`, { activity: 'grid', index }))}</div>
        </section>
      </div>
    </main>
  )
}

function Group({ set, onExit, onNext }: { set: CardSet; onExit(): void; onNext?: () => void }) {
  const cards = useMemo<Card[]>(
    () => shuffle(PLACES.flatMap((place) => set.digits[place].map((digit) => ({ place, digit })))),
    [set],
  )
  const [slots, setSlots] = useState<Slots>(EMPTY_SLOTS)
  const [found, setFound] = useState<number[]>([])
  const [hint, setHint] = useState<Slots | null>(null)
  const [message, setMessage] = useState('කාඩ්පත් තුනක් මේසේ කොටු තුනට දාන්න')
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const number = numberFrom(slots)
  const total = allNumbers(set).length

  const place = useCallback((card: Card, over: Place | null) => {
    if (over === null) {
      // Dropped away from the slots: take the card off the table if it was on it.
      if (slots[card.place] === card.digit) setSlots({ ...slots, [card.place]: null })
      return
    }
    if (over !== card.place) {
      play('wrong')
      oops()
      setMessage(WRONG_PLACE[card.place])
      return
    }
    if (slots[card.place] === card.digit) return
    const next = { ...slots, [card.place]: card.digit }
    setSlots(next)
    const made = numberFrom(next)
    if (made === null) {
      play('place')
      setMessage('තව කාඩ්පත් දාන්න')
    } else if (found.includes(made)) {
      play('place')
      setMessage(found.length === total ? ALL_FOUND : `${made} කලින් හොයාගත්තා. කාඩ්පතක් මාරු කරලා බලන්න`)
    } else {
      const last = found.length + 1 === total
      play(last ? 'right' : 'found')
      cheer(last ? 2 : 1)
      setFound([...found, made])
      setHint(null)
      setMessage(found.length + 1 === total ? ALL_FOUND : `අලුත් එකක්: ${made}. දැන් කාඩ්පතක් මාරු කරන්න`)
    }
  }, [slots, found, total])

  const showHint = () => {
    const missing = shuffle(allNumbers(set)).find((n) => !found.includes(n))
    if (missing === undefined) return
    setHint(digitsOf(missing))
    setMessage('උඩට ආපු කාඩ්පත් තුන දාලා බලන්න')
  }

  return (
    <Practical
      label={`${set.id} කට්ටලය`} onExit={onExit}
      scene={<Scene key={set.id} cards={cards} slots={slots} hint={hint} onPlace={place} />}
    >
        {questions ? (
          <Quiz set={set} questions={questions} onExit={onExit} onNext={onNext} />
        ) : (
          <>
            <div className="readout">
              {PLACES.map((p) => (
                <div key={p} className="digit" style={{ background: PLACE_COLOUR[p] }}>
                  <b key={slots[p]}>{slots[p] ?? '–'}</b>
                  <span>{PLACE_NAME[p]}</span>
                </div>
              ))}
            </div>
            <p className="sum">
              {number === null ? ' ' : `${PLACES.map((p) => slots[p]! * PLACE_VALUE[p]).join(' + ')} = ${number}`}
            </p>
            <p className="message" role="status"><span key={message}>{message}</span></p>
            <h2>හොයාගත්ත සංඛ්‍යා {found.length}/{total}</h2>
            <ol className="found">
              {Array.from({ length: total }, (_, i) => <li key={i} className={found[i] ? 'on' : ''}>{found[i] ?? ''}</li>)}
            </ol>
            {found.length === total
              ? <button className="main" onClick={() => setQuestions(makeQuestions(set))}>ප්‍රශ්න තුනට යමු</button>
              : <button className="quiet" onClick={showHint}>උදව්වක් දෙන්න</button>}
            <div className="keys">
              {cards.map((c) => (
                <button key={`${c.place}${c.digit}`} onClick={() => place(c, c.place)}>
                  {PLACE_NAME[c.place]} {c.digit}
                </button>
              ))}
            </div>
          </>
        )}
    </Practical>
  )
}

function Quiz({ set, questions, onExit, onNext }: {
  set: CardSet; questions: Question[]; onExit(): void; onNext?: () => void
}) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const firstTry = useRef(0)
  const question = questions[at]

  if (!question) {
    return (
      <Result
        title={`${set.id} කට්ටලය ඉවරයි!`} practical={PLACE_VALUE_CARDS} part={set.id}
        stars={starsFor(firstTry.current, questions.length)} nextLabel="ඊළඟ කට්ටලයට" onNext={onNext} onExit={onExit}
      />
    )
  }

  const choose = (option: number, button: Element) => {
    if (right) return
    if (option !== question.answer) {
      play('wrong')
      oops()
      setWrong([...wrong, option])
      return
    }
    play('right')
    cheer(2, button)
    if (!wrong.length) firstTry.current++
    setRight(true)
  }
  const next = () => {
    play('tap')
    // Save as soon as the last answer is in, even if the child skips the faces.
    if (at + 1 === questions.length) {
      void record({ practical: PLACE_VALUE_CARDS, part: set.id, stars: starsFor(firstTry.current, questions.length), feeling: 0 })
    }
    setAt(at + 1)
    setWrong([])
    setRight(false)
  }

  return (
    <div className="quiz" key={at}>
      <p className="step">ප්‍රශ්න {at + 1}/{questions.length}</p>
      <p className="bignumber" aria-label={String(question.number)}>
        {PLACES.map((p) => (
          <span key={p} style={p === question.place ? { color: '#fff', background: PLACE_COLOUR[p] } : undefined}>
            {digitsOf(question.number)[p]}
          </span>
        ))}
      </p>
      <h2>{question.number} සංඛ්‍යාවේ {question.digit} ඉලක්කමෙන් දැක්වෙන අගය කීයද?</h2>
      <div className="options">
        {question.options.map((o) => (
          <button
            key={o} disabled={wrong.includes(o)} onClick={(e) => choose(o, e.currentTarget)}
            className={right && o === question.answer ? 'right' : wrong.includes(o) ? 'wrong' : ''}
          >{o}</button>
        ))}
      </div>
      <p className="message" role="status">
        {right
          ? `හරි! ${question.digit} තියෙන්නේ ${AT_PLACE[question.place]}. ඒ නිසා අගය ${question.answer}`
          : wrong.length ? `${question.digit} තියෙන්නේ කොයි ස්ථානයේද කියලා බලන්න` : ' '}
      </p>
      {right && <button className="main" onClick={next}>{at + 1 === questions.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button>}
    </div>
  )
}
