import { lazy, Suspense, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { PLACE_VALUE_DIGITS } from '../catalog'
import { starsFor } from './logic'
import { DIGITS, problemWith, toNumber, type Mission } from './missions'

const DigitsScene = lazy(() => import('./DigitsScene'))
const spaced = (n: number) => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')

export default function Digits({ mission, onExit, onNext }: { mission: Mission; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [slots, setSlots] = useState<(number | null)[]>(() => Array.from({ length: mission.length }, () => null))
  const [phase, setPhase] = useState<'build' | 'built' | 'then' | 'answered' | 'done'>('build')
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [message, setMessage] = useState('ඉලක්කම් පඩිපෙළට අදින්න')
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
    setSlots(next)
    setMessage(next.includes(null) ? `තව ඉලක්කම් ${next.filter((t) => t === null).length}ක් ඕන` : 'හරිද කියලා බලන්න')
  }
  const tap = (tile: number) => {
    if (slots.includes(tile)) return move(tile, null)
    const free = slots.indexOf(null)
    if (free >= 0) move(tile, free)
  }

  const finish = () => {
    play('done')
    setPhase('done')
    void record({ practical: PLACE_VALUE_DIGITS, part: mission.id, stars, feeling: 0 })
  }
  const check = () => {
    const problem = problemWith(mission, slots.map((tile) => DIGITS[tile!]))
    if (!problem) {
      play('found')
      setPhase('built')
      setMessage('නියමයි, හරි!')
      return
    }
    play('wrong')
    setMistakes(mistakes + 1)
    setMessage({
      'leading-zero': `0 මුලට දැම්මොත් ඒක ඉලක්කම් ${mission.length}ක සංඛ්‍යාවක් වෙන්නේ නැහැ`,
      rule: mission.rule?.reminder ?? '',
      'not-best': mission.want === 'largest'
        ? 'මීටත් වඩා ලොකු එකක් තියෙනවා. උඩ ම පඩියෙන් පටන් ගෙන බලන්න'
        : 'මීටත් වඩා කුඩා එකක් තියෙනවා. උඩ ම පඩියෙන් පටන් ගෙන බලන්න',
    }[problem])
  }
  const choose = (option: string) => {
    if (phase !== 'then') return
    if (option === mission.then!.answer) {
      play('found')
      setPhase('answered')
      setMessage('හරි!')
      return
    }
    play('wrong')
    setWrong([...wrong, option])
    setMistakes(mistakes + 1)
    setMessage('පඩිපෙළේ අගයන් ආයේ බලන්න')
  }

  const digits = slots.map((tile) => (tile === null ? null : DIGITS[tile]))
  const shown = full && digits[0] !== 0 ? spaced(toNumber(digits as number[])) : digits.map((d) => d ?? '_').join(' ')
  return (
    <div className="practical">
      <div className="stage">
        <Suspense fallback={<p className="loading">3D ලෝකය ලෑස්ති වෙනවා</p>}>
          <DigitsScene slots={slots} onTap={tap} onMove={move} />
        </Suspense>
        <button className="back over" onClick={onExit}>ආපහු</button>
      </div>
      <section className="panel" aria-label={`අභියෝගය ${mission.id}`}>
        {phase === 'done' ? (
          <Result
            title={`අභියෝගය ${mission.id} දිනුවා!`} practical={PLACE_VALUE_DIGITS} part={mission.id} stars={stars}
            nextLabel="ඊළඟ අභියෝගයට" onNext={onNext} onExit={onExit}
          />
        ) : (
          <div className="quiz">
            <p className="step">අභියෝගය {mission.id}</p>
            <h2>{phase === 'then' || phase === 'answered' ? mission.then!.ask : mission.ask}</h2>
            <p className="bignumber">{shown}</p>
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
            <p className="message" role="status">{message}</p>
            {phase === 'build' && <button className="main" disabled={!full} onClick={check}>හරිද බලමු</button>}
            {phase === 'built' && (mission.then
              ? <button className="main" onClick={() => { setPhase('then'); setMessage(' ') }}>තව එක ප්‍රශ්නයක්</button>
              : <button className="main" onClick={finish}>ප්‍රතිඵලය බලමු</button>)}
            {phase === 'answered' && <button className="main" onClick={finish}>ප්‍රතිඵලය බලමු</button>}
            {phase === 'build' && (
              <div className="keys">
                {DIGITS.map((digit, tile) => (
                  <button key={digit} onClick={() => tap(tile)}>{slots.includes(tile) ? `${digit} ආපහු ගන්න` : `${digit} දාන්න`}</button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
