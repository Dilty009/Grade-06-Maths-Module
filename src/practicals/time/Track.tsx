import { lazy, useEffect, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'
import { at as clockAt, digital } from './clock'
import type { Run } from './TrackScene'

const TrackScene = lazy(() => import('./TrackScene'))
/** The stopwatch of the game runs this much faster than a real one. */
const FAST = 8
const LATE = 6
/** p. 122. The times are ours: in the book the children measure their own. */
const RUNS = [
  { name: 'සාමාන්‍ය වේගයෙන් ඇවිදිනවා', seconds: 80, pace: 7, from: clockAt(8, 0) },
  { name: 'සාමාන්‍ය වේගයෙන් දුවනවා', seconds: 44, pace: 12, from: clockAt(8, 5) },
  { name: 'උපරිම වේගයෙන් දුවනවා', seconds: 24, pace: 19, from: clockAt(8, 10) },
]
type Phase = 'ready' | 'running' | 'timed' | 'found'

/** p. 121: walking and running the same distance with a stopwatch. */
export default function Track({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '2', 'ඔයා වේලාව මනින්න. "යමු" ඔබලා, යාළුවා අවසන් ඉර පහු කරද්දී ම "නවත්තන්න" ඔබන්න')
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
      round.slip('ඔරලෝසුව නැවැත්තුවේ නැහැ. ආයේ උත්සාහ කරමු')
    }, 60)
    return () => clearInterval(timer)
  })
  const go = () => {
    play('horn')
    setShown(0)
    setRun({ seconds: now!.seconds / FAST, began: performance.now(), pace: now!.pace })
    setPhase('running')
    round.say('අවසන් ඉර දිහා බලන් ඉන්න…')
  }
  const stop = (button: Element) => {
    const gone = Math.round(((performance.now() - run!.began) / 1000) * FAST)
    if (gone < now!.seconds - LATE / 2 || gone > now!.seconds + LATE * 1.5) {
      setPhase('ready')
      setRun(null)
      setShown(0)
      return round.slip(gone < now!.seconds ? 'කලින් වැඩියි! යාළුවා තාම අවසන් ඉරට ආවේ නැහැ' : 'පරක්කු වැඩියි! ඉර පහු කරද්දී ම ඔබන්න')
    }
    setShown(gone)
    setTimes([...times, gone])
    setPhase('timed')
    round.hit('හරි වෙලාවට! දැන් ගත වූ කාලය හොයමු', 1, button)
  }
  const elapsed = times[at]
  const next = () => {
    setAt(at + 1)
    setPhase('ready')
    setRun(null)
    setShown(0)
    round.say(at + 1 < RUNS.length ? 'ලෑස්තිද? "යමු" ඔබන්න' : ' ')
  }
  const more = times[0] - times[2]
  const from = now ? digital(now.from, true) : ''
  const to = now ? digital(now.from + shown, true) : ''
  return (
    <Practical label="අපි ඇවිදිමු, අපි දුවමු" page="121-122" onExit={onExit} scene={<TrackScene key="track" run={run} screen={now ? to : `${times[0]} − ${times[2]}`} closed={round.done} />}>
      {round.done ? (
        <Result title="මීටර් 100 මැනලා ඉවරයි!" practical={practical} part="2" stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : now ? (
        <div className="quiz farm" key={at}>
          <p className="step">මීටර් 100 · {at + 1}/{RUNS.length}</p>
          <h2>{now.name}</h2>
          <p className="split">{from} → {phase === 'ready' ? '…' : <b>{to}</b>}</p>
          <Message round={round} />
          {phase === 'ready' && <button className="main" onClick={go}>යමු!</button>}
          {phase === 'running' && <button className="main" onClick={(e) => stop(e.currentTarget)}>නවත්තන්න!</button>}
          {phase === 'timed' && (
            <Pad
              before="ගත වූ කාලය තත්පර" onEnter={(n, button) => {
                if (n !== elapsed) return round.slip('අවසන් වේලාවෙන් ආරම්භක වේලාව අඩු කරන්න. මිනිත්තු 1ක් තත්පර 60යි')
                round.hit(`හරි! තත්පර ${elapsed}ක් ගත වුණා`, 2, button)
                setPhase('found')
              }}
            />
          )}
          {phase === 'found' && <Next last={false} onClick={next} />}
        </div>
      ) : (
        <div className="quiz farm" key={heart ? 'heart' : 'more'}>
          <h2>{heart ? 'දුවද්දී හද ගැස්මට මොකද වෙන්නේ?' : 'උපරිම වේගයෙන් දුවනවාට වඩා ඇවිදින්න තත්පර කීයක් වැඩිපුර ගියාද?'}</h2>
          <Message round={round} />
          {phase === 'found' ? <Next last onClick={round.finish} /> : heart ? (
            <Ask wide options={['වේගවත් වෙනවා', 'හෙමින් වෙනවා']} right="වේගවත් වෙනවා" hint="ඔයා ම තැනින් උඩ පැනලා, පපුවට අත තියලා බලන්න" praise="හරි! ඇඟට වැඩිපුර ලේ ඕන නිසා හදවත වේගයෙන් වැඩ කරනවා" round={round} onRight={() => setPhase('found')} />
          ) : (
            <Pad
              before={`${times[0]} − ${times[2]} =`} onEnter={(n, button) => {
                if (n !== more) return round.slip('ඇවිදපු කාලයෙන් දිව්ව කාලය අඩු කරන්න')
                round.hit(`හරි! තත්පර ${more}ක් වැඩියි`, 2, button)
                setHeart(true)
              }}
            />
          )}
        </div>
      )}
    </Practical>
  )
}
