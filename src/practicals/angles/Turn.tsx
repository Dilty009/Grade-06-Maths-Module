import { L } from '../../lang'
import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { DOOR_OPEN, DOORS, TIMES } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const TurnScene = lazy(() => import('./TurnScene'))
const CHANGES = [L('වෙනස් වෙනවා', 'It changes'), L('වෙනස් වෙන්නේ නැහැ', 'It does not change')]
const TURNS = {
  clock: {
    start: L('නිල් පාට පැය කටුව ඇඟිල්ලෙන් කරකවන්න', 'Turn the blue hour hand with your finger'),
    asks: [
      { text: L('ඔරලෝසුවේ කටු යන දිශාවට කරකැවෙනවාට කියන්නේ මොකක්ද?', 'What do you call a rotation in the direction the hands of a clock move?'), options: [L('දක්ෂිණාවර්ත', 'Clockwise'), L('වාමාවර්ත', 'Anti-clockwise')], right: L('දක්ෂිණාවර්ත', 'Clockwise'), hint: L('වාමාවර්ත කියන්නේ කටු වලට විරුද්ධ දිශාව', 'Anti-clockwise is the opposite direction to the hands'), praise: L('හරි! කටු කැරකෙන්නේ දක්ෂිණාවර්තව', 'Correct! The hands rotate clockwise') },
      { text: L('කටු කැරකෙද්දී, කටු දෙක අතර කෝණය මොකද වෙන්නේ?', 'When the hands rotate, what happens to the angle between them?'), options: CHANGES, right: CHANGES[0], hint: L('2.00ට සහ 4.00ට කෝණ දෙක මතක් කරගන්න', 'Remember the two angles at 2.00 and at 4.00'), praise: L('හරි! බාහුවක් කැරකිලා කෝණය වෙනස් වෙනවා නම්, ඒ ගතික ස්වභාවය', 'Correct! If an angle changes because an arm rotates, it is called the dynamic nature of an angle') },
    ],
  },
  door: {
    start: L('දොර අල්ලලා ඇඟිල්ලෙන් අරින්න', 'Hold the door and open it with your finger'),
    asks: [
      { text: L('දොර අරිද්දී කෝණය මොකද වෙන්නේ?', 'When the door opens, what happens to the angle?'), options: CHANGES, right: CHANGES[0], hint: L('යන්තමින් ඇරපු වෙලාවයි, සම්පූර්ණයෙන් ඇරපු වෙලාවයි සසඳන්න', 'Compare when it was slightly opened and when it was completely opened'), praise: L('හරි! මේක ගතික ස්වභාවය', 'Correct! This is the dynamic nature of an angle') },
      { text: L('මේසයේ මුල්ලක කෝණය මොකද වෙන්නේ?', 'What happens to the angle at an edge of the table?'), options: CHANGES, right: CHANGES[1], hint: L('මේසයේ මුල්ල කැරකෙන්නේ නැහැනේ', 'The edges of the table do not rotate'), praise: L('හරි! කෝණය වෙනස් වෙන්නේ නැත්නම්, ඒ ස්ථිතික ස්වභාවය', 'Correct! If an angle does not change, it is called the static nature of an angle') },
    ],
  },
}

/** Angles that open and close: the hands of a clock, and a door. */
export default function Turn({ kind, practical, onExit, onNext }: { kind: 'clock' | 'door' } & LevelProps) {
  const clock = kind === 'clock'
  const part = clock ? '1' : '2'
  const { start, asks } = TURNS[kind]
  const round = useRound(practical, part, start)
  const [at, setAt] = useState(0)
  const [value, setValue] = useState(clock ? 12 : 0)
  const [right, setRight] = useState(false)
  const goals = clock ? TIMES.length : DOORS.length
  const total = goals + asks.length
  const ask = at >= goals ? asks[at - goals] : undefined
  const turn = (next: number) => {
    if (next === value) return
    play('tap')
    setValue(next)
  }
  const check = (button: Element) => {
    if (clock) {
      const { hour, text } = TIMES[at]
      if (value !== hour) return round.slip(L(`දැන් පැය කටුව තියෙන්නේ ${value} ළඟ. ඒක ${hour} ළඟට ගන්න`, `Now the hour hand is at ${value}. Move it to ${hour}`))
      round.hit(L(`හරි! ${text}. කටු දෙක අතර කෝණය පාටින් බලන්න`, `Correct! ${text}. Look at the coloured angle between the two hands`), 2, button)
    } else {
      const { test, low, high } = DOORS[at]
      if (!test(value)) return round.slip(high && value > 40 ? high : low)
      round.hit(L('හරි! දොරේ දාරයයි, උළුවස්සේ දාරයයි අතර කෝණය බලන්න', 'Correct! Look at the angle between the edge of the door and the edge of the door frame'), 2, button)
    }
    setRight(true)
  }
  const next = () => {
    if (at + 1 === total) return round.finish()
    setAt(at + 1)
    setRight(false)
    round.say(' ')
  }
  const nudge = (by: number) => turn(clock ? ((value + by + 11) % 12) + 1 : Math.max(0, Math.min(DOOR_OPEN, value + by * 5)))
  return (
    <Practical label={clock ? L('ඔරලෝසුව', 'Clock') : L('දොර', 'Door')} page={clock ? 73 : '74-77'} onExit={onExit} scene={<TurnScene key={kind} kind={kind} value={value} mark={right || !!ask || !clock} closed={round.done} onTurn={right || ask ? undefined : turn} />}>
      {round.done ? (
        <Result title={clock ? L('ඔරලෝසුව දිනුවා!', 'You finished the clock!') : L('දොර දිනුවා!', 'You finished the door!')} practical={practical} part={part} stars={round.stars} nextLabel={L("ඊළඟට දොර", 'Next, the door')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{total}</>, <>Question {at + 1}/{total}</>)}</p>
          <h2>{ask ? ask.text : clock ? L(`⏰ වේලාව ${TIMES[at].text} කරන්න`, `⏰ Set the clock to ${TIMES[at].text}`) : `🚪 ${DOORS[at].text}`}</h2>
          <Message round={round} />
          {right ? <Next last={at + 1 === total} onClick={next} /> : ask ? <Ask {...ask} round={round} onRight={() => setRight(true)} /> : (
            <div className="nudge">
              <button aria-label={L("ආපස්සට", 'Back')} onClick={() => nudge(-1)}>{clock ? '↺' : '−'}</button>
              <button className="main" onClick={(e) => check(e.currentTarget)}>{L('හරිද බලමු', 'Check my answer')}</button>
              <button aria-label={L("ඉස්සරහට", 'Forward')} onClick={() => nudge(1)}>{clock ? '↻' : '+'}</button>
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
