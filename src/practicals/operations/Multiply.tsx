import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { spaced } from '../place-value/zones'
import Practical from '../Practical'
import { goodCut, sumsOf, tensOf, type Field } from './field'
import { farmStars } from './harvest'
import Pad from './Pad'

const FieldScene = lazy(() => import('./FieldScene'))
const HINTS = ['10 ඒවා හොයලා, ඒක ගුණ කරන්න. අගට 0ක් එනවා', 'ඉතිරි පේළි ටික විතරක් ගුණ කරන්න', 'කොටස් දෙක එකතු කරන්න']

/** A field of cabbages is fenced into full tens of rows and the rest, so that a long multiplication becomes two short ones. */
export default function Multiply({ field, practical, onExit, onNext }: { field: Field; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const sums = useMemo(() => sumsOf(field), [field])
  const [cut, setCut] = useState<number | null>(null)
  const [aim, setAim] = useState<number | null>(null)
  const [at, setAt] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState('වැට දාන්න ඕන තැන ඔබාගෙන ඇදලා, හරි තැනදී අතහරින්න')
  const [done, setDone] = useState(false)
  const { across, rows } = field
  const tens = tensOf(rows)
  const stars = farmStars(mistakes)
  const solved = at === sums.length

  const slip = (hint: string) => {
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    setMessage(hint)
  }
  const fence = (n: number) => {
    if (!goodCut(field, n)) return slip(`පේළි ${n}යි, ${rows - n}යි. පේළි ${tens}ක් එක පැත්තකට එන්න වැට දාන්න`)
    play('place')
    cheer(1)
    setCut(n)
    setMessage(`හරි! ${rows} කියන්නේ ${tens} + ${rows - tens}`)
  }
  const answer = (n: number, button: Element) => {
    if (n !== sums[at].answer) return slip(HINTS[at])
    const last = at + 1 === sums.length
    play(last ? 'right' : 'found')
    cheer(last ? 2 : 1, button)
    setAt(at + 1)
    setMessage(last ? `නියමයි! ${across} × ${rows} = ${spaced(n)}` : `හරි! ${sums[at].ask} = ${spaced(n)}`)
  }
  const sign = (i: number) => (at > i ? spaced(sums[i].answer) : sums[i].ask)
  return (
    <Practical
      label={`${across} × ${rows}`} onExit={onExit}
      scene={(
        <FieldScene
          key={field.id} field={field} cut={cut} solved={at} onCut={fence} onAim={setAim}
          signs={cut === null || done ? null : [sign(0), sign(1)]}
        />
      )}
    >
      {done ? (
        <Result
          title={`${across} × ${rows} = ${spaced(across * rows)}`} practical={practical} part={field.id} stars={stars}
          nextLabel="ඊළඟ වත්තට" onNext={onNext} onExit={onExit}
        />
      ) : (
        <div className="quiz farm">
          <h2>එක පේළියක ගෝවා {across}යි. පේළි {rows}යි. ඔක්කොම ගෝවා කීයද?</h2>
          <p className="split">
            {across} × {rows} = {cut === null ? (aim === null ? '…' : <>{across} × <b>{aim}</b> + {across} × <b>{rows - aim}</b></>) : (
              <><b className="tens">{sign(0)}</b> + <b className="rest">{sign(1)}</b></>
            )}
          </p>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {cut !== null && !solved && <Pad key={at} before={`${sums[at].ask} =`} onEnter={answer} />}
          {solved && <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: field.id, stars, feeling: 0 }) }}>ප්‍රතිඵලය බලමු</button>}
          {cut === null && (
            <div className="keys">{Array.from({ length: rows - 1 }, (_, i) => <button key={i} onClick={() => fence(i + 1)}>පේළි {i + 1}කට පස්සේ වැට දාන්න</button>)}</div>
          )}
        </div>
      )}
    </Practical>
  )
}
