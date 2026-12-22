import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { KINDS, kindOf, type Spot } from './angle'
import type { Check } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const CornerScene = lazy(() => import('./CornerScene'))
const LAY = 'කහ පාට කඩදාසි මුල්ල ඇදලා, කෝණයේ ශීර්ෂය උඩින් තියන්න'

/** Angles are measured with one or two right-angled corners of folded paper. */
export default function CornerCheck({ check, practical, onExit, onNext }: { check: Check } & LevelProps) {
  const { corners, angles } = check
  const [folds, setFolds] = useState<number | null>(check.fold ? 0 : null)
  const round = useRound(practical, check.id, check.fold ? 'රවුම් කඩදාසිය ඔබලා දෙකට නවන්න' : LAY)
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
    round.say(folds ? 'හරි! මේ මුල්ල ඍජු කෝණයක්. දැන් මේකෙන් කෝණ මනිමු' : 'ආයෙත් එක පාරක් දෙකට නවන්න')
  }
  const lay = () => {
    if (ready) return
    play('place')
    setLaid(laid + 1)
    round.say(laid + 1 < corners ? 'හරි! දැන් දෙවෙනි මුල්ලත් ඒක ළඟින් ම තියන්න' : 'දැන් හොඳට බලලා උත්තරේ තෝරන්න')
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
      label="කඩදාසි මුල්ල" page={check.page} onExit={onExit}
      scene={(
        <CornerScene
          key={check.id} angle={angle} corners={corners} laid={laid} folds={folds} held={held} colour={right ? KINDS[kindOf(angle.sweep)].colour : null}
          closed={round.done} onHold={setHeld} onLay={lay} onFold={fold}
        />
      )}
    >
      {round.done ? (
        <Result title={check.id === '1' ? 'කඩදාසි මුල්ල හැදුවා!' : `${KINDS[kindOf(angle.sweep)].name} හොයාගත්තා!`} practical={practical} part={check.id} stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : folds !== null ? (
        <div className="quiz farm">
          <h2>ඍජුකෝණී මුල්ලක් හදමු</h2>
          <Message round={round} />
          {folds > 1 ? <Next last={false} onClick={() => { setFolds(null); round.say(LAY) }} /> : <button className="main" onClick={fold}>නවන්න</button>}
        </div>
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">කෝණය {at + 1}/{angles.length}</p>
          <h2>මේ කෝණය කොහොමද?</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : ready ? (
            <Ask
              wide options={check.options} right={check.options[check.answer(angle.sweep)]} round={round} onRight={() => setRight(true)}
              hint="කඩදාසියේ දාරයි, කෝණයේ අනිත් බාහුවයි සසඳන්න" praise={last ? `හරි! ${check.lesson}` : 'හරි!'}
            />
          ) : <button className="main" onClick={lay}>මුල්ල තියන්න</button>}
        </div>
      )}
    </Practical>
  )
}
