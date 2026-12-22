import { an, L } from '../../lang'
import { lazy, useEffect, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { bearing, distance, KIND_LIST, KINDS, turnOf, type Kind } from './angle'
import { ANGLES_WANTED, sectorsOf, TAPES } from './figures'
import { Message, Next, useRound, type LevelProps } from '../round'

const TapeScene = lazy(() => import('./TapeScene'))
const SECTORS = sectorsOf(TAPES)
const MINUTES = 10

/** Every angle between the tapes is painted in the colour of its kind. */
export default function Tape({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', L('පාටක් තෝරලා, පටි හමු වෙන තැනක ඒ වර්ගයේ කෝණයක් ඔබන්න', 'Choose a colour, and tap an angle of that type where the tapes meet'))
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
    if (real !== kind) return round.slip(L(`ඒක ${KINDS[kind].name}ක් නෙවෙයි. ආයේ බලන්න`, `That is not ${an(KINDS[kind].name)}. Look again`))
    setPainted([...painted, i])
    if (painted.length + 1 === ANGLES_WANTED) return round.hit(L(`නියමයි! කෝණ ${ANGLES_WANTED} ම පාට කළා`, `Excellent! You coloured all ${ANGLES_WANTED} angles`))
    play('found')
    round.say(L(`හරි! තව ${ANGLES_WANTED - painted.length - 1}ක්`, `Correct! ${ANGLES_WANTED - painted.length - 1} more`))
  }
  const marks = useMemo(() => painted.map((i) => ({ ...SECTORS[i], colour: KINDS[SECTORS[i].kind].colour, r: 0.5 })), [painted])
  const waiting = SECTORS.findIndex((s, i) => s.kind === kind && !painted.includes(i))
  return (
    <Practical
      label={L("පටි සෙල්ලම", 'The masking tape game')} page={87} onExit={onExit}
      scene={(
        <TapeScene
          key="tape" marks={marks} closed={round.done}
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
        <Result title={L("පටි සිතුවම ඉවරයි!", 'The tape picture is finished!')} practical={practical} part="1" stars={round.stars} nextLabel={L("ඊළඟ එකට", 'Next one')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <p className="step">{L(<>කෝණ {painted.length}/{ANGLES_WANTED} · {left ? `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'වේලාව ඉවරයි, ඒත් දිගට ම කරන්න'}</>, <>Angles {painted.length}/{ANGLES_WANTED} · {left ? `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time is up, but keep going'}</>)}</p>
          <Message round={round} />
          {full ? <Next last onClick={round.finish} /> : (
            <div className="paints">
              {KIND_LIST.map((k) => <button key={k} aria-pressed={kind === k} style={{ '--paint': KINDS[k].colour } as React.CSSProperties} onClick={() => { play('tap'); setKind(k) }}>{KINDS[k].name}</button>)}
            </div>
          )}
          {!full && <div className="keys"><button disabled={waiting < 0} onClick={() => paint(waiting)}>{L('මේ වර්ගයේ ඊළඟ කෝණය', 'The next angle of this type')}</button></div>}
        </div>
      )}
    </Practical>
  )
}
