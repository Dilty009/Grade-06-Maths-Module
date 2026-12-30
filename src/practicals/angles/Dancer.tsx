import { an, L } from '../../lang'
import { lazy, useMemo, useState, type FormEvent } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import TapHere from '../../three/TapHere'
import { learnt } from '../guide'
import Practical from '../Practical'
import { distance, hat, KIND_LIST, KINDS, kindOf, outer, type Spot } from './angle'
import { CHAINS, DANCER, DANCER_ANGLES, dancerAngle } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'
import { KIND_HINT } from './Things'

const DancerScene = lazy(() => import('./DancerScene'))
const NAMES = KIND_LIST.map((k) => KINDS[k].name)
const ORDER = CHAINS.join('')
const SPOTS = Object.entries(DANCER)

/** Points are joined in the order of their letters, and the figure's angles are sorted. */
export default function Dancer({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', ' ')
  const [joined, setJoined] = useState(0)
  const [typed, setTyped] = useState('')
  /** The name on the tag beside the dancer. It stays in this level and is saved nowhere. */
  const [name, setName] = useState('')
  const [at, setAt] = useState(-1)
  const [right, setRight] = useState(false)
  const whole = joined === ORDER.length
  const last = at + 1 === DANCER_ANGLES.length

  const tap = (letter: string) => {
    if (whole || ORDER.slice(0, joined).includes(letter)) return
    if (letter !== ORDER[joined]) return round.slip(L(`එය ${letter} තිත යි`, `That is ${letter}`))
    const count = joined + 1
    learnt('join')
    setJoined(count)
    if (count === ORDER.length) return round.hit(L('ලැබී ඇත්තේ නටන රූපයකි! එයට නමක් දෙන්න', 'Look, a dancer! Give it a name'))
    if (count === CHAINS[0].length) return round.hit(L('අත් දෙක ඇඳ ඇත! දැන් කකුල් දෙක අඳිමු', 'The arms are ready! Now the legs'))
    play('place')
    round.say(L('නිවැරදියි!', 'Correct!'))
  }
  const lines = useMemo(() => CHAINS.flatMap((chain) => [...chain].slice(1).flatMap((letter, i) => (ORDER.indexOf(letter) < joined ? [{ a: DANCER[chain[i]], b: DANCER[letter] }] : []))), [joined])
  const angle = at >= 0 ? DANCER_ANGLES[at] : undefined
  const opening = angle && (angle.reflex ? outer(dancerAngle(angle)) : dancerAngle(angle))
  const kind = opening && KINDS[kindOf(opening.sweep)]
  const marks = useMemo(() => (angle && opening ? [{ at: DANCER[angle.letters[1]], ...opening, colour: right ? KINDS[kindOf(opening.sweep)].colour : '#ffb01f', r: 0.55 }] : []), [angle, right]) // eslint-disable-line react-hooks/exhaustive-deps
  const give = async (e: FormEvent) => {
    e.preventDefault()
    const given = typed.trim().replace(/\s+/g, ' ')
    if (!given) return round.say(L('පළමුව නමක් type කරන්න', 'Type a name first'))
    // The tag is painted once, so its letters have to be there.
    await Promise.race([document.fonts.load('700 100px "Gemunu Libre"', given), new Promise((go) => setTimeout(go, 600))]).catch(() => {})
    setTyped(given)
    setName(given)
    round.hit(L(`ආයුබෝවන්, ${given}!`, `Hello, ${given}!`))
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRight(false)
    round.say(at < 0 ? L('කහ පාට කෝණය බලන්න', 'Look at the yellow angle') : ' ')
  }
  return (
    <Practical
      label={L("නටන රූපය", 'The funny figure')} page="92-93" onExit={onExit} guide={whole ? null : { id: joined, kind: 'join' }}
      scene={(
        <DancerScene
          key="dancer" name={name} lines={lines} marks={marks} closed={round.done} dancing={whole && at < 0}
          dots={SPOTS.map(([letter, spot]) => ({ at: spot, size: 0.11, colour: ORDER.indexOf(letter) < joined ? '#ff8a1f' : '#2f73d0', beat: letter === ORDER[joined] }))}
          letters={SPOTS.map(([letter, [x, z]]) => ({ at: [x + (letter === 'D' || letter === 'K' ? -0.32 : 0.3), z + (letter === 'D' || letter === 'K' ? 0.22 : -0.22)] as Spot, text: letter, size: 0.36 }))}
          onTouch={whole ? undefined : (phase, spot) => {
            if (phase !== 'down') return
            const near = SPOTS.reduce((a, b) => (distance(b[1], spot) < distance(a[1], spot) ? b : a))
            if (distance(near[1], spot) < 0.65) tap(near[0])
          }}
        >{!whole && <TapHere key={joined} at={[DANCER[ORDER[joined]][0], 0.3, DANCER[ORDER[joined]][1]]} />}</DancerScene>
      )}
    >
      {round.done ? (
        <Result title={name ? L(`${name} සාදා ඇත!`, `You made ${name}!`) : L('නටන රූපය සාදා ඇත!', 'You made the dancer!')} practical={practical} part="1" stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : !whole ? (
        <div className="quiz farm">
          <h2>{L('අකුරු පිළිවෙළට තිත් යා කරන්න', 'Join the points in the order of the letters')}</h2>
          <Message round={round} todo={joined ? L(`දැන් ${ORDER[joined]} තිත ඔබන්න`, `Now tap point ${ORDER[joined]}`) : L('A තිත ඔබා ආරම්භ කරන්න', 'Tap point A to start')} />
          <div className="keys">{SPOTS.map(([letter]) => <button key={letter} onClick={() => tap(letter)}>{letter}</button>)}</div>
        </div>
      ) : !angle && !name ? (
        <form className="quiz farm" key="naming" onSubmit={give}>
          <h2>{L('රූපයට නමක් දෙන්න', 'Give the figure a name')}</h2>
          <Message round={round} />
          <input className="naming" value={typed} maxLength={20} enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={L("නම", 'Name')} aria-label={L("රූපයේ නම", 'Name of the figure')} onChange={(e) => setTyped(e.target.value)} />
          <button className="main">Enter</button>
        </form>
      ) : !angle ? (
        <div className="quiz farm" key="named">
          <h2>{L(`මෙහි සිටින්නේ ${name} ය`, `This is ${name}`)}</h2>
          <Message round={round} />
          <Next label={L('කෝණ සොයමු', 'Find the angles')} onClick={next} />
          <button className="quiet" onClick={() => { setName(''); round.say(L('අලුත් නමක් type කරන්න', 'Type a new name')) }}>{L('නම වෙනස් කරන්න', 'Change the name')}</button>
        </div>
      ) : (
        <div className="quiz farm letters" key={at}>
          <p className="step">{L(<>කෝණය {at + 1}/{DANCER_ANGLES.length}</>, <>Angle {at + 1}/{DANCER_ANGLES.length}</>)}</p>
          <h2>{L(<>{hat(angle.letters)}{angle.reflex ? ' පරාවර්ත' : ''} අයත් වන්නේ කුමන වර්ගයට ද?</>, <>Which type of angle is {hat(angle.letters)}{angle.reflex ? ' reflex' : ''}?</>)}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : <Ask options={NAMES} right={kind!.name} hint={KIND_HINT} praise={L(`නිවැරදියි! එය ${kind!.name}කි`, `Correct! ${an(kind!.name)}`)} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
