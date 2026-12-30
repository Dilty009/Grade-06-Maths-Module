import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_DIGITS } from '../catalog'
import { learnt, Todo } from '../guide'
import Practical from '../Practical'
import { starsFor } from './logic'
import { answerTo, DIGITS, problemWith, toNumber, type Mission } from './missions'

const DigitsScene = lazy(() => import('./DigitsScene'))
const spaced = (n: number) => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')

export default function Digits({ mission, onExit, onNext }: { mission: Mission; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [slots, setSlots] = useState<(number | null)[]>(() => Array.from({ length: mission.length }, () => null))
  const [phase, setPhase] = useState<'build' | 'built' | 'then' | 'answered' | 'done'>('build')
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [message, setMessage] = useState(' ')
  const full = !slots.includes(null)
  const stars = starsFor(3 - mistakes, 3)

  const move = (tile: number, slot: number | null) => {
    if (phase !== 'build') return
    const next = [...slots]
    const from = next.indexOf(tile)
    if (slot === from || (slot === null && from < 0)) return
    if (from >= 0) next[from] = null
    if (slot !== null) {
      // A tile already there changes places with this one, or goes back to the table.
      if (from >= 0) next[from] = next[slot]
      next[slot] = tile
    }
    play('place')
    if (slot !== null) learnt('digit')
    setSlots(next)
    setMessage(next.includes(null) ? L(`තවත් ඉලක්කම් ${next.filter((t) => t === null).length}ක් යෙදිය යුතු ය`, `You need ${next.filter((t) => t === null).length} more`) : ' ')
  }
  const tap = (tile: number) => {
    if (slots.includes(tile)) return move(tile, null)
    const free = slots.indexOf(null)
    if (free >= 0) move(tile, free)
  }

  const finish = () => {
    setPhase('done')
    void record({ practical: PLACE_VALUE_DIGITS, part: mission.id, stars, feeling: 0 })
  }
  const check = () => {
    const problem = problemWith(mission, slots.map((tile) => DIGITS[tile!]))
    if (!problem) {
      play('right')
      cheer(2)
      setPhase('built')
      setMessage(L('ඉතා හොඳයි, නිවැරදියි!', 'Excellent, that is correct!'))
      return
    }
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    setMessage({
      'leading-zero': L(`මුලට 0 යෙදූ විට ලැබෙන්නේ ඉලක්කම් ${mission.length}ක සංඛ්‍යාවක් නොවේ`, `With 0 at the start, it is not a ${mission.length} digit number`),
      rule: mission.rule?.reminder ?? '',
      'not-best': mission.want === 'largest'
        ? L('මීටත් වඩා විශාල සංඛ්‍යාවක් සෑදිය හැකි ය. ඉහළ ම පඩියෙන් ආරම්භ කර බලන්න', 'There is one that is even larger. Start again from the highest step')
        : L('මීටත් වඩා කුඩා සංඛ්‍යාවක් සෑදිය හැකි ය. ඉහළ ම පඩියෙන් ආරම්භ කර බලන්න', 'There is one that is even smaller. Start again from the highest step'),
    }[problem])
  }
  const choose = (option: string) => {
    if (phase !== 'then') return
    if (option === mission.then!.answer) {
      play('right')
      cheer(2)
      setPhase('answered')
      setMessage(L('නිවැරදියි!', 'Correct!'))
      return
    }
    play('wrong')
    oops()
    setWrong([...wrong, option])
    setMistakes(mistakes + 1)
    setMessage(L('පඩිපෙළේ ඇති අගයන් නැවත බලන්න', 'Look again at the values on the stairs'))
  }

  const digits = slots.map((tile) => (tile === null ? null : DIGITS[tile]))
  const shown = full && digits[0] !== 0 ? spaced(toNumber(digits as number[])) : digits.map((d) => d ?? '_').join(' ')
  /** The first digits are put on the stairs together with the hand, on the steps where they belong. */
  const free = slots.indexOf(null)
  const wanted = free < 0 ? -1 : DIGITS.indexOf(Number(String(answerTo(mission))[free]))
  const show = phase === 'build' && wanted >= 0 && !slots.includes(wanted) ? { tile: wanted, slot: free } : null
  return (
    <Practical
      label={L(`අභියෝගය ${mission.id}`, `Challenge ${mission.id}`)} page={8} onExit={onExit} guide={show ? { id: free, kind: 'digit', once: true } : null}
      scene={<DigitsScene key={mission.id} slots={slots} show={show} onTap={tap} onMove={move} />}
    >
        {phase === 'done' ? (
          <Result
            title={L(`${mission.id} වන අභියෝගය ජය ගෙන ඇත!`, `You won challenge ${mission.id}!`)} practical={PLACE_VALUE_DIGITS} part={mission.id} stars={stars}
            nextLabel={L("මීළඟ අභියෝගයට", 'To the next challenge')} onNext={onNext} onExit={onExit}
          />
        ) : (
          <div className="quiz">
            <p className="step">{L(<>අභියෝගය {mission.id}</>, <>Challenge {mission.id}</>)}</p>
            <h2>{phase === 'then' || phase === 'answered' ? mission.then!.ask : mission.ask}</h2>
            <p className="bignumber"><i key={shown}>{shown}</i></p>
            {(phase === 'then' || phase === 'answered') && (
              <div className={/\D/.test(mission.then!.answer) ? 'options words one' : 'options'}>
                {mission.then!.options.filter((o) => phase === 'then' || o === mission.then!.answer).map((o) => (
                  <button
                    key={o} disabled={wrong.includes(o)} onClick={() => choose(o)}
                    className={phase === 'answered' && o === mission.then!.answer ? 'right' : wrong.includes(o) ? 'wrong' : ''}
                  >{o}</button>
                ))}
              </div>
            )}
            {phase !== 'build' ? <p className="message" role="status"><span key={message}>{message}</span></p> : (
              <Todo said={message}>{full ? L('දැන් පිළිතුර පරීක්ෂා කරන්න', 'Now check your answer') : L('ඉලක්කමක් ඇද, පඩිපෙළට දමන්න', 'Drag a digit onto the stairs')}</Todo>
            )}
            {phase === 'build' && <button className="main" disabled={!full} onClick={check}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>}
            {phase === 'built' && (mission.then
              ? <button className="main" onClick={() => { setPhase('then'); setMessage(' ') }}>{L('තවත් එක් ප්‍රශ්නයක්', 'One more question')}</button>
              : <button className="main" onClick={finish}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button>)}
            {phase === 'answered' && <button className="main" onClick={finish}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button>}
            {phase === 'build' && (
              <div className="keys">
                {DIGITS.map((digit, tile) => (
                  <button key={digit} onClick={() => tap(tile)}>{slots.includes(tile) ? L(`${digit} ආපසු ගන්න`, `Take back ${digit}`) : L(`${digit} යොදන්න`, `Put ${digit}`)}</button>
                ))}
              </div>
            )}
          </div>
        )}
    </Practical>
  )
}
