import { L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_ZONES } from '../catalog'
import Practical from '../Practical'
import { shuffle, starsFor } from './logic'
import {
  askedDigit, AT_PLACES, cutsFor, digitsOfCargo, nameOf, nameOptions, say, spaced, valueOptions, ZONES, type Cargo,
} from './zones'

const TrainScene = lazy(() => import('./TrainScene'))
const STEPS = ['zone', 'name', 'value'] as const
const COUNT_FROM_ONES = L('දකුණු කෙළවරේ එකස්ථානයෙන් පටන් ගෙන, වමට තුනෙන් තුනට ගණින්න', 'Start from the ones place at the right end and count in threes to the left')

/** The child cuts a long number into zones, loads it on a train with one carriage for each zone, and then reads it. */
export default function Train({ cargo, onExit, onNext }: { cargo: Cargo; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const digits = useMemo(() => digitsOfCargo(cargo), [cargo])
  const needed = cutsFor(digits.length)
  const [cuts, setCuts] = useState<number[]>([])
  /** 0 while cutting, then the question, and 4 at the end. */
  const [at, setAt] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const [message, setMessage] = useState(COUNT_FROM_ONES)
  const loaded = cuts.length === needed.length
  const stars = starsFor(3 - mistakes, 3)
  const step = STEPS[at - 1]
  const done = at > STEPS.length

  const slip = (hint: string) => {
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    setMessage(hint)
  }
  const cut = (place: number) => {
    if (loaded || cuts.includes(place)) return
    if (!needed.includes(place)) return slip(L(`එතන නෙවෙයි. ${COUNT_FROM_ONES}`, `Not there. ${COUNT_FROM_ONES}`))
    const next = [...cuts, place].sort((a, b) => a - b)
    setCuts(next)
    play(next.length === needed.length ? 'right' : 'place')
    if (next.length === needed.length) cheer(2)
    setMessage(next.length === needed.length ? L('හරි! දැන් හැම කලාපයක් ම තමන්ගේ මැදිරියට නගිනවා', 'Correct! Now each zone gets into its own carriage') : L(`හරි! තව ${needed.length - next.length} තැනකින් වෙන් කරන්න`, `Correct! Separate it at ${needed.length - next.length} more ${needed.length - next.length === 1 ? 'place' : 'places'}`))
  }

  const digit = askedDigit(cargo)
  const value = digit * 10 ** cargo.place
  const question = useMemo(() => ({
    zone: {
      ask: L('උඩ පනින මැදිරියේ තියෙන්නේ කොයි කලාපයද?', 'Which zone is in the carriage that is jumping?'), answer: ZONES[cargo.zone].name, options: [...ZONES].reverse().map((z) => z.name),
      hint: L('දකුණේ ඉඳන් කලාප නම් කරන්න: ඒකක, දහස්, මිලියන, බිලියන', 'Name the zones from the right: units, thousands, millions, billions'), praise: L(`හරි! ඒ ${ZONES[cargo.zone].name}`, `Correct! It is the ${ZONES[cargo.zone].name}`),
    },
    name: {
      ask: L('මේ සංඛ්‍යාව කියවන්නේ කොහොමද?', 'How do you read this number?'), answer: say(nameOf(cargo)), options: shuffle(nameOptions(cargo)),
      hint: L('වම් පැත්තෙන් පටන් ගන්න. මැදිරියේ සංඛ්‍යාව කියවලා, ඊට පස්සේ කලාපයේ නම කියන්න', 'Start from the left. Read the number in the carriage, then say the name of its zone'), praise: L('නියමයි! දැන් හයියෙන් කියවන්න', 'Excellent! Now read it aloud'),
    },
    value: {
      ask: L(`උඩ පනින ${digit} ඉලක්කමෙන් දැක්වෙන අගය කීයද?`, `What is the value represented by the digit ${digit} that is jumping?`), answer: spaced(value), options: valueOptions(cargo).map(spaced),
      hint: L(`${digit} තියෙන්නේ ${AT_PLACES[cargo.place]}`, `${digit} is in the ${AT_PLACES[cargo.place]}`), praise: L(`හරි! ${digit} තියෙන්නේ ${AT_PLACES[cargo.place]}`, `Correct! ${digit} is in the ${AT_PLACES[cargo.place]}`),
    },
  }), [cargo, digit, value])

  const choose = (option: string, button: Element) => {
    if (!step || right) return
    if (option !== question[step].answer) {
      setWrong([...wrong, option])
      return slip(question[step].hint)
    }
    play('right')
    cheer(2, button)
    setRight(true)
    setMessage(question[step].praise)
  }
  const next = () => {
    play('tap')
    // Saved before the last screen, even if the child skips the faces.
    if (at === STEPS.length) void record({ practical: PLACE_VALUE_ZONES, part: cargo.id, stars, feeling: 0 })
    setAt(at + 1)
    setWrong([])
    setRight(false)
    setMessage(' ')
  }

  const groups = spaced(cargo.number).split(' ')
  // While cutting, the number opens up only where the child has cut it.
  const written = digits.map((d, i) => d + (cuts.includes(digits.length - 1 - i) ? ' ' : '')).join('')
  return (
    <Practical
      label={L(`දුම්රිය ${cargo.id}`, `Train ${cargo.id}`)} page={cargo.page} onExit={onExit}
      scene={(
        <TrainScene
          key={cargo.id} digits={digits} cuts={cuts} trip={done ? 'gone' : loaded ? 'here' : 'coming'} onCut={cut}
          litZone={step === 'zone' && !right ? cargo.zone : null} litPlace={step === 'value' && !right ? cargo.place : null}
        />
      )}
    >
      {done ? (
        <Result
          title={L(`${spaced(cargo.number)} දුම්රිය පිටත් වුණා!`, `The train ${spaced(cargo.number)} has left!`)} practical={PLACE_VALUE_ZONES} part={cargo.id} stars={stars}
          nextLabel={L("ඊළඟ දුම්රියට", 'To the next train')} onNext={onNext} onExit={onExit}
        />
      ) : (
        <div className="quiz" key={at}>
          <p className="step">{step ? L(`ප්‍රශ්න ${at}/${STEPS.length}`, `Question ${at}/${STEPS.length}`) : cargo.about}</p>
          <p className={digits.length > 7 ? 'bignumber long' : 'bignumber'} aria-label={String(cargo.number)}>
            {loaded
              ? groups.map((group, i) => <b key={i} style={{ background: ZONES[groups.length - 1 - i].colour }}>{group}</b>)
              : <i key={written}>{written}</i>}
          </p>
          <h2>{step ? question[step].ask : loaded ? L('මේක තමයි සම්මත ආකාරය. කලාප අතර පොඩි ඉඩක් තියෙනවා', 'This is the standard form. There is a small space between the zones') : L('සංඛ්‍යාව කලාප වලට වෙන් කරන්න. ඉලක්කම් දෙකක් අතර ඔබාගෙන, තැන හරි නම් අතහරින්න', 'Separate the number into zones. Press between two digits, and let go if it is the right place')}</h2>
          {step && (
            <div className={step === 'zone' ? 'options words' : step === 'name' ? 'options words one' : 'options numbers'}>
              {question[step].options.filter((o) => !right || o === question[step].answer).map((o) => (
                <button
                  key={o} disabled={wrong.includes(o)} onClick={(e) => choose(o, e.currentTarget)}
                  className={right ? 'right' : wrong.includes(o) ? 'wrong' : ''}
                >{o}</button>
              ))}
            </div>
          )}
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {step ? right && <button className="main" onClick={next}>{at === STEPS.length ? L('දුම්රිය යවමු', 'Send off the train') : L('ඊළඟ ප්‍රශ්නය', 'Next question')}</button>
            : loaded && <button className="main" onClick={next}>{L('ප්‍රශ්න තුනට යමු', 'Go to the three questions')}</button>}
          {!loaded && (
            <div className="keys">
              {digits.slice(1).map((_, i) => <button key={i} onClick={() => cut(i + 1)}>{L(<>දකුණේ ඉඳන් ඉලක්කම් {i + 1}කට පස්සේ වෙන් කරන්න</>, <>Separate after {i + 1} digits from the right</>)}</button>)}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
