import { L } from '../../lang'
import { lazy, useState } from 'react'
import Result from '../../screens/Result'
import Practical from '../Practical'
import Quiz from '../Quiz'
import { Asking, Message, Next, useRound, type LevelProps } from '../round'
import { CLINIC_LEVELS, CLINIC_ROUNDS, clinicHint, PEOPLE, signed } from './bmi'

const ClinicScene = lazy(() => import('./ClinicScene'))
const LABEL = L('සෞඛ්‍ය සායනය', 'Health clinic')

/** Question (i): each of the eight goes to its place on the number line. */
function Places({ practical, onExit, onNext }: LevelProps) {
  const [level] = CLINIC_LEVELS
  const round = useRound(practical, level.id, L('හරි තැන ඔබන්න. එතකොට එයා එතනට පනිනවා', 'Tap the right place, and the student will jump there'))
  const [placed, setPlaced] = useState(0)
  const now = PEOPLE[placed] as (typeof PEOPLE)[number] | undefined
  const put = (n: number) => {
    // The next one was not asked for yet.
    if (round.praised) return
    if (n !== now!.value) return round.slip(clinicHint(now!.value, n))
    round.hit(L(`හරි! ${now!.name} ඉන්නේ ${signed(n)} තැන`, `Correct! ${now!.name} is at ${signed(n)}`))
    setPlaced(placed + 1)
  }
  return (
    <Practical label={LABEL} page={level.page} onExit={onExit} scene={<ClinicScene key="places" placed={placed} onPick={now && !round.done ? put : undefined} />}>
      {round.done ? (
        <Result title={L("8 දෙනා ම තැන්වල!", 'All 8 are in their places!')} practical={practical} part={level.id} stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <Asking of={Math.min(placed, PEOPLE.length - 1)} round={round}>
          {now && <p className="step">{placed + 1}/{PEOPLE.length}</p>}
          <h2>{now ? <>{L(<>{now.name} තියන්න ඕන කොතනද? <b className="split"><b>{signed(now.value)}</b></b></>, <>Where should {now.name} be? <b className="split"><b>{signed(now.value)}</b></b></>)}</> : L('8 දෙනා ම තැන්වල!', 'All 8 are in their places!')}</h2>
          <Message round={round} />
          {now ? <p className="note">{L('බරයි උසයි දෙකෙන් හදන අගයකට BMI කියනවා. මෙතන 0 කියන්නේ සාමාන්‍ය අගය. A ඉඳන් H වෙනකල් ඉන්නේ පොතේ හිතලු ළමයි.', 'BMI is a value worked out from weight and height. Here 0 is the standard value. A to H are the made-up students of the book.')}</p>
            : <Next last onClick={round.finish} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}

/** Questions (ii) to (vii), read off the line. */
function Reading(props: LevelProps) {
  const [, level] = CLINIC_LEVELS
  return (
    <Quiz
      {...props} part={level.id} label={LABEL} page={level.page} start={L("සංඛ්‍යා රේඛාව බලලා උත්තර දෙන්න", 'Look at the number line and answer')} title={L("සංඛ්‍යා රේඛාව කියෙව්වා!", 'You read the number line!')} nextLabel="Next"
      questions={CLINIC_ROUNDS.map((r) => r.question)}
      scene={({ at, solved, closed, chosen }) => <ClinicScene key="reading" placed={PEOPLE.length} lit={closed ? [] : solved ? CLINIC_ROUNDS[at].lit : chosen} />}
    />
  )
}

export default function Clinic({ index, ...props }: LevelProps & { index: number }) {
  return index === 0 ? <Places {...props} /> : <Reading {...props} />
}
