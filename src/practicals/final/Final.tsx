import { L } from '../../lang'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Country } from '../../countries'
import { cheer, oops } from '../../fx/bus'
import { feel, play } from '../../lib/sound'
import Result from '../../screens/Result'
import { forgetSlips, useApp } from '../../store'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { isRight } from '../question'
import { Ask, Message, Next, type Round } from '../round'
import GateScene, { type Lamp } from './GateScene'
import { ASKED, draw, finalStars, NEEDED } from './pool'

/** The final challenge of a country: a mix of its lessons. Each question answered at the first try lights a lamp, and enough lamps open the gate. */
export default function Final({ country, onExit }: { country: Country; onExit(): void }) {
  const [turn, setTurn] = useState(0)
  return <Challenge key={turn} turn={turn} country={country} onExit={onExit} onAgain={() => setTurn(turn + 1)} />
}

function Challenge({ country, turn, onExit, onAgain }: { country: Country; turn: number; onExit(): void; onAgain(): void }) {
  const record = useApp((s) => s.record)
  const trials = useMemo(() => draw(country.lessons), [country])
  const [at, setAt] = useState(0)
  const [lamps, setLamps] = useState<Lamp[]>([])
  const [slipped, setSlipped] = useState(false)
  const [solved, setSolved] = useState(false)
  const [message, setMessage] = useState(L(`ලාම්පු ${NEEDED}ක් පත්තු කරලා දොර අරිමු`, `Light ${NEEDED} lamps to open the gate`))
  const [stage, setStage] = useState<'asking' | 'opening' | 'won' | 'lost'>('asking')
  const timer = useRef(0)
  useEffect(() => {
    forgetSlips()
    return () => clearTimeout(timer.current)
  }, [])

  const lit = lamps.filter((l) => l === 'lit').length
  const stars = finalStars(lit)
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
      setMessage(slipped ? L(`${text} මේ ලාම්පුව නම් පත්තු වුණේ නැහැ`, `${text.replace(/[^!.]$/, '$&.')} But this lamp did not light up`) : text)
      setSolved(true)
      setLamps([...lamps, slipped ? 'out' : 'lit'])
    },
  }
  const next = () => {
    if (at + 1 < ASKED) {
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
    void record({ practical: country.final, part: '1', stars, feeling: 0 })
    setStage('opening')
    play('horn')
    feel('unlock')
    cheer(2)
    timer.current = window.setTimeout(() => setStage('won'), 2600)
  }
  const { step, page, board, angle } = trials[at]
  return (
    <Practical
      label={L("අවසන් අභියෝගය", 'Final challenge')} page={stage === 'asking' ? page : undefined} onExit={onExit}
      scene={<GateScene key={`final-${country.number}-${turn}`} lamps={lamps} board={stage === 'asking' ? board : undefined} angle={stage === 'asking' ? angle : undefined} open={stage === 'opening'} closed={stage === 'won'} />}
    >
      {stage === 'won' ? <Result title={L(`${country.name} රට දිනුවා!`, `You won ${country.name}!`)} practical={country.final} part="1" stars={stars} nextLabel="" onExit={onExit} exitLabel={L("Map එකට යමු", 'Go to the map')} />
        : stage === 'opening' ? <div className="quiz farm"><h2>{L(<>ලාම්පු {lit}ක් පත්තු වුණා. දොර ඇරෙනවා!</>, <>{lit} lamps are lit. The gate is opening!</>)}</h2></div>
        : stage === 'lost' ? (
          <div className="quiz farm">
            <h2>{L('තව පොඩ්ඩයි!', 'Almost there!')}</h2>
            <p className="message">{L(<>ලාම්පු {lit}ක් පත්තු වුණා. දොර අරින්න {NEEDED}ක් ඕන. අලුත් ප්‍රශ්න ටිකකින් දැන් ම ආයේ බලමු.</>, <>{lit} {lit === 1 ? 'lamp is' : 'lamps are'} lit. You need {NEEDED} to open the gate. Try again now with some new questions.</>)}</p>
            <button className="main" onClick={() => { play('tap'); onAgain() }}>{L('ආයේ try කරමු', 'Try again')}</button>
            <button className="quiet" onClick={onExit}>{L('පාඩම් ටිකක් බලලා එන්නම්', 'I will look at the lessons first')}</button>
          </div>
        ) : (
          <div className="quiz farm" key={at}>
            <p className="step">{L(<>ප්‍රශ්න {at + 1}/{ASKED} · ලාම්පු {lit}/{NEEDED}</>, <>Question {at + 1}/{ASKED} · Lamps {lit}/{NEEDED}</>)}</p>
            <h2>{step.ask}</h2>
            <Message round={round} />
            {solved ? <Next last={at + 1 === ASKED} onClick={next} />
              : step.options ? <Ask options={step.options} right={step.right!} hint={step.hint} praise={step.praise} round={round} onRight={() => {}} wide={step.options.some((o) => o.length > 34)} />
              : <Pad before={step.before} after={step.after} onEnter={(n, button) => (isRight(step, n) ? round.hit(step.praise, 2, button) : round.slip(step.hint))} />}
          </div>
        )}
    </Practical>
  )
}
