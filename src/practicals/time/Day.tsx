import { L } from '../../lang'
import { lazy, useEffect, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useWorld } from '../../three/world'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'
import { HALF_DAYS, SUNS } from './clock'
import { isRight } from '../question'

const DayScene = lazy(() => import('./DayScene'))
const DAY = 86400
const STEP = 600
/** A finger cannot be more exact than this. */
const NEAR = 1500
const TOTAL = SUNS.length + HALF_DAYS.length

/** The sun is moved across the sky to find morning, noon, evening and midnight. */
export default function Day({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', L('ඇඟිල්ල වමේ ඉඳන් දකුණට ඇදලා ඉර ගෙනියන්න', 'Slide your finger from left to right to move the sun'))
  const [at, setAt] = useState(0)
  const [time, setTime] = useState(0)
  const [right, setRight] = useState(false)
  useEffect(() => () => useWorld.setState({ dusk: null }), [])
  const sun = SUNS[at] as (typeof SUNS)[number] | undefined
  const question = sun ? undefined : HALF_DAYS[at - SUNS.length]
  const step = question?.steps[0]
  const last = at + 1 === TOTAL
  const { h, m } = { h: Math.floor(time / 3600) % 24, m: Math.floor((time % 3600) / 60) }
  const screen = `${h % 12 || 12}.${String(m).padStart(2, '0')}`
  const move = (next: number) => {
    const to = Math.max(0, Math.min(DAY, Math.round(next / STEP) * STEP))
    if (to === time) return
    if (Math.floor(to / 3600) !== Math.floor(time / 3600)) play('tap')
    setTime(to)
  }
  const check = (button: Element) => {
    if (Math.abs(time - sun!.time) > NEAR) return round.slip(time < sun!.time ? L('තව ඉස්සරහට ගෙනියන්න ඕන', 'Move it further on') : L('ටිකක් වැඩියි. ආපස්සට ගන්න', 'A little too far. Move it back'))
    setTime(sun!.time)
    round.hit(L(`හරි! ${sun!.said}`, `Correct! ${sun!.said}`), 2, button)
    setRight(true)
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRight(false)
    round.say(' ')
    // By day again for the questions.
    if (at + 1 === SUNS.length) setTime(DAY * 0.375)
  }
  return (
    <Practical label={L("ඉර සහ හඳ", 'The sun and the moon')} page="111-114" onExit={onExit} scene={<DayScene key="day" time={time} screen={screen} closed={round.done} onTurn={sun && !right ? move : undefined} />}>
      {round.done ? (
        <Result title={L("දවසේ වරු දෙක හොයාගත්තා!", 'You found the two periods of the day!')} practical={practical} part="1" stars={round.stars} nextLabel={L("ඊළඟට පැය 24 ඔරලෝසුව", 'Next, the 24 - hour clock')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{TOTAL}</>, <>Question {at + 1}/{TOTAL}</>)}</p>
          <h2>{sun ? sun.text : question!.text}</h2>
          {sun && <p className="typed">{h < 12 ? L('පෙ.ව.', 'a.m.') : L('ප.ව.', 'p.m.')} <b>{screen}</b></p>}
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : sun ? (
            <div className="nudge">
              <button aria-label={L("ආපස්සට", 'Back')} onClick={() => move(time - STEP * 3)}>−</button>
              <button className="main" onClick={(e) => check(e.currentTarget)}>{L('හරිද බලමු', 'Check my answer')}</button>
              <button aria-label={L("ඉස්සරහට", 'Forward')} onClick={() => move(time + STEP * 3)}>+</button>
            </div>
          ) : step!.options ? <Ask wide options={step!.options} right={step!.right!} hint={step!.hint} praise={step!.praise} round={round} onRight={() => setRight(true)} />
            : <Pad before={step!.before} after={step!.after} onEnter={(n, button) => { if (!isRight(step!, n)) return round.slip(step!.hint); round.hit(step!.praise, 2, button); setRight(true) }} />}
        </div>
      )}
    </Practical>
  )
}
