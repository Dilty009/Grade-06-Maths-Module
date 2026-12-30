import { L } from '../../lang'
import { lazy, useEffect, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Ask, Asking, Message, Next, useRound, type LevelProps } from '../round'
import { at as clockAt, digital } from './clock'
import type { Run } from './TrackScene'

const TrackScene = lazy(() => import('./TrackScene'))
/** The stopwatch of the game runs this much faster than a real one. */
const FAST = 8
const LATE = 6
/** p. 122. The times are ours: in the book the children measure their own. */
const RUNS = [
  { name: L('මිතුරා සාමාන්‍ය වේගයෙන් මීටර් 100ක් ඇවිදියි. ගත වන කාලය මනින්න', 'Walking at a normal walking speed'), seconds: 80, pace: 7, from: clockAt(8, 0) },
  { name: L('මිතුරා සාමාන්‍ය වේගයෙන් මීටර් 100ක් දුවයි. ගත වන කාලය මනින්න', 'Running at normal speed'), seconds: 44, pace: 12, from: clockAt(8, 5) },
  { name: L('මිතුරා උපරිම වේගයෙන් මීටර් 100ක් දුවයි. ගත වන කාලය මනින්න', 'Running at maximum speed'), seconds: 24, pace: 19, from: clockAt(8, 10) },
]
type Phase = 'ready' | 'running' | 'timed' | 'found'

/** p. 121: walking and running the same distance with a stopwatch. */
export default function Track({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '2', L('"ආරම්භ කරන්න" ඔබන්න. මිතුරා අවසන් ඉර පසු කරන මොහොතේ ම "Stop!" ඔබන්න', 'You measure the time. Tap "Go", and tap "Stop" just when your friend crosses the finish line'))
  const [at, setAt] = useState(0)
  const [phase, setPhase] = useState<Phase>('ready')
  const [run, setRun] = useState<Run | null>(null)
  const [shown, setShown] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const [heart, setHeart] = useState(false)
  const now = RUNS[at] as (typeof RUNS)[number] | undefined

  useEffect(() => {
    if (phase !== 'running' || !run) return
    const timer = setInterval(() => {
      const gone = Math.round(((performance.now() - run.began) / 1000) * FAST)
      setShown(gone)
      if (gone < run.seconds * FAST + 40) return
      // Nobody stopped the watch.
      setPhase('ready')
      setRun(null)
      round.slip(L('ඔරලෝසුව නවතා නැත. නැවත උත්සාහ කරමු', 'The stopwatch was not stopped. Let us try again'))
    }, 60)
    return () => clearInterval(timer)
  })
  const go = () => {
    play('horn')
    setShown(0)
    setRun({ seconds: now!.seconds / FAST, began: performance.now(), pace: now!.pace })
    setPhase('running')
    round.say(L('අවසන් ඉර දෙස බලා සිටින්න…', 'Keep looking at the finish line…'))
  }
  const stop = (button: Element) => {
    const gone = Math.round(((performance.now() - run!.began) / 1000) * FAST)
    if (gone < now!.seconds - LATE / 2 || gone > now!.seconds + LATE * 1.5) {
      setPhase('ready')
      setRun(null)
      setShown(0)
      return round.slip(gone < now!.seconds ? L('නියමිත වේලාවට කලින් ය! මිතුරා තවමත් අවසන් ඉරට පැමිණ නැත', 'Too early! Your friend has not reached the finish line yet') : L('ප්‍රමාද ය! මිතුරා ඉර පසු කරන මොහොතේ ම ඔබන්න', 'Too late! Tap just when your friend crosses the line'))
    }
    setShown(gone)
    setTimes([...times, gone])
    setPhase('timed')
    round.hit(L('නියමිත මොහොතේ ම ඔබා ඇත! දැන් ගත වූ කාලය සොයමු', 'Right on time! Now let us find the elapsed time'), 1, button)
  }
  const elapsed = times[at]
  const next = () => {
    setAt(at + 1)
    setPhase('ready')
    setRun(null)
    setShown(0)
    round.say(at + 1 < RUNS.length ? L('සූදානම් ද? "ආරම්භ කරන්න" ඔබන්න', 'Ready? Tap "Go"') : ' ')
  }
  const more = times[0] - times[2]
  const from = now ? digital(now.from, true) : ''
  const to = now ? digital(now.from + shown, true) : ''
  return (
    <Practical label={L("අපි ඇවිදිමු, අපි දුවමු", 'Let us walk, let us run')} page="121-122" onExit={onExit} scene={<TrackScene key="track" run={run} screen={now ? to : `${times[0]} − ${times[2]}`} closed={round.done} />}>
      {round.done ? (
        <Result title={L("මීටර් 100 සඳහා ගත වූ කාල මැන ඇත!", 'You measured 100 metres!')} practical={practical} part="2" stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : now ? (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>මීටර් 100 · {at + 1}/{RUNS.length}</>, <>100 metres · {at + 1}/{RUNS.length}</>)}</p>
          <h2>{now.name}</h2>
          <p className="split">{from} → {phase === 'ready' ? '…' : <b>{to}</b>}</p>
          <Message round={round} />
          {phase === 'ready' && <button className="main" onClick={go}>{L('ආරම්භ කරන්න', 'Go!')}</button>}
          {phase === 'running' && <button className="main" onClick={(e) => stop(e.currentTarget)}>Stop!</button>}
          {phase === 'timed' && (
            <Pad
              before={L("ගත වූ කාලය තත්පර", 'Time elapsed, in seconds')} onEnter={(n, button) => {
                if (n !== elapsed) return round.slip(L('අවසන් වේලාවෙන් ආරම්භක වේලාව අඩු කරන්න. මිනිත්තු 1ක් තත්පර 60කි', 'Subtract the time started from the time it ended. 1 minute is 60 seconds'))
                round.hit(L(`නිවැරදියි! ගත වූ කාලය තත්පර ${elapsed}කි`, `Correct! ${elapsed} seconds elapsed`), 2, button)
                setPhase('found')
              }}
            />
          )}
          {phase === 'found' && <Next last={false} onClick={next} />}
        </div>
      ) : (
        <div className="quiz farm" key="after">
          <Asking of={heart ? 'heart' : 'more'} round={round}>
          <h2>{heart ? L('දුවන විට ඔබේ හෘද ස්පන්දනයට කුමක් සිදු වේ ද?', 'What happens to your heart beat when you run?') : L('මීටර් 100ක් ඇවිදීමට, උපරිම වේගයෙන් දිවීමට වඩා තත්පර කීයක් වැඩිපුර ගත වී තිබේ ද?', 'How many more seconds did it take to walk than to run at maximum speed?')}</h2>
          <Message round={round} />
          {phase === 'found' ? <Next last onClick={round.finish} /> : heart ? (
            <Ask wide options={[L('වේගවත් වේ', 'It gets faster'), L('මන්දගාමී වේ', 'It gets slower')]} right={L("වේගවත් වේ", 'It gets faster')} hint={L("සිටින තැන ම කිහිප වරක් ඉහළට පැන, පපුවට අත තබා බලන්න", 'Jump up and down where you are, then put your hand on your chest')} praise={L("නිවැරදියි! ශරීරයට වැඩිපුර රුධිරය අවශ්‍ය බැවින් හදවත වේගයෙන් ක්‍රියා කරයි", 'Correct! Your body needs more blood, so the heart works faster')} round={round} onRight={() => setPhase('found')} />
          ) : (
            <Pad
              before={`${times[0]} − ${times[2]} =`} onEnter={(n, button) => {
                if (n !== more) return round.slip(L('ඇවිදීමට ගත වූ කාලයෙන් දිවීමට ගත වූ කාලය අඩු කරන්න', 'Subtract the running time from the walking time'))
                round.hit(L(`නිවැරදියි! තත්පර ${more}ක් වැඩිපුර ගත වී ඇත`, `Correct! ${more} seconds more`), 2, button)
                setHeart(true)
              }}
            />
          )}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
