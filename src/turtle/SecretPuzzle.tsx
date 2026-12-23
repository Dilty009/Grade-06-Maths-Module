import { useEffect, useState } from 'react'
import { cheer } from '../fx/bus'
import { readJourney } from '../journey'
import { L } from '../lang'
import { useNumberKeys } from '../lib/numberKeys'
import { play } from '../lib/sound'
import { spaced } from '../practicals/place-value/zones'
import Practical from '../practicals/Practical'
import { Message } from '../practicals/round'
import { useApp } from '../store'
import { useWorld } from '../three/world'
import { EMPTY, firstDigits, isOpen, lampOf, lay, nextDigit, SECRET, type Row } from './divide'
import SecretScene from './SecretScene'
import { LAST } from './shell'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'

const START = L('1 ඉඳන් 9 වෙනකල් ඉලක්කම් එක පාරක් ගානේ තියන්න', 'Lay the digits 1 to 9, each of them once')
const ADVICE = [
  L('5 වෙනි තැනට එන්න පුළුවන් එක ඉලක්කමයි. 5න් බෙදෙන සංඛ්‍යාවක අන්තිම ඉලක්කම මොකක් ද?', 'Only one digit can stand in the 5th place. How does a number end that 5 divides?'),
  L('2, 4, 6, 8 වෙනි තැන්වලට එන්නේ ඉරට්ට ඉලක්කම් විතරයි', 'Only even digits can stand in the 2nd, 4th, 6th and 8th places'),
]

/** What the turtle guards until all nine cells are lit: the number of activity 12. */
export default function SecretPuzzle({ part, onExit }: PuzzleProps) {
  const [row, setRow] = useKept<Row>('turtle-secret', EMPTY)
  const [held, setHeld] = useState<number | null>(null)
  const [advice, setAdvice] = useState(0)
  const round = usePuzzle(LAST, part, START)
  const open = isOpen(row)
  const { done } = round
  const given = useApp((s) => !!s.user && readJourney(s.user.id).golden)
  useEffect(() => {
    if (!done) return
    useWorld.setState({ dusk: 0.7 })
    play('done')
    cheer(3)
    return () => useWorld.setState({ dusk: null })
  }, [done])

  const change = (next: Row) => {
    setHeld(null)
    setRow(next)
    if (isOpen(next)) return round.hit(`${spaced(SECRET)}!`)
    play('place')
    // The first place that does not fit says why, and otherwise the longest number that fits.
    const places = [2, 3, 4, 5, 6, 7, 8, 9]
    const wrong = places.find((k) => lampOf(next, k) === 'wrong')
    if (wrong) return round.slip(L(`පළමු ඉලක්කම් ${wrong}න් හැදෙන ${spaced(firstDigits(next, wrong)!)}, ${wrong}න් බෙදෙන්නේ නැහැ`, `The first ${wrong} digits make ${spaced(firstDigits(next, wrong)!)}, and ${wrong} does not divide it`))
    const right = places.findLast((k) => lampOf(next, k) === 'right')
    round.say(right ? `${spaced(firstDigits(next, right)!)} ÷ ${right} = ${spaced(firstDigits(next, right)! / right)}` : START)
  }
  const tap = (digit: number) => {
    if (open) return
    const slot = row.indexOf(digit)
    if (held !== null && held !== digit && slot >= 0) return change(lay(row, held, slot))
    play('tap')
    setHeld(held === digit ? null : digit)
    round.say(L(`${digit} තියන තැන ඔබන්න`, `Now tap the place for ${digit}`))
  }
  useNumberKeys({ onDigit: (n) => { if (n && !done) tap(n) } })
  const ask = () => {
    play('found')
    if (advice < ADVICE.length) {
      setAdvice(advice + 1)
      return round.say(ADVICE[advice])
    }
    const hint = nextDigit(row)
    if (hint) change(lay(row, hint.digit, hint.slot))
  }
  return (
    <Practical label={L('රහස් සංඛ්‍යාව', 'The secret number')} page="38" onExit={onExit} scene={<SecretScene key="secret" row={row} held={held} open={open} onDigit={tap} onDrop={(d, slot) => !open && slot !== row.indexOf(d) && change(lay(row, d, slot))} onSlot={(slot) => { if (held !== null && !open) change(lay(row, held, slot)) }} />}>
      {done ? (
        <div className="result shellwon">
          <h2>{spaced(SECRET)}</h2>
          <p>{L('කැස්බෑවා මෙච්චර කල් හංගාගෙන හිටපු රහස ඔයා හොයාගත්තා! මේ විදියේ සංඛ්‍යාවක් තියෙන්නේ එක ම එකයි.', 'You found the secret that the turtle kept for so long! There is only one number like this.')}</p>
          {!given && <p className="message">{L('කැස්බෑවා ඔයාට දෙයක් තියාගෙන ඉන්නවා!', 'The turtle has something for you!')}</p>}
          <button className="main" onClick={onExit}>{L('කැස්බෑවා ළඟට', 'To the turtle')}</button>
        </div>
      ) : (
        <div className="quiz magic">
          <h2>{open ? spaced(SECRET) : L('මුල් ඉලක්කම් දෙකේ සංඛ්‍යාව 2න් බෙදෙන්න ඕන, මුල් තුනේ එක 3න්. මේ විදියට 9 වෙනකල්!', 'The first two digits must make a number that 2 divides, the first three one that 3 divides, and so on up to 9!')}</h2>
          <Message round={round} />
          {open ? <button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button> : (
            <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button><button className="quiet" onClick={() => { play('whoosh'); setHeld(null); setRow(EMPTY); round.say(START) }}>{L('මුල ඉඳන්', 'Start again')}</button></div>
          )}
          {!open && <div className="keys">{Array.from({ length: 9 }, (_, i) => <button key={i} aria-pressed={held === i + 1} onClick={() => tap(i + 1)}>{i + 1}</button>)}{held !== null && row.map((_, i) => <button key={`s${i}`} onClick={() => change(lay(row, held, i))}>{L(`${i + 1} වෙනි තැන`, `Place ${i + 1}`)}</button>)}</div>}
        </div>
      )}
    </Practical>
  )
}
