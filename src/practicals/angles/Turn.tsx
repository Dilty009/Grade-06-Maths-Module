import { L } from '../../lang'
import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { learnt } from '../guide'
import Practical from '../Practical'
import { DOOR_OPEN, DOORS, TIMES } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const TurnScene = lazy(() => import('./TurnScene'))
const CHANGES = [L('වෙනස් වේ', 'It changes'), L('වෙනස් නොවේ', 'It does not change')]
const TURNS = {
  clock: {
    start: L('නිල් පාට පැය කටුව ඇඟිල්ලෙන් කරකවන්න', 'Turn the blue hour hand with your finger'),
    asks: [
      { text: L('ඔරලෝසුවේ කටු කරකැවෙන දිශාව හඳුන්වන නම කුමක් ද?', 'What do you call a rotation in the direction the hands of a clock move?'), options: [L('දක්ෂිණාවර්ත', 'Clockwise'), L('වාමාවර්ත', 'Anti-clockwise')], right: L('දක්ෂිණාවර්ත', 'Clockwise'), hint: L('වාමාවර්ත යනු ඔරලෝසුවේ කටු කරකැවෙන දිශාවට විරුද්ධ දිශාව යි', 'Anti-clockwise is the opposite direction to the hands'), praise: L('නිවැරදියි! ඔරලෝසුවේ කටු දක්ෂිණාවර්ත ව කරකැවේ', 'Correct! The hands rotate clockwise') },
      { text: L('ඔරලෝසුවේ කටු කරකැවෙන විට, කටු දෙක අතර කෝණයට කුමක් සිදු වේ ද?', 'When the hands rotate, what happens to the angle between them?'), options: CHANGES, right: CHANGES[0], hint: L('2.00ට සහ 4.00ට කටු දෙක අතර සෑදුණු කෝණ සිහිපත් කරන්න', 'Remember the two angles at 2.00 and at 4.00'), praise: L('නිවැරදියි! බාහුවක් කරකැවීම නිසා කෝණය වෙනස් වීම, කෝණයේ ගතික ස්වභාවය ලෙස හැඳින්වේ', 'Correct! If an angle changes because an arm rotates, it is called the dynamic nature of an angle') },
    ],
  },
  door: {
    start: L('ඇඟිල්ලෙන් දොර ඇද විවෘත කරන්න', 'Hold the door and open it with your finger'),
    asks: [
      { text: L('දොර විවෘත කරන විට, කෝණයට කුමක් සිදු වේ ද?', 'When the door opens, what happens to the angle?'), options: CHANGES, right: CHANGES[0], hint: L('දොර මඳක් විවෘත කළ විට සහ සම්පූර්ණයෙන් විවෘත කළ විට ලැබුණු කෝණ සසඳන්න', 'Compare when it was slightly opened and when it was completely opened'), praise: L('නිවැරදියි! මෙය කෝණයේ ගතික ස්වභාවය යි', 'Correct! This is the dynamic nature of an angle') },
      { text: L('මේසයේ මුල්ලක ඇති කෝණය වෙනස් වේ ද, නොවේ ද?', 'What happens to the angle at an edge of the table?'), options: CHANGES, right: CHANGES[1], hint: L('මේසයේ මුල්ලේ බාහු කරකැවෙන්නේ නැත', 'The edges of the table do not rotate'), praise: L('නිවැරදියි! කෝණය වෙනස් නොවීම, කෝණයේ ස්ථිතික ස්වභාවය ලෙස හැඳින්වේ', 'Correct! If an angle does not change, it is called the static nature of an angle') },
    ],
  },
}

/** Angles that open and close: the hands of a clock, and a door. */
export default function Turn({ kind, practical, onExit, onNext }: { kind: 'clock' | 'door' } & LevelProps) {
  const clock = kind === 'clock'
  const part = clock ? '1' : '2'
  const { start, asks } = TURNS[kind]
  const round = useRound(practical, part, ' ')
  /** It has been turned for this question. */
  const [moved, setMoved] = useState(false)
  const [at, setAt] = useState(0)
  const [value, setValue] = useState(clock ? 12 : 0)
  const [right, setRight] = useState(false)
  const goals = clock ? TIMES.length : DOORS.length
  const total = goals + asks.length
  const ask = at >= goals ? asks[at - goals] : undefined
  const turn = (next: number) => {
    if (next === value) return
    play('tap')
    setMoved(true)
    setValue(next)
  }
  const check = (button: Element) => {
    if (clock) {
      const { hour, text } = TIMES[at]
      if (value !== hour) return round.slip(L(`දැන් පැය කටුව ඇත්තේ ${value} අසල ය. එය ${hour} අසලට ගෙන යන්න`, `Now the hour hand is at ${value}. Move it to ${hour}`))
      round.hit(L(`නිවැරදියි! ${text}. කටු දෙක අතර පාට කර ඇති කෝණය බලන්න`, `Correct! ${text}. Look at the coloured angle between the two hands`), 2, button)
    } else {
      const { test, low, high } = DOORS[at]
      if (!test(value)) return round.slip(high && value > 40 ? high : low)
      round.hit(L('නිවැරදියි! දොරේ දාරය සහ උළුවස්සේ දාරය අතර ඇති කෝණය බලන්න', 'Correct! Look at the angle between the edge of the door and the edge of the door frame'), 2, button)
    }
    learnt(kind)
    setRight(true)
  }
  const next = () => {
    if (at + 1 === total) return round.finish()
    setAt(at + 1)
    setRight(false)
    setMoved(false)
    round.say(' ')
  }
  const nudge = (by: number) => turn(clock ? ((value + by + 11) % 12) + 1 : Math.max(0, Math.min(DOOR_OPEN, value + by * 5)))
  return (
    <Practical label={clock ? L('ඔරලෝසුව', 'Clock') : L('දොර', 'Door')} page={clock ? 73 : '74-77'} onExit={onExit} scene={<TurnScene key={kind} kind={kind} value={value} mark={right || !!ask || !clock} closed={round.done} onTurn={right || ask ? undefined : turn} />} guide={right || ask ? null : { id: at, kind }}>
      {round.done ? (
        <Result title={clock ? L('ඔරලෝසුවේ ක්‍රියාකාරකම නිම කර ඇත!', 'You finished the clock!') : L('දොරේ ක්‍රියාකාරකම නිම කර ඇත!', 'You finished the door!')} practical={practical} part={part} stars={round.stars} nextLabel={L("මීළඟට දොර", 'Next, the door')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{total}</>, <>Question {at + 1}/{total}</>)}</p>
          <h2>{ask ? ask.text : clock ? L(`⏰ පැය කටුව කරකවා, ${TIMES[at].text} වේලාව දක්වන්න`, `⏰ Set the clock to ${TIMES[at].text}`) : `🚪 ${DOORS[at].text}`}</h2>
          <Message round={round} todo={right || ask ? undefined : moved ? L('නිවැරදි නම්, පිළිතුර පරීක්ෂා කරන්න', 'When it is right, check your answer') : start} />
          {right ? <Next last={at + 1 === total} onClick={next} /> : ask ? <Ask {...ask} round={round} onRight={() => setRight(true)} /> : (
            <div className="nudge">
              <button aria-label={L("ආපස්සට", 'Back')} onClick={() => nudge(-1)}>{clock ? '↺' : '−'}</button>
              <button className={moved ? 'main' : 'main early'} onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>
              <button aria-label={L("ඉදිරියට", 'Forward')} onClick={() => nudge(1)}>{clock ? '↻' : '+'}</button>
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
