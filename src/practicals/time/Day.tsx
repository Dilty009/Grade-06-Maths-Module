import { L } from '../../lang'
import { lazy, useEffect, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useWorld } from '../../three/world'
import { learnt } from '../guide'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'
import { dragged, HALF_DAYS, nudged, SUNS } from './clock'
import HoldButton from './HoldButton'
import { isRight } from '../question'

const DayScene = lazy(() => import('./DayScene'))
const DAY = 86400
/** So close, the place in the sky is right. */
const NEAR = 1500
const TOTAL = SUNS.length + HALF_DAYS.length

/** The sun is moved across the sky to find morning, noon, evening and midnight. */
export default function Day({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', ' ')
  const [at, setAt] = useState(0)
  const [time, setTime] = useState(0)
  const [right, setRight] = useState(false)
  /** The sun has been moved for this question. */
  const [moved, setMoved] = useState(false)
  useEffect(() => () => useWorld.setState({ dusk: null }), [])
  const sun = SUNS[at] as (typeof SUNS)[number] | undefined
  const question = sun ? undefined : HALF_DAYS[at - SUNS.length]
  const step = question?.steps[0]
  const last = at + 1 === TOTAL
  const { h, m } = { h: Math.floor(time / 3600) % 24, m: Math.floor((time % 3600) / 60) }
  const screen = `${h % 12 || 12}.${String(m).padStart(2, '0')}`
  const move = (to: number) => {
    if (to === time) return
    if (Math.floor(to / 3600) !== Math.floor(time / 3600)) play('tap')
    setMoved(true)
    setTime(to)
  }
  const check = (button: Element) => {
    const gap = Math.abs(time - sun!.time)
    // Nearly there is not a mistake: only the last minutes are missing.
    if (sun!.exact && gap && gap <= NEAR) return round.say(time < sun!.time ? L(`වේලාවට ඉතා ළං වී ඇත! දැන් වේලාව ${screen} වේ. තවත් + ඔබන්න`, `Very close! Now it is ${screen}. Press + a little more`) : L(`වේලාවට ඉතා ළං වී ඇත! දැන් වේලාව ${screen} වේ. තවත් − ඔබන්න`, `Very close! Now it is ${screen}. Press − a little more`))
    if (gap > NEAR) return round.slip(time < sun!.time ? L('තවත් ඉදිරියට ගෙන යන්න', 'Move it further on') : L('මඳක් වැඩි ය. ආපස්සට ගෙන එන්න', 'A little too far. Move it back'))
    learnt('sun')
    setTime(sun!.time)
    round.hit(L(`නිවැරදියි! ${sun!.said}`, `Correct! ${sun!.said}`), 2, button)
    setRight(true)
  }
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRight(false)
    setMoved(false)
    round.say(' ')
    // By day again for the questions.
    if (at + 1 === SUNS.length) setTime(DAY * 0.375)
  }
  return (
    <Practical label={L("හිරු සහ සඳ", 'The sun and the moon')} page="111-114" onExit={onExit} guide={sun && !right ? { id: at, kind: 'sun' } : null} scene={<DayScene key="day" time={time} screen={screen} closed={round.done} onTurn={sun && !right ? (to) => move(dragged(to)) : undefined} />}>
      {round.done ? (
        <Result title={L("දවසේ වරු දෙක හඳුනා ගෙන ඇත!", 'You found the two periods of the day!')} practical={practical} part="1" stars={round.stars} nextLabel={L("මීළඟට පැය 24 ඔරලෝසුව", 'Next, the 24 - hour clock')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm gauge" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{TOTAL}</>, <>Question {at + 1}/{TOTAL}</>)}</p>
          <h2>{sun ? sun.text : question!.text}</h2>
          {sun && <p className="typed">{h < 12 ? L('පෙ.ව.', 'a.m.') : L('ප.ව.', 'p.m.')} <b>{screen}</b></p>}
          <Message round={round} todo={!sun || right ? undefined : !moved ? L('මේසය මත ඇඟිල්ල දෙපසට ගෙන ගොස්, හිරු ගමන් කරවන්න', 'Slide your finger across the table to move the sun') : L('මිනිත්තුව බැගින් ගෙන යාමට − හෝ + ඔබන්න. වේලාව නිවැරදි නම්, පරීක්ෂා කරන්න', 'Press − or + to go minute by minute. When the time is right, check it')} />
          {right ? <Next last={last} onClick={next} /> : sun ? (
            <div className="nudge">
              <HoldButton label={L("ආපස්සට", 'Back')} onStep={(big) => move(nudged(time, -1, big))}>−</HoldButton>
              <button className={moved ? 'main' : 'main early'} onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>
              <HoldButton label={L("ඉදිරියට", 'Forward')} onStep={(big) => move(nudged(time, 1, big))}>+</HoldButton>
            </div>
          ) : step!.options ? <Ask wide options={step!.options} right={step!.right!} hint={step!.hint} praise={step!.praise} round={round} onRight={() => setRight(true)} />
            : <Pad before={step!.before} after={step!.after} onEnter={(n, button) => { if (!isRight(step!, n)) return round.slip(step!.hint); round.hit(step!.praise, 2, button); setRight(true) }} />}
        </div>
      )}
    </Practical>
  )
}
