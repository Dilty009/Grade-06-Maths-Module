import { an, L } from '../../lang'
import { lazy, useEffect, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { learnt } from '../guide'
import Practical from '../Practical'
import { along, bearing, distance, KIND_LIST, KINDS, turnOf, type Kind } from './angle'
import { ANGLES_WANTED, sectorsOf, TAPES } from './figures'
import { Message, Next, useRound, type LevelProps } from '../round'

const TapeScene = lazy(() => import('./TapeScene'))
const SECTORS = sectorsOf(TAPES)
const MINUTES = 10

/** Every angle between the tapes is painted in the colour of its kind. */
export default function Tape({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', ' ')
  const [kind, setKind] = useState<Kind>('acute')
  const [painted, setPainted] = useState<number[]>([])
  const [left, setLeft] = useState(MINUTES * 60)
  const full = painted.length >= ANGLES_WANTED
  const running = !full && left > 0
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(timer)
  }, [running])

  const paint = (i: number) => {
    if (full || painted.includes(i)) return
    const { kind: real } = SECTORS[i]
    if (real !== kind) return round.slip(L(`එය ${KINDS[kind].name}ක් නොවේ. නැවත බලන්න`, `That is not ${an(KINDS[kind].name)}. Look again`))
    learnt('tape')
    setPainted([...painted, i])
    if (painted.length + 1 === ANGLES_WANTED) return round.hit(L(`ඉතා හොඳයි! කෝණ ${ANGLES_WANTED} ම පාට කර ඇත`, `Excellent! You coloured all ${ANGLES_WANTED} angles`))
    play('found')
    round.say(L(`නිවැරදියි! තවත් ${ANGLES_WANTED - painted.length - 1}ක් ඇත`, `Correct! ${ANGLES_WANTED - painted.length - 1} more`))
  }
  const marks = useMemo(() => painted.map((i) => ({ ...SECTORS[i], colour: KINDS[SECTORS[i].kind].colour, r: 0.5 })), [painted])
  const waiting = SECTORS.findIndex((s, i) => s.kind === kind && !painted.includes(i))
  return (
    <Practical
      label={L("පටි ක්‍රීඩාව", 'The masking tape game')} page={87} onExit={onExit} guide={full || waiting < 0 ? null : { id: `${kind} ${painted.length}`, kind: 'tape', times: 1, once: true }}
      scene={(
        <TapeScene
          key="tape" marks={marks} tip={full || waiting < 0 ? undefined : along(SECTORS[waiting].at, SECTORS[waiting].from + SECTORS[waiting].sweep / 2, 0.45)} closed={round.done}
          onTouch={(phase, at) => {
            if (phase !== 'down') return
            const near = Math.min(...SECTORS.map((s) => distance(s.at, at)))
            if (near > 1.1 || near < 0.05) return
            const i = SECTORS.findIndex((s) => distance(s.at, at) < near + 0.001 && turnOf(bearing(s.at, at) - s.from) < s.sweep)
            if (i >= 0) paint(i)
          }}
        />
      )}
    >
      {round.done ? (
        <Result title={L("පටි සිතුවම නිම කර ඇත!", 'The tape picture is finished!')} practical={practical} part="1" stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <p className="step">{L(<>කෝණ {painted.length}/{ANGLES_WANTED} · {left ? `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'ලැබුණු කාලය අවසන් ය. එහෙත් දිගට ම කරන්න'}</>, <>Angles {painted.length}/{ANGLES_WANTED} · {left ? `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time is up, but keep going'}</>)}</p>
          <Message round={round} todo={full ? undefined : waiting < 0 ? L('මෙම වර්ගයේ කෝණ සියල්ල පාට කර ඇත. වෙනත් පාටක් තෝරන්න', 'All angles of this type are coloured. Choose another colour') : L(`පටි හමු වන ස්ථානයක ඇති ${KINDS[kind].name}ක් ඔබන්න`, `Tap ${an(KINDS[kind].name)} where the tapes meet`)} />
          {full ? <Next last onClick={round.finish} /> : (
            <div className="paints">
              {KIND_LIST.map((k) => <button key={k} aria-pressed={kind === k} style={{ '--paint': KINDS[k].colour } as React.CSSProperties} onClick={() => { play('tap'); setKind(k) }}>{KINDS[k].name}</button>)}
            </div>
          )}
          {!full && <div className="keys"><button disabled={waiting < 0} onClick={() => paint(waiting)}>{L('මෙම වර්ගයේ මීළඟ කෝණය', 'The next angle of this type')}</button></div>}
        </div>
      )}
    </Practical>
  )
}
