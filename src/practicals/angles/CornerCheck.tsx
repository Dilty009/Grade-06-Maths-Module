import { L } from '../../lang'
import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { KINDS, kindOf, type Spot } from './angle'
import type { Check } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const CornerScene = lazy(() => import('./CornerScene'))
const LAY = L('කහ පාට කඩදාසි මුල්ල ඇදලා, කෝණයේ ශීර්ෂය උඩින් තියන්න', 'Drag the yellow paper corner onto the vertex of the angle')

/** Angles are measured with one or two right-angled corners of folded paper. */
export default function CornerCheck({ check, practical, onExit, onNext }: { check: Check } & LevelProps) {
  const { corners, angles } = check
  const [folds, setFolds] = useState<number | null>(check.fold ? 0 : null)
  const round = useRound(practical, check.id, check.fold ? L('රවුම් කඩදාසිය ඔබලා දෙකට නවන්න', 'Tap the round paper to fold it in two') : LAY)
  const [at, setAt] = useState(0)
  const [laid, setLaid] = useState(0)
  const [held, setHeld] = useState<Spot | null>(null)
  const [right, setRight] = useState(false)
  const angle = angles[at]
  const ready = laid === corners
  const last = at + 1 === angles.length

  const fold = () => {
    if (folds === null || folds > 1) return
    play('whoosh')
    setFolds(folds + 1)
    round.say(folds ? L('හරි! මේ මුල්ල ඍජු කෝණයක්. දැන් මේකෙන් කෝණ මනිමු', 'Correct! This corner is a right angle. Now let us check angles with it') : L('ආයෙත් එක පාරක් දෙකට නවන්න', 'Fold it in two once more'))
  }
  const lay = () => {
    if (ready) return
    play('place')
    setLaid(laid + 1)
    round.say(laid + 1 < corners ? L('හරි! දැන් දෙවෙනි මුල්ලත් ඒක ළඟින් ම තියන්න', 'Correct! Now put the second corner right next to it') : L('දැන් හොඳට බලලා උත්තරේ තෝරන්න', 'Now look carefully and choose the answer'))
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setLaid(0)
    setRight(false)
    round.say(LAY)
  }
  return (
    <Practical
      label={L("කඩදාසි මුල්ල", 'The right angled corner')} page={check.page} onExit={onExit}
      scene={(
        <CornerScene
          key={check.id} angle={angle} corners={corners} laid={laid} folds={folds} held={held} colour={right ? KINDS[kindOf(angle.sweep)].colour : null}
          closed={round.done} onHold={setHeld} onLay={lay} onFold={fold}
        />
      )}
    >
      {round.done ? (
        <Result title={check.id === '1' ? L('කඩදාසි මුල්ල හැදුවා!', 'You made a right angled corner!') : L(`${KINDS[kindOf(angle.sweep)].name} හොයාගත්තා!`, `You found the ${KINDS[kindOf(angle.sweep)].name}!`)} practical={practical} part={check.id} stars={round.stars} nextLabel={L("ඊළඟ එකට", 'Next one')} onNext={onNext} onExit={onExit} />
      ) : folds !== null ? (
        <div className="quiz farm">
          <h2>{L('ඍජුකෝණී මුල්ලක් හදමු', 'Let us make a right angled corner')}</h2>
          <Message round={round} />
          {folds > 1 ? <Next last={false} onClick={() => { setFolds(null); round.say(LAY) }} /> : <button className="main" onClick={fold}>{L('නවන්න', 'Fold')}</button>}
        </div>
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>කෝණය {at + 1}/{angles.length}</>, <>Angle {at + 1}/{angles.length}</>)}</p>
          <h2>{L('මේ කෝණය කොහොමද?', 'What can you say about this angle?')}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : ready ? (
            <Ask
              wide options={check.options} right={check.options[check.answer(angle.sweep)]} round={round} onRight={() => setRight(true)}
              hint={L("කඩදාසියේ දාරයි, කෝණයේ අනිත් බාහුවයි සසඳන්න", 'Compare the edge of the paper with the other arm of the angle')} praise={last ? L(`හරි! ${check.lesson}`, `Correct! ${check.lesson}`) : L('හරි!', 'Correct!')}
            />
          ) : <button className="main" onClick={lay}>{L('මුල්ල තියන්න', 'Put the corner')}</button>}
        </div>
      )}
    </Practical>
  )
}
