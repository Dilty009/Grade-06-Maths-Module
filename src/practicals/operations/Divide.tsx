import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import Practical from '../Practical'
import type { Crop } from './goods'
import { farmStars } from './harvest'
import { give, leading, linesOf, openPile, pileOf, quotient, remainder, startShare, type Share, type Sharing } from './share'
import { COLUMN_COLOUR } from './text'

const ShareScene = lazy(() => import('./ShareScene'))
const CROP_NAME: Record<Crop, string> = { tomato: 'තක්කාලි', okra: 'බණ්ඩක්කා', olive: 'වෙරළු' }

/** Whether the pile must be opened before anything can be written. */
const mustOpen = (share: Share) =>
  share.place > 0 && (share.written || (leading(share) && pileOf(share).length < share.sharing.friends))

function prompt(share: Share) {
  const count = pileOf(share).length
  const name = [CROP_NAME[share.sharing.crop], 'මලු', 'පෙට්ටි'][share.place]
  if (share.written) return `හරි! ${name} ${count}ක් ඉතිරියි. ගොඩ ඔබලා ඒවා කඩන්න`
  if (mustOpen(share)) return `${name} ${count}ක් ${share.sharing.friends}ට බෙදන්න මදි. ගොඩ ඔබලා ඒවා කඩන්න`
  return `${name} ${count}ක් තියෙනවා. ${share.sharing.each} කීයද?`
}

/** Sharing from the biggest place down, with the long division of the book written beside it. */
export default function Divide({ sharing, practical, onExit, onNext }: { sharing: Sharing; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [share, setShare] = useState(() => startShare(sharing))
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(() => prompt(startShare(sharing)))
  const [done, setDone] = useState(false)
  const { total, friends } = sharing
  const stars = farmStars(mistakes)
  const solved = share.place < 0
  const left = remainder(sharing)
  const result = `${total} ÷ ${friends} = ${quotient(sharing)}${left ? `, ඉතිරි ${left}` : ''}`

  const nudge = (text: string, slip = false) => {
    play('wrong')
    oops()
    if (slip) setMistakes(mistakes + 1)
    setMessage(text)
  }
  const open = () => {
    if (solved) return
    const move = openPile(share)
    if ('no' in move) return nudge(move.no === 'last' ? 'මේවා කඩන්න බැහැ' : `මුලින් ${sharing.each} කීයද කියලා ලියන්න`)
    play('found')
    setShare(move.share)
    setMessage(prompt(move.share))
  }
  const put = (digit: number) => {
    const move = give(share, digit)
    if ('no' in move) {
      const count = pileOf(share).length
      if (move.no === 'open') return nudge('මුලින් ගොඩ ඔබලා කඩන්න')
      return nudge(move.no === 'big' ? `${friends} × ${digit} = ${friends * digit}. තියෙන්නේ ${count}යි, ඒ නිසා මදි` : `${sharing.each} මීට වඩා දෙන්න පුළුවන්. ${count}න් ${friends} ඒවා කීයද?`, true)
    }
    setShare(move.share)
    const finished = move.share.place < 0
    play(finished ? 'right' : 'deal')
    cheer(finished ? 2 : 1)
    setMessage(finished ? `නියමයි! ${sharing.meaning(quotient(sharing))}${left ? `, ඉතිරි ${left}යි` : ''}` : prompt(move.share))
  }

  const length = String(total).length
  const column = (place: number) => length - place + 1
  const lines = linesOf(share)
  /** Writes a number so that it ends under the given place. */
  const written = (text: string, place: number, row: number, kind: string) => [...text].map((digit, i) => (
    <span key={`${row}${i}`} className={kind} style={{ gridColumn: column(place + text.length - 1 - i), gridRow: row }}>{digit}</span>
  ))
  return (
    <Practical label={`${total} ÷ ${friends}`} page={sharing.page} onExit={onExit} scene={<ShareScene key={sharing.id} share={share} ready={!solved && mustOpen(share)} onOpen={open} />}>
      {done ? (
        <Result title={result} practical={practical} part={sharing.id} stars={stars} nextLabel="ඊළඟ බෙදීමට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <h2>{sharing.story}</h2>
          <div className="division" style={{ gridTemplateRows: `repeat(${2 + length * 2}, auto)` }} aria-label={result}>
            {Object.entries(share.digits).map(([place, digit]) => (
              <span key={`q${place}`} className="quotient" style={{ gridColumn: column(Number(place)), gridRow: 1, color: COLUMN_COLOUR[Number(place)] }}><i>{digit}</i></span>
            ))}
            {share.place >= 0 && !mustOpen(share) && <span className="quotient ask" style={{ gridColumn: column(share.place), gridRow: 1 }}>?</span>}
            <span className="divisor" style={{ gridColumn: 1, gridRow: 2 }}>{friends}</span>
            {[...String(total)].map((digit, i) => <span key={i} className={`dividend ${i ? '' : 'edge'}`} style={{ gridColumn: i + 2, gridRow: 2 }}>{digit}</span>)}
            {lines.map((line, i) => written(line.text, line.place, i + 3, line.line ? 'line' : 'left'))}
          </div>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {solved ? (
            <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: sharing.id, stars, feeling: 0 }) }}>ප්‍රතිඵලය බලමු</button>
          ) : (
            <>
              <div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => put(n)}>{n}</button>)}</div>
              <div className="keys"><button onClick={open}>ගොඩ කඩන්න</button></div>
            </>
          )}
        </div>
      )}
    </Practical>
  )
}
