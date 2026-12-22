import { lazy, useState } from 'react'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { KIND_LIST, KINDS, kindOf } from './angle'
import type { HUNTS } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const ThingsScene = lazy(() => import('./ThingsScene'))
const NAMES = KIND_LIST.map((k) => KINDS[k].name)
export const KIND_HINT = 'ඍජු කෝණයක් හිතින් උඩ තියලා බලන්න. ඊට අඩුද, වැඩිද? සරල කෝණයකට වඩා වැඩිද?'

/** Which kind of angle is hidden in a thing we see every day? */
export default function Things({ hunt, practical, onExit, onNext }: { hunt: (typeof HUNTS)[number] } & LevelProps) {
  const round = useRound(practical, hunt.id, 'කහ පාටින් ලකුණු කරපු කෝණය බලන්න')
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(false)
  const thing = hunt.things[at]
  const kind = KINDS[kindOf(thing.angle.sweep)]
  const last = at + 1 === hunt.things.length
  return (
    <Practical label="වටේ තියෙන කෝණ" page={hunt.page} onExit={onExit} scene={<ThingsScene key={hunt.id} thing={thing} colour={right ? kind.colour : null} closed={round.done} />}>
      {round.done ? (
        <Result title="කෝණ හොයාගත්තා!" practical={practical} part={hunt.id} stars={round.stars} nextLabel="තව දේවල්" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{at + 1}/{hunt.things.length}</p>
          <h2>{thing.text}: මේ මොන වර්ගයේ කෝණයක්ද?</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setRight(false); round.say(' ') }} />
            : <Ask options={NAMES} right={kind.name} hint={KIND_HINT} praise={`හරි! ඒක ${kind.name}ක්`} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
