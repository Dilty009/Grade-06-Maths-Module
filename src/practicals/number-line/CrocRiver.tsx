import { L } from '../../lang'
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
const START = L('කිඹුලාගේ කට සෑම විට ම විවෘත වන්නේ විශාල සංඛ්‍යාව දෙසට ය', 'The crocodile always opens its mouth towards the larger number')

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
    setMessage(truth === '=' ? L(`නිවැරදියි! ${num(left)} සහ ${num(right)} සමාන වේ`, `Correct! ${num(left)} and ${num(right)} are equal`) : L(`නිවැරදියි! ${num(left)}, ${num(right)}ට වඩා ${truth === '>' ? 'විශාල ය' : 'කුඩා ය'}`, `Correct! ${num(left)} is ${truth === '>' ? 'greater' : 'smaller'} than ${num(right)}`))
  }
  const choose = (sign: Sign, button: Element) => {
    setChoice(sign)
    judge(sign === truth, button, L('සංඛ්‍යා රේඛාව බලන්න. වඩාත් දකුණු පසින් ඇති සංඛ්‍යාව විශාල ය', 'Look at the number line. The one further to the right is larger'))
  }
  const offer = (n: number, button: Element) => {
    setNumber(n)
    judge(n === right, button, truth === '=' ? L('සමාන වීමට නම් දෙපස ම එක ම සංඛ්‍යාව තිබිය යුතු ය', 'To be equal, both sides need the same number') : L(`${num(left)}ට වඩා ${truth === '<' ? 'විශාල සංඛ්‍යාවක් තෝරන්න. එය ඇත්තේ දකුණු පසින් ය' : 'කුඩා සංඛ්‍යාවක් තෝරන්න. එය ඇත්තේ වම් පසින් ය'}`, `Look for one ${truth === '<' ? 'greater' : 'smaller'} than ${num(left)}, further to the ${truth === '<' ? 'right' : 'left'}`))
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
      label={L("කුසගිනි කිඹුලා", 'The hungry crocodile')} page={feast.page} onExit={onExit}
      scene={<CrocScene key={feast.id} left={left} right={options ? number : right} sign={options ? truth : choice} fed={fed} ruler={meal ? ruler : null} />}
    >
      {!meal ? (
        <Result title={L("කිඹුලාගේ කුසගින්න නිවී ඇත!", 'The crocodile is full!')} practical={practical} part={feast.id} stars={stars} nextLabel={L("මීළඟ ආහාර වේලට", 'To the next meal')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{feast.meals.length}</>, <>Question {at + 1}/{feast.meals.length}</>)}</p>
          <p className="bignumber sumline">{num(left)} <i key={choice}>{options ? truth : choice ?? '□'}</i> {options ? (number === null ? '□' : num(number)) : num(right)}</p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {fed ? <button className="main" onClick={next}>{at + 1 === feast.meals.length ? L('ප්‍රතිඵලය බලන්න', 'See the result') : L('මීළඟ ප්‍රශ්නය', 'Next question')}</button> : (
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
