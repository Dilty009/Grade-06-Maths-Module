import { an, L } from '../../lang'
import { lazy, useState } from 'react'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { KIND_LIST, KINDS, kindOf } from './angle'
import type { HUNTS } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const ThingsScene = lazy(() => import('./ThingsScene'))
const NAMES = KIND_LIST.map((k) => KINDS[k].name)
export const KIND_HINT = L('කෝණය, ඍජු කෝණයක් සමඟ සසඳන්න. එය ඊට අඩු ද, වැඩි ද? සරල කෝණයකට වඩා වැඩි ද?', 'Imagine a right angle on top of it. Is this lesser or greater? Is it greater than a straight angle?')

/** Which kind of angle is hidden in a thing we see every day? */
export default function Things({ hunt, practical, onExit, onNext }: { hunt: (typeof HUNTS)[number] } & LevelProps) {
  const round = useRound(practical, hunt.id, L('කහ පාටින් ලකුණු කර ඇති කෝණය බලන්න', 'Look at the angle marked in yellow'))
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(false)
  const thing = hunt.things[at]
  const kind = KINDS[kindOf(thing.angle.sweep)]
  const last = at + 1 === hunt.things.length
  return (
    <Practical label={L("අප අවට ඇති කෝණ", 'Angles around us')} page={hunt.page} onExit={onExit} scene={<ThingsScene key={hunt.id} thing={thing} colour={right ? kind.colour : null} closed={round.done} />}>
      {round.done ? (
        <Result title={L("කෝණ සොයා ගෙන ඇත!", 'You found the angles!')} practical={practical} part={hunt.id} stars={round.stars} nextLabel={L("තවත් දේවල්", 'More things')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{at + 1}/{hunt.things.length}</p>
          <h2>{L(<>{thing.text}: ලකුණු කර ඇති කෝණය අයත් වන වර්ගය කුමක් ද?</>, <>{thing.text}: which type of angle is this?</>)}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setRight(false); round.say(' ') }} />
            : <Ask options={NAMES} right={kind.name} hint={KIND_HINT} praise={L(`නිවැරදියි! එය ${kind.name}කි`, `Correct! It is ${an(kind.name)}`)} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
