import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { DOOR_OPEN, DOORS, TIMES } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const TurnScene = lazy(() => import('./TurnScene'))
const CHANGES = ['වෙනස් වෙනවා', 'වෙනස් වෙන්නේ නැහැ']
const TURNS = {
  clock: {
    start: 'නිල් පාට පැය කටුව ඇඟිල්ලෙන් කරකවන්න',
    asks: [
      { text: 'ඔරලෝසුවේ කටු යන දිශාවට කරකැවෙනවාට කියන්නේ මොකක්ද?', options: ['දක්ෂිණාවර්ත', 'වාමාවර්ත'], right: 'දක්ෂිණාවර්ත', hint: 'වාමාවර්ත කියන්නේ කටු වලට විරුද්ධ දිශාව', praise: 'හරි! කටු කැරකෙන්නේ දක්ෂිණාවර්තව' },
      { text: 'කටු කැරකෙද්දී, කටු දෙක අතර කෝණය මොකද වෙන්නේ?', options: CHANGES, right: CHANGES[0], hint: '2.00ට සහ 4.00ට කෝණ දෙක මතක් කරගන්න', praise: 'හරි! බාහුවක් කැරකිලා කෝණය වෙනස් වෙනවා නම්, ඒ ගතික ස්වභාවය' },
    ],
  },
  door: {
    start: 'දොර අල්ලලා ඇඟිල්ලෙන් අරින්න',
    asks: [
      { text: 'දොර අරිද්දී කෝණය මොකද වෙන්නේ?', options: CHANGES, right: CHANGES[0], hint: 'යන්තමින් ඇරපු වෙලාවයි, සම්පූර්ණයෙන් ඇරපු වෙලාවයි සසඳන්න', praise: 'හරි! මේක ගතික ස්වභාවය' },
      { text: 'මේසයේ මුල්ලක කෝණය මොකද වෙන්නේ?', options: CHANGES, right: CHANGES[1], hint: 'මේසයේ මුල්ල කැරකෙන්නේ නැහැනේ', praise: 'හරි! කෝණය වෙනස් වෙන්නේ නැත්නම්, ඒ ස්ථිතික ස්වභාවය' },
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
      if (value !== hour) return round.slip(`දැන් පැය කටුව තියෙන්නේ ${value} ළඟ. ඒක ${hour} ළඟට ගන්න`)
      round.hit(`හරි! ${text}. කටු දෙක අතර කෝණය පාටින් බලන්න`, 2, button)
    } else {
      const { test, low, high } = DOORS[at]
      if (!test(value)) return round.slip(high && value > 40 ? high : low)
      round.hit('හරි! දොරේ දාරයයි, උළුවස්සේ දාරයයි අතර කෝණය බලන්න', 2, button)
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
    <Practical label={clock ? 'ඔරලෝසුව' : 'දොර'} page={clock ? 73 : '74-77'} onExit={onExit} scene={<TurnScene key={kind} kind={kind} value={value} mark={right || !!ask || !clock} closed={round.done} onTurn={right || ask ? undefined : turn} />}>
      {round.done ? (
        <Result title={clock ? 'ඔරලෝසුව දිනුවා!' : 'දොර දිනුවා!'} practical={practical} part={part} stars={round.stars} nextLabel="ඊළඟට දොර" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">ප්‍රශ්න {at + 1}/{total}</p>
          <h2>{ask ? ask.text : clock ? `⏰ වේලාව ${TIMES[at].text} කරන්න` : `🚪 ${DOORS[at].text}`}</h2>
          <Message round={round} />
          {right ? <Next last={at + 1 === total} onClick={next} /> : ask ? <Ask {...ask} round={round} onRight={() => setRight(true)} /> : (
            <div className="nudge">
              <button aria-label="ආපස්සට" onClick={() => nudge(-1)}>{clock ? '↺' : '−'}</button>
              <button className="main" onClick={(e) => check(e.currentTarget)}>හරිද බලමු</button>
              <button aria-label="ඉස්සරහට" onClick={() => nudge(1)}>{clock ? '↻' : '+'}</button>
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
