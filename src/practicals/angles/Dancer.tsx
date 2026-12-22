import { lazy, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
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
  const round = useRound(practical, '1', 'A තිත ඔබලා පටන් ගන්න')
  const [joined, setJoined] = useState(0)
  const [name, setName] = useState('')
  const [at, setAt] = useState(-1)
  const [right, setRight] = useState(false)
  const whole = joined === ORDER.length
  const last = at + 1 === DANCER_ANGLES.length

  const tap = (letter: string) => {
    if (whole || ORDER.slice(0, joined).includes(letter)) return
    if (letter !== ORDER[joined]) return round.slip(`ඒක ${letter}. දැන් ඕන ${ORDER[joined]}`)
    const count = joined + 1
    setJoined(count)
    if (count === ORDER.length) return round.hit('අනේ, නටන කෙනෙක්! එයාට නමක් දෙන්න')
    if (count === CHAINS[0].length) return round.hit('අත් දෙක හරි! දැන් H ඉඳන් N දක්වා')
    play('place')
    round.say(`හරි! දැන් ${ORDER[count]}`)
  }
  const lines = useMemo(() => CHAINS.flatMap((chain) => [...chain].slice(1).flatMap((letter, i) => (ORDER.indexOf(letter) < joined ? [{ a: DANCER[chain[i]], b: DANCER[letter] }] : []))), [joined])
  const angle = at >= 0 ? DANCER_ANGLES[at] : undefined
  const opening = angle && (angle.reflex ? outer(dancerAngle(angle)) : dancerAngle(angle))
  const kind = opening && KINDS[kindOf(opening.sweep)]
  const marks = useMemo(() => (angle && opening ? [{ at: DANCER[angle.letters[1]], ...opening, colour: right ? KINDS[kindOf(opening.sweep)].colour : '#ffb01f', r: 0.55 }] : []), [angle, right]) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRight(false)
    round.say(at < 0 ? 'කහ පාට කෝණය බලන්න' : ' ')
  }
  return (
    <Practical
      label="නටන රූපය" page="92-93" onExit={onExit}
      scene={(
        <DancerScene
          key="dancer" lines={lines} marks={marks} closed={round.done} dancing={whole && at < 0}
          dots={SPOTS.map(([letter, spot]) => ({ at: spot, size: 0.11, colour: ORDER.indexOf(letter) < joined ? '#ff8a1f' : '#2f73d0', beat: letter === ORDER[joined] }))}
          letters={SPOTS.map(([letter, [x, z]]) => ({ at: [x + (letter === 'D' || letter === 'K' ? -0.32 : 0.3), z + (letter === 'D' || letter === 'K' ? 0.22 : -0.22)] as Spot, text: letter, size: 0.36 }))}
          onTouch={whole ? undefined : (phase, spot) => {
            if (phase !== 'down') return
            const near = SPOTS.reduce((a, b) => (distance(b[1], spot) < distance(a[1], spot) ? b : a))
            if (distance(near[1], spot) < 0.65) tap(near[0])
          }}
        />
      )}
    >
      {round.done ? (
        <Result title={name.trim() ? `${name.trim()} හැදුවා!` : 'නටන රූපය හැදුවා!'} practical={practical} part="1" stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : !whole ? (
        <div className="quiz farm">
          <h2>අකුරු පිළිවෙළට තිත් යා කරන්න</h2>
          <Message round={round} />
          <div className="keys">{SPOTS.map(([letter]) => <button key={letter} onClick={() => tap(letter)}>{letter}</button>)}</div>
        </div>
      ) : !angle ? (
        <div className="quiz farm">
          <h2>රූපයට නමක් දෙන්න</h2>
          <Message round={round} />
          <input className="naming" value={name} maxLength={20} placeholder="නම" aria-label="රූපයේ නම" onChange={(e) => setName(e.target.value)} />
          <button className="main" onClick={next}>කෝණ හොයමු</button>
        </div>
      ) : (
        <div className="quiz farm letters" key={at}>
          <p className="step">කෝණය {at + 1}/{DANCER_ANGLES.length}</p>
          <h2>{hat(angle.letters)}{angle.reflex ? ' පරාවර්ත' : ''} අයිති මොන වර්ගයටද?</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : <Ask options={NAMES} right={kind!.name} hint={KIND_HINT} praise={`හරි! ${kind!.name}ක්`} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
