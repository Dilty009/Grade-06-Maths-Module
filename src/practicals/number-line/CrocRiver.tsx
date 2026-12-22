import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import Practical from '../Practical'
import { signOf, type Feast, type Meal, type Sign } from './croc'
import { num } from './line'

const CrocScene = lazy(() => import('./CrocScene'))
const START = 'කිඹුලාගේ කට හැම වෙලේම ඇරෙන්නේ විශාල සංඛ්‍යාවට'

/** A hungry crocodile whose mouth is the sign: it always opens to the larger number. */
export default function CrocRiver({ feast, practical, onExit, onNext }: { feast: Feast; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [choice, setChoice] = useState<Sign | null>(null)
  const [number, setNumber] = useState<number | null>(null)
  const [fed, setFed] = useState(false)
  const [slipped, setSlipped] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(START)
  const meal = feast.meals[at] as Meal | undefined
  const last = meal ?? feast.meals[at - 1]
  const { left, right, options } = last
  const stars = farmStars(mistakes)
  const truth = signOf(left, right)

  const judge = (good: boolean, button: Element, hint: string) => {
    if (!good) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      setSlipped(true)
      return setMessage(hint)
    }
    play('right')
    cheer(2, button)
    setFed(true)
    setMessage(truth === '=' ? `හරි! ${num(left)} සහ ${num(right)} සමානයි` : `හරි! ${num(left)} ${truth === '>' ? 'විශාලයි' : 'කුඩායි'}, ${num(right)}ට වඩා`)
  }
  const choose = (sign: Sign, button: Element) => {
    setChoice(sign)
    judge(sign === truth, button, 'රේඛාව බලන්න. දකුණු පැත්තේ තියෙන එක තමයි විශාල')
  }
  const offer = (n: number, button: Element) => {
    setNumber(n)
    judge(n === right, button, truth === '=' ? 'සමාන වෙන්න නම් දෙපැත්තේ ම එක ම සංඛ්‍යාව' : `${num(left)}ට වඩා ${truth === '<' ? 'විශාල එකක්, ඒ කියන්නේ දකුණු පැත්තේ' : 'කුඩා එකක්, ඒ කියන්නේ වම් පැත්තේ'}`)
  }
  const next = () => {
    play('tap')
    setAt(at + 1)
    setFed(false)
    if (at + 1 === feast.meals.length) return void record({ practical, part: feast.id, stars, feeling: 0 })
    setChoice(null)
    setNumber(null)
    setSlipped(false)
    setMessage(START)
  }
  // For a missing number the line shows what the child offered, never the answer.
  const ruler: [number, number] | null = !fed && !slipped ? null : options ? (number === null ? null : [left, number]) : [left, right]
  return (
    <Practical
      label="බඩගිනි කිඹුලා" page={feast.page} onExit={onExit}
      scene={<CrocScene key={feast.id} left={left} right={options ? number : right} sign={options ? truth : choice} fed={fed} ruler={meal ? ruler : null} />}
    >
      {!meal ? (
        <Result title="කිඹුලාගේ බඩ පිරුණා!" practical={practical} part={feast.id} stars={stars} nextLabel="ඊළඟ කෑම වේලට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">ප්‍රශ්න {at + 1}/{feast.meals.length}</p>
          <p className="bignumber sumline">{num(left)} <i key={choice}>{options ? truth : choice ?? '□'}</i> {options ? (number === null ? '□' : num(number)) : num(right)}</p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {fed ? <button className="main" onClick={next}>{at + 1 === feast.meals.length ? 'ප්‍රතිඵලය බලමු' : 'ඊළඟ ප්‍රශ්නය'}</button> : (
            <div className="options">
              {options ? options.map((n) => <button key={n} onClick={(e) => offer(n, e.currentTarget)}>{num(n)}</button>)
                : (['<', '=', '>'] as const).map((s) => <button key={s} onClick={(e) => choose(s, e.currentTarget)}>{s}</button>)}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
