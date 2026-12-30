import { L } from '../../lang'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { COUNTRIES, type Country } from '../../countries'
import { GRAND, GRAND_LABEL } from '../../grand'
import { cheer, oops } from '../../fx/bus'
import { feel, play } from '../../lib/sound'
import Result from '../../screens/Result'
import { forgetSlips, useApp } from '../../store'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { isRight, missingZero } from '../question'
import { Ask, Message, Next, type Round } from '../round'
import GateScene, { type Lamp } from './GateScene'
import type { Opening } from '../angles/angle'
import CrownScene from './CrownScene'
import { ASKED, draw, drawGrand, finalStars, GRAND_ASKED, GRAND_NEEDED, grandStars, NEEDED, type Trial } from './pool'

/** What makes one challenge different from another. */
interface Contest {
  /** Where the result is saved. */
  practical: string
  label: string
  trials(): Trial[]
  needed: number
  starsFor(lit: number): number
  start: string
  /** Said after the praise when the question took more than one try. */
  missed: string
  count(at: number, lit: number): ReactNode
  opening(lit: number): ReactNode
  lost(lit: number): ReactNode
  scene(show: { lamps: Lamp[]; board?: string; angle?: Opening; open: boolean; closed: boolean }): ReactNode
}
const LABEL = L('අවසන් අභියෝගය', 'Final challenge')

/** The final challenge of a country: a mix of its lessons. Each question answered at the first try lights a lamp, and enough lamps open the gate. */
export default function Final({ country, onExit }: { country: Country; onExit(): void }) {
  const contest = useMemo((): Contest => ({
    practical: country.final, label: LABEL, trials: () => draw(country.lessons), needed: NEEDED, starsFor: finalStars,
    start: L(`ලාම්පු ${NEEDED}ක් දල්වා දොර විවෘත කරමු`, `Light ${NEEDED} lamps to open the gate`),
    missed: L('එබැවින් මෙම ලාම්පුව නොදැල්විණි', 'But this lamp did not light up'),
    count: (at, lit) => L(<>ප්‍රශ්න {at + 1}/{ASKED} · ලාම්පු {lit}/{NEEDED}</>, <>Question {at + 1}/{ASKED} · Lamps {lit}/{NEEDED}</>),
    opening: (lit) => L(<>ලාම්පු {lit}ක් දැල්වී ඇත. දොර විවෘත වේ!</>, <>{lit} lamps are lit. The gate is opening!</>),
    lost: (lit) => L(<>ලාම්පු {lit}ක් දැල්වී ඇත. දොර විවෘත කිරීමට ලාම්පු {NEEDED}ක් දැල්විය යුතු ය. අලුත් ප්‍රශ්න කිහිපයකින් දැන් ම නැවත උත්සාහ කරමු.</>, <>{lit} {lit === 1 ? 'lamp is' : 'lamps are'} lit. You need {NEEDED} to open the gate. Try again now with some new questions.</>),
    scene: (show) => <GateScene {...show} />,
  }), [country])
  return <Rounds contest={contest} onExit={onExit} />
}

/** The grand challenge, with questions from all countries. Each one answered at the first try sets a jewel in the crown. */
export function GrandFinal({ onExit, onWon }: { onExit(): void; onWon(): void }) {
  const contest = useMemo((): Contest => ({
    practical: GRAND, label: GRAND_LABEL, trials: () => drawGrand(COUNTRIES.map((c) => c.lessons)), needed: GRAND_NEEDED, starsFor: grandStars,
    start: L(`මැණික් ${GRAND_NEEDED}ක් දිනා ඔටුන්න සාදමු`, `Set ${GRAND_NEEDED} jewels to make the crown`),
    missed: L('එබැවින් මෙම මැණික නොලැබිණි', 'But this jewel was not won'),
    count: (at, set) => L(<>ප්‍රශ්න {at + 1}/{GRAND_ASKED} · මැණික් {set}/{GRAND_NEEDED}</>, <>Question {at + 1}/{GRAND_ASKED} · Jewels {set}/{GRAND_NEEDED}</>),
    opening: (set) => L(<>මැණික් {set}ක් ලැබී ඇත. ඔටුන්න ඔබට හිමි ය!</>, <>{set} jewels. The crown is yours!</>),
    lost: (set) => L(<>මැණික් {set}ක් ලැබී ඇත. ඔටුන්න සඳහා මැණික් {GRAND_NEEDED}ක් අවශ්‍ය ය. අලුත් ප්‍රශ්න කිහිපයකින් දැන් ම නැවත උත්සාහ කරමු.</>, <>You won {set} {set === 1 ? 'jewel' : 'jewels'}. The crown needs {GRAND_NEEDED}. Try again now with some new questions.</>),
    scene: (show) => <CrownScene {...show} />,
  }), [])
  return <Rounds contest={contest} onExit={onExit} onWon={onWon} />
}

interface RoundsProps { contest: Contest; onExit(): void; /** Takes the place of the usual result. */ onWon?: () => void }
function Rounds(props: RoundsProps) {
  const [turn, setTurn] = useState(0)
  return <Challenge key={turn} turn={turn} {...props} onAgain={() => setTurn(turn + 1)} />
}

function Challenge({ contest, turn, onExit, onWon, onAgain }: RoundsProps & { turn: number; onAgain(): void }) {
  const record = useApp((s) => s.record)
  const trials = useMemo(() => contest.trials(), [contest])
  const [at, setAt] = useState(0)
  const [lamps, setLamps] = useState<Lamp[]>([])
  const [slipped, setSlipped] = useState(false)
  const [solved, setSolved] = useState(false)
  const [message, setMessage] = useState(contest.start)
  const [stage, setStage] = useState<'asking' | 'opening' | 'won' | 'lost'>('asking')
  const timer = useRef(0)
  useEffect(() => {
    forgetSlips()
    return () => clearTimeout(timer.current)
  }, [])

  const lit = lamps.filter((l) => l === 'lit').length
  const stars = contest.starsFor(lit)
  const round: Round = {
    message, praised: false, stars, done: stage === 'won', say: setMessage, finish: () => {},
    slip(hint) {
      play('wrong')
      oops()
      setSlipped(true)
      setMessage(hint)
    },
    hit(text, size = 2, from) {
      play(size === 2 ? 'right' : 'found')
      cheer(slipped ? 1 : 2, from)
      setMessage(slipped ? `${text.replace(/[^!.]$/, '$&.')} ${contest.missed}` : text)
      setSolved(true)
      setLamps([...lamps, slipped ? 'out' : 'lit'])
    },
  }
  const next = () => {
    if (at + 1 < trials.length) {
      setAt(at + 1)
      setSlipped(false)
      setSolved(false)
      return setMessage(' ')
    }
    if (!stars) {
      play('wrong')
      return setStage('lost')
    }
    // Saved before the gate has swung open, so that closing the app now loses nothing.
    void record({ practical: contest.practical, part: '1', stars, feeling: 0 })
    setStage('opening')
    play('horn')
    feel('unlock')
    cheer(2)
    timer.current = window.setTimeout(() => (onWon ? onWon() : setStage('won')), onWon ? 3400 : 2600)
  }
  const { step, page, board, angle } = trials[at]
  return (
    <Practical
      label={contest.label} page={stage === 'asking' ? page : undefined} onExit={onExit}
      scene={<Fragment key={`${contest.practical}-${turn}`}>{contest.scene({ lamps, board: stage === 'asking' ? board : undefined, angle: stage === 'asking' ? angle : undefined, open: stage === 'opening', closed: stage === 'won' })}</Fragment>}
    >
      {stage === 'won' ? <Result title={L(`${COUNTRIES.find((c) => c.final === contest.practical)?.name} රට ජය ගෙන ඇත!`, `You won ${COUNTRIES.find((c) => c.final === contest.practical)?.name}!`)} practical={contest.practical} part="1" stars={stars} nextLabel="" onExit={onExit} exitLabel={L("Map එක වෙත යන්න", 'Go to the map')} />
        : stage === 'opening' ? <div className="quiz farm"><h2>{contest.opening(lit)}</h2></div>
        : stage === 'lost' ? (
          <div className="quiz farm">
            <h2>{L('ජයග්‍රහණයට ඉතා ළං වී ඇත!', 'Almost there!')}</h2>
            <p className="message">{contest.lost(lit)}</p>
            <button className="main" onClick={() => { play('tap'); onAgain() }}>{L('නැවත උත්සාහ කරන්න', 'Try again')}</button>
            <button className="quiet" onClick={onExit}>{L('පළමුව පාඩම් නැවත බලන්න', 'I will look at the lessons first')}</button>
          </div>
        ) : (
          <div className="quiz farm" key={at}>
            <p className="step">{contest.count(at, lit)}</p>
            <h2>{step.ask}</h2>
            <Message round={round} />
            {solved ? <Next last={at + 1 === trials.length} onClick={next} />
              : step.options ? <Ask options={step.options} right={step.right!} hint={step.hint} praise={step.praise} round={round} onRight={() => {}} wide={step.options.some((o) => o.length > 34)} />
              : <Pad
                before={step.before} after={step.after} zeros={!!step.zeros}
                onEnter={(n, button, typed) => {
                  if (!isRight(step, n)) return round.slip(step.hint)
                  const missing = missingZero(step, typed)
                  if (missing) return round.say(missing)
                  round.hit(step.praise, 2, button)
                }}
              />}
          </div>
        )}
    </Practical>
  )
}
