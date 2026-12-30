import { L, one as unit } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { useNumberKeys } from '../../lib/numberKeys'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { KeysOr, learnt, Todo } from '../guide'
import Practical from '../Practical'
import type { Crop } from './goods'
import { farmStars } from './harvest'
import { give, leading, linesOf, openPile, pileOf, quotient, remainder, startShare, type Share, type Sharing } from './share'
import { COLUMN_COLOUR } from './text'

const ShareScene = lazy(() => import('./ShareScene'))
const CROP_NAME: Record<Crop, string> = { tomato: L('තක්කාලි', 'tomatoes'), okra: L('බණ්ඩක්කා', 'lady\'s fingers'), olive: L('වෙරළු', 'veralu') }

/** Whether the pile must be opened before anything can be written. */
const mustOpen = (share: Share) =>
  share.place > 0 && (share.written || (leading(share) && pileOf(share).length < share.sharing.friends))

function prompt(share: Share) {
  const count = pileOf(share).length
  const name = [CROP_NAME[share.sharing.crop], L('මලු', 'bags'), L('පෙට්ටි', 'crates')][share.place]
  if (share.written) return L(`${name} ${count}ක් ඉතිරි ය. ගොඩ ඔබා ඒවා කඩන්න`, `${count} ${count === 1 ? unit(name) : name} left. Tap the pile to open them`)
  if (mustOpen(share)) return L(`${name} ${count}ක් ${share.sharing.friends}ට බෙදීමට ප්‍රමාණවත් නොවේ. ගොඩ ඔබා ඒවා කඩන්න`, `${count} ${count === 1 ? unit(name) : name} ${count === 1 ? 'is' : 'are'} not enough to divide among ${share.sharing.friends}. Tap the pile to open them`)
  return L(`${name} ${count}ක් ඇත. ${share.sharing.each} ලැබෙන ගණන කීය ද?`, `${count === 1 ? `There is 1 ${unit(name)}` : `There are ${count} ${name}`}. How many for ${share.sharing.each}?`)
}

/** Sharing from the biggest place down, with the long division of the book written beside it. */
export default function Divide({ sharing, practical, onExit, onNext }: { sharing: Sharing; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [share, setShare] = useState(() => startShare(sharing))
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(' ')
  const [done, setDone] = useState(false)
  const { total, friends } = sharing
  const stars = farmStars(mistakes)
  const solved = share.place < 0
  const left = remainder(sharing)
  const result = L(`${total} ÷ ${friends} = ${quotient(sharing)}${left ? `, ඉතිරිය ${left}` : ''}`, `${total} ÷ ${friends} = ${quotient(sharing)}${left ? `, remainder ${left}` : ''}`)

  const nudge = (text: string, slip = false) => {
    play('wrong')
    oops()
    if (slip) setMistakes(mistakes + 1)
    setMessage(text)
  }
  const open = () => {
    if (solved) return
    const move = openPile(share)
    if ('no' in move) return nudge(move.no === 'last' ? L('මේවා කැඩිය නොහැකි ය', 'These cannot be opened') : L(`පළමුව ${sharing.each} ලැබෙන ගණන ලියන්න`, `First write how many for ${sharing.each}`))
    play('found')
    learnt('pile')
    setShare(move.share)
    setMessage(' ')
  }
  const put = (digit: number) => {
    const move = give(share, digit)
    if ('no' in move) {
      const count = pileOf(share).length
      if (move.no === 'open') return nudge(' ')
      return nudge(move.no === 'big' ? L(`${friends} × ${digit} = ${friends * digit}. එහෙත් ඇත්තේ ${count}ක් පමණි. එබැවින් ප්‍රමාණවත් නොවේ`, `${friends} × ${digit} = ${friends * digit}. There are only ${count}, so that is not enough`) : L(`${sharing.each} මීට වඩා වැඩියෙන් දිය හැකි ය. ${count} තුළ ${friends} ඒවා කීයක් තිබේ ද?`, `You can give more to ${sharing.each}. How many ${friends}s are there in ${count}?`), true)
    }
    setShare(move.share)
    const finished = move.share.place < 0
    play(finished ? 'right' : 'deal')
    cheer(finished ? 2 : 1)
    setMessage(finished ? L(`ඉතා හොඳයි! ${sharing.meaning(quotient(sharing))}${left ? `. ඉතිරිය ${left}කි` : ''}`, `Excellent! ${sharing.meaning(quotient(sharing)).replace(/^e/, 'E')}${left ? `, and ${left} left over` : ''}`) : L('නිවැරදියි!', 'Correct!'))
  }

  useNumberKeys({ onDigit: solved ? undefined : put, onEnter: !solved && mustOpen(share) ? open : undefined })

  const length = String(total).length
  const column = (place: number) => length - place + 1
  const lines = linesOf(share)
  /** Writes a number so that it ends under the given place. */
  const written = (text: string, place: number, row: number, kind: string) => [...text].map((digit, i) => (
    <span key={`${row}${i}`} className={kind} style={{ gridColumn: column(place + text.length - 1 - i), gridRow: row }}>{digit}</span>
  ))
  return (
    <Practical label={`${total} ÷ ${friends}`} page={sharing.page} onExit={onExit} scene={<ShareScene key={sharing.id} share={share} ready={!solved && mustOpen(share)} onOpen={open} />} guide={!solved && mustOpen(share) ? { id: share.place, kind: 'pile' } : null}>
      {done ? (
        <Result title={result} practical={practical} part={sharing.id} stars={stars} nextLabel={L("මීළඟ බෙදීමට", 'To the next division')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <div className="given">
          <h2 className={sharing.story.length > 60 ? 'long' : ''}>{sharing.story}</h2>
          <div className="division" style={{ gridTemplateRows: `repeat(${2 + length * 2}, auto)` }} aria-label={result}>
            {Object.entries(share.digits).map(([place, digit]) => (
              <span key={`q${place}`} className="quotient" style={{ gridColumn: column(Number(place)), gridRow: 1, color: COLUMN_COLOUR[Number(place)] }}><i>{digit}</i></span>
            ))}
            {share.place >= 0 && !mustOpen(share) && <span className="quotient ask" style={{ gridColumn: column(share.place), gridRow: 1 }}>?</span>}
            <span className="divisor" style={{ gridColumn: 1, gridRow: 2 }}>{friends}</span>
            {[...String(total)].map((digit, i) => <span key={i} className={`dividend ${i ? '' : 'edge'}`} style={{ gridColumn: i + 2, gridRow: 2 }}>{digit}</span>)}
            {lines.map((line, i) => written(line.text, line.place, i + 3, line.line ? 'line' : 'left'))}
          </div>
          </div>
          <div className="doing">
          {solved ? <p className="message" role="status"><span key={message}>{message}</span></p> : <Todo said={message}>{prompt(share)}</Todo>}
          {solved ? (
            <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: sharing.id, stars, feeling: 0 }) }}>{L('ප්‍රතිඵලය බලන්න', 'See the result')}</button>
          ) : (
            <KeysOr action={mustOpen(share) ? L('ගොඩ කඩන්න', 'Open the pile') : null} onAction={open}>
              <div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => put(n)}>{n}</button>)}</div>
            </KeysOr>
          )}
          </div>
        </div>
      )}
    </Practical>
  )
}
