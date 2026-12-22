import { lazy, useState } from 'react'
import Result from '../../screens/Result'
import Practical from '../Practical'
import Quiz from '../Quiz'
import { Message, Next, useRound, type LevelProps } from '../round'
import { CLINIC_LEVELS, CLINIC_ROUNDS, clinicHint, PEOPLE, signed } from './bmi'

const ClinicScene = lazy(() => import('./ClinicScene'))
const LABEL = 'සෞඛ්‍ය සායනය'

/** Question (i): each of the eight goes to its place on the number line. */
function Places({ practical, onExit, onNext }: LevelProps) {
  const [level] = CLINIC_LEVELS
  const round = useRound(practical, level.id, 'හරි තැන ඔබන්න. එතකොට එයා එතනට පනිනවා')
  const [placed, setPlaced] = useState(0)
  const now = PEOPLE[placed] as (typeof PEOPLE)[number] | undefined
  const put = (n: number) => {
    if (n !== now!.value) return round.slip(clinicHint(now!.value, n))
    round.hit(`හරි! ${now!.name} ඉන්නේ ${signed(n)} තැන`)
    setPlaced(placed + 1)
  }
  return (
    <Practical label={LABEL} page={level.page} onExit={onExit} scene={<ClinicScene key="places" placed={placed} onPick={now && !round.done ? put : undefined} />}>
      {round.done ? (
        <Result title="8 දෙනා ම තැන්වල!" practical={practical} part={level.id} stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          {now && <p className="step">{placed + 1}/{PEOPLE.length}</p>}
          <h2>{now ? <>{now.name} තියන්න ඕන කොතනද? <b className="split"><b>{signed(now.value)}</b></b></> : '8 දෙනා ම තැන්වල!'}</h2>
          <Message round={round} />
          {now ? <p className="note">බරයි උසයි දෙකෙන් හදන අගයකට BMI කියනවා. මෙතන 0 කියන්නේ සාමාන්‍ය අගය. A ඉඳන් H වෙනකල් ඉන්නේ පොතේ හිතලු ළමයි.</p>
            : <Next last onClick={round.finish} />}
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
      {...props} part={level.id} label={LABEL} page={level.page} start="සංඛ්‍යා රේඛාව බලලා උත්තර දෙන්න" title="සංඛ්‍යා රේඛාව කියෙව්වා!" nextLabel="ඊළඟ එකට"
      questions={CLINIC_ROUNDS.map((r) => r.question)}
      scene={({ at, solved, closed, chosen }) => <ClinicScene key="reading" placed={PEOPLE.length} lit={closed ? [] : solved ? CLINIC_ROUNDS[at].lit : chosen} />}
    />
  )
}

export default function Clinic({ index, ...props }: LevelProps & { index: number }) {
  return index === 0 ? <Places {...props} /> : <Reading {...props} />
}
