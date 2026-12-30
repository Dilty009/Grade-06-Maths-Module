import { L } from '../../lang'
import { lazy, useCallback, useMemo, useRef, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { ACTIVITIES, PLACE_VALUE_CARDS, PLACE_VALUE_DIGITS, PLACE_VALUE_GRID, PLACE_VALUE_MONEY, PLACE_VALUE_ZONES } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import { learnt, Todo } from '../guide'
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

const ALL_FOUND = L('ඉතා හොඳයි! ඔබ සංඛ්‍යා 12 ම සොයා ගෙන ඇත', 'Excellent! You found all 12 numbers')

const Scene = lazy(() => import('./Scene'))

const SECTIONS: Section[] = [
  {
    id: PLACE_VALUE_CARDS, tone: 'green', title: L('කාඩ්පත් තුනකින් සංඛ්‍යාවක්', 'A number from three cards'), about: L('සෑම කට්ටලයකින් ම සංඛ්‍යා 12ක් සෑදිය හැකි ය. ඒ සියල්ල සොයන්න.', 'You can make 12 numbers with each group of cards. Find them all!'),
    art: (
      <span className="fan" aria-hidden="true">
        {PLACES.map((p) => <i key={p} style={{ background: PLACE_COLOUR[p] }}>{CARD_SETS[0].digits[p][0]}</i>)}
      </span>
    ),
  },
  {
    id: PLACE_VALUE_MONEY, tone: 'gold', title: L('මුදල කීය ද?', 'How much money?'), about: L('නෝට්ටු සහ කාසි නිවැරදි තැටිවලට දමා, මුළු මුදල සොයන්න.', 'Put the notes and coins on the right trays and find the amount.'), names: PURSES.map((p) => p.owner),
    art: <span className="fan coins" aria-hidden="true"><i>1</i><i>10</i><i>5</i></span>,
  },
  {
    id: PLACE_VALUE_DIGITS, tone: 'blue', title: L('විශාල ම සහ කුඩා ම සංඛ්‍යා', 'The largest and the smallest numbers'), about: L(`${DIGITS.join(', ')} යන ඉලක්කම් යොදා සංඛ්‍යා සාදා, අභියෝග ${MISSIONS.length} ම ජය ගන්න.`, `Move the digits ${DIGITS.join(', ')} and win all ${MISSIONS.length} challenges.`),
    art: <span className="fan tiles" aria-hidden="true">{DIGITS.slice(0, 3).map((d) => <i key={d}>{d}</i>)}</span>,
  },
  {
    id: PLACE_VALUE_ZONES, tone: 'rose', title: L('සංඛ්‍යා දුම්රිය', 'The number train'), about: L('බිලියන දක්වා වූ විශාල සංඛ්‍යා කලාපවලට වෙන් කර, දුම්‍රියට පටවා කියවන්න.', 'Separate large numbers up to billions into zones, load them on the train and read them.'),
    art: <span className="fan train" aria-hidden="true"><i>1</i><i>444</i><i>885</i></span>,
  },
  {
    id: PLACE_VALUE_GRID, tone: 'violet', title: L('ඉලක්කම් කොටුවේ තරඟය', 'The race on the number grid'), about: L('කොටුවේ සැඟවී ඇති සංඛ්‍යා, ඉබ්බාට පෙර සොයන්න.', 'Find the numbers hidden in the grid before the tortoise does.'), names: RACES.map((r) => r.name),
    art: <span className="fan tiles" aria-hidden="true"><i>4</i><i /><i>7</i></span>,
  },
]

export default function PlaceValue({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const shared = {
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  if (activity === PLACE_VALUE_CARDS) return <Group key={index} set={CARD_SETS[index]} {...shared} />
  if (activity === PLACE_VALUE_MONEY) return <Money key={index} purse={PURSES[index]} {...shared} />
  if (activity === PLACE_VALUE_ZONES) return <Train key={index} cargo={CARGOES[index]} {...shared} />
  if (activity === PLACE_VALUE_GRID) return <GridRace key={index} race={RACES[index]} {...shared} />
  return <Digits key={index} mission={MISSIONS[index]} {...shared} />
}

function Group({ set, onExit, onNext }: { set: CardSet; onExit(): void; onNext?: () => void }) {
  const cards = useMemo<Card[]>(
    () => shuffle(PLACES.flatMap((place) => set.digits[place].map((digit) => ({ place, digit })))),
    [set],
  )
  const [slots, setSlots] = useState<Slots>(EMPTY_SLOTS)
  const [found, setFound] = useState<number[]>([])
  const [hint, setHint] = useState<Slots | null>(null)
  const [message, setMessage] = useState(' ')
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
    learnt('card')
    const made = numberFrom(next)
    if (made === null) {
      play('place')
      setMessage(L('හරි!', 'Good!'))
    } else if (found.includes(made)) {
      play('place')
      setMessage(found.length === total ? ALL_FOUND : L(`${made} ඔබ කලින් සොයා ගත් සංඛ්‍යාවකි`, `You already found ${made}`))
    } else {
      const last = found.length + 1 === total
      play(last ? 'right' : 'found')
      cheer(last ? 2 : 1)
      setFound([...found, made])
      setHint(null)
      setMessage(found.length + 1 === total ? ALL_FOUND : L(`අලුත් සංඛ්‍යාවක්: ${made}!`, `A new one: ${made}!`))
    }
  }, [slots, found, total])

  const showHint = () => {
    const missing = shuffle(allNumbers(set)).find((n) => !found.includes(n))
    if (missing === undefined) return
    setHint(digitsOf(missing))
    setMessage(L('ඉහළට පැමිණි කාඩ්පත් තුන මේසයට දමන්න', 'Try the three cards that jumped up'))
  }

  return (
    <Practical
      label={L(`${set.id} කට්ටලය`, `Group ${set.id}`)} page="3-4" onExit={onExit}
      guide={!questions && number === null ? { id: PLACES.filter((p) => slots[p] !== null).length, kind: 'card', once: true } : null}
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
            {found.length === total ? <p className="message" role="status"><span key={message}>{message}</span></p> : (
              <Todo said={message}>{number === null ? L('කාඩ්පතක් ඇද, එම පාටින් ම ඇති කොටුවට දමන්න', 'Drag a card to the place of the same colour') : L('එක් කාඩ්පතක් මාරු කර, තවත් අලුත් සංඛ්‍යාවක් සාදන්න', 'Change one card to make another new number')}</Todo>
            )}
            <h2>{L(<>සොයා ගත් සංඛ්‍යා {found.length}/{total}</>, <>Numbers found {found.length}/{total}</>)}</h2>
            <ol className="found">
              {Array.from({ length: total }, (_, i) => <li key={i} className={found[i] ? 'on' : ''}>{found[i] ?? ''}</li>)}
            </ol>
            {found.length === total
              ? <button className="main" onClick={() => setQuestions(makeQuestions(set))}>{L('ප්‍රශ්න තුනට පිළිතුරු දෙමු', 'Go to the three questions')}</button>
              : <button className="quiet" onClick={showHint}>{L('උදව්වක් ලබා දෙන්න', 'Give me some help')}</button>}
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
        title={L(`${set.id} කට්ටලය නිම කර ඇත!`, `Group ${set.id} is finished!`)} practical={PLACE_VALUE_CARDS} part={set.id}
        stars={starsFor(firstTry.current, questions.length)} nextLabel={L("මීළඟ කට්ටලයට", 'To the next group')} onNext={onNext} onExit={onExit}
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
      <p className="step">{L(<>ප්‍රශ්න {at + 1}/{questions.length}</>, <>Question {at + 1}/{questions.length}</>)}</p>
      <p className="bignumber" aria-label={String(question.number)}>
        {PLACES.map((p) => (
          <span key={p} style={p === question.place ? { color: '#fff', background: PLACE_COLOUR[p] } : undefined}>
            {digitsOf(question.number)[p]}
          </span>
        ))}
      </p>
      <h2>{L(<>{question.number} සංඛ්‍යාවේ {question.digit} ඉලක්කමෙන් දැක්වෙන අගය කීය ද?</>, <>What is the value represented by the digit {question.digit} in {question.number}?</>)}</h2>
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
          ? L(`නිවැරදියි! ${question.digit} ඇත්තේ ${AT_PLACE[question.place]} ය. එබැවින් එහි අගය ${question.answer} වේ`, `Correct! ${question.digit} is in the ${AT_PLACE[question.place]}, so its value is ${question.answer}`)
          : wrong.length ? L(`${question.digit} ඇත්තේ කුමන ස්ථානයේ දැයි බලන්න`, `Look at which place ${question.digit} is in`) : ' '}
      </p>
      {right && <button className="main" onClick={next}>{at + 1 === questions.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button>}
    </div>
  )
}
