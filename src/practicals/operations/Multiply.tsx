import { L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { spaced } from '../place-value/zones'
import { learnt } from '../guide'
import Practical from '../Practical'
import { Asking, Message, useMessage } from '../round'
import { goodCut, sumsOf, tensOf, type Field } from './field'
import { farmStars } from './harvest'
import Pad from './Pad'

const FieldScene = lazy(() => import('./FieldScene'))
const HINTS = [L('පළමුව ගොඩවල් 10හි ගණන සොයන්න. 10න් ගුණ කළ විට අගට 0ක් ලැබේ', 'Find 10 lots and multiply that. A 0 comes at the end'), L('ඉතිරි ගොඩවල්වල ගණන පමණක් ගුණ කර සොයන්න', 'Multiply only the lots that are left'), L('කොටස් දෙකේ ගණන් එකතු කරන්න', 'Add the two parts')]

/** Piles of olives are parted into full tens and the rest, so that a long multiplication becomes two short ones. */
export default function Multiply({ field, practical, onExit, onNext }: { field: Field; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const sums = useMemo(() => sumsOf(field), [field])
  const [cut, setCut] = useState<number | null>(null)
  const [aim, setAim] = useState<number | null>(null)
  const [at, setAt] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const talk = useMessage(' ')
  const [done, setDone] = useState(false)
  const { across, rows } = field
  const tens = tensOf(rows)
  const stars = farmStars(mistakes)
  const solved = at === sums.length

  const slip = (hint: string) => {
    play('wrong')
    oops()
    setMistakes(mistakes + 1)
    talk.say(hint)
  }
  const fence = (n: number) => {
    if (!goodCut(field, n)) return slip(L(`දැන් වෙන් වී ඇත්තේ ගොඩවල් ${n}ක් සහ ${rows - n}ක් ලෙස ය. ගොඩවල් ${tens}ක් එක පසකට ලැබෙන සේ ලෑල්ල තබන්න`, `${n} lots and ${rows - n} lots. Put the plank so that ${tens} lots are on one side`))
    play('place')
    cheer(1)
    learnt('plank')
    setCut(n)
    talk.say(L(`නිවැරදියි! ${rows} = ${tens} + ${rows - tens}`, `Correct! ${rows} is ${tens} + ${rows - tens}`), true)
  }
  const answer = (n: number, button: Element) => {
    if (n !== sums[at].answer) return slip(HINTS[at])
    const last = at + 1 === sums.length
    play(last ? 'right' : 'found')
    cheer(last ? 2 : 1, button)
    setAt(at + 1)
    talk.say(last ? L(`ඉතා හොඳයි! ${across} × ${rows} = ${spaced(n)}`, `Excellent! ${across} × ${rows} = ${spaced(n)}`) : L(`නිවැරදියි! ${sums[at].ask} = ${spaced(n)}`, `Correct! ${sums[at].ask} = ${spaced(n)}`), true)
  }
  const sign = (i: number) => (at > i ? spaced(sums[i].answer) : sums[i].ask)
  return (
    <Practical
      label={`${across} × ${rows}`} page={field.page} onExit={onExit} guide={cut === null ? { id: 'cut', kind: 'plank' } : null}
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
          nextLabel="Next" onNext={onNext} onExit={onExit}
        />
      ) : (
        <div className="quiz farm">
          <h2>{field.story}</h2>
          <p className="split">
            {across} × {rows} = {cut === null ? (aim === null ? '…' : <>{across} × <b>{aim}</b> + {across} × <b>{rows - aim}</b></>) : (
              <><b className="tens">{sign(0)}</b> + <b className="rest">{sign(1)}</b></>
            )}
          </p>
          <Asking of={cut === null ? 'cut' : Math.min(at, sums.length - 1)} round={talk}>
          <Message round={talk} todo={cut === null ? L(`ලෑල්ල ඇද, ගොඩවල් ${tens}ක් එක් පසකට ලැබෙන සේ තබන්න`, `Drag the plank so that ${tens} lots are on one side of it`) : undefined} />
          {cut !== null && !solved && <Pad key={at} before={`${sums[at].ask} =`} onEnter={answer} />}
          {solved && <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: field.id, stars, feeling: 0 }) }}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button>}
          {cut === null && (
            <div className="keys">{Array.from({ length: rows - 1 }, (_, i) => <button key={i} onClick={() => fence(i + 1)}>{L(<>ගොඩවල් {i + 1}කට පසු ලෑල්ල තබන්න</>, <>Put the plank after {i + 1} lots</>)}</button>)}</div>
          )}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
