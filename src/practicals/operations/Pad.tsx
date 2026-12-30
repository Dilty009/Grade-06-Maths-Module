import { L } from '../../lang'
import { useRef, useState } from 'react'
import { useNumberKeys } from '../../lib/numberKeys'
import { play } from '../../lib/sound'
import { spaced } from '../place-value/zones'
import { usePraise } from '../round'

/** Number keys for answers with several digits. With `zeros` it takes two digits, as in a time or a date, and a 0 in front stays. */
export default function Pad({ before = '', after = '', zeros = false, onEnter }: { before?: string; after?: string; zeros?: boolean; onEnter(n: number, button: Element, typed: string): void }) {
  const [typed, setTyped] = useState('')
  // An answer that was right stays to be seen while it is praised.
  const [given, setGiven] = useState('')
  const praised = usePraise() !== null
  const seen = praised ? given : typed
  const press = (key: string) => {
    play('tap')
    setTyped(typed === '0' && !zeros ? key : (typed + key).slice(0, zeros ? 2 : 8))
  }
  const wipe = () => {
    play('tap')
    setTyped(typed.slice(0, -1))
  }
  const check = useRef<HTMLButtonElement>(null)
  const enter = () => {
    onEnter(Number(typed), check.current!, typed)
    setGiven(typed)
    setTyped('')
  }
  useNumberKeys(praised ? {} : { onDigit: (n) => press(String(n)), onWipe: wipe, onEnter: typed ? enter : undefined })
  return (
    <>
      <p className="typed">{before} <b>{seen ? (zeros ? seen : spaced(Number(seen))) : '?'}</b> {after}</p>
      <div className="pad six">
        {[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => press(String(n))}>{n}</button>)}
        <button className="wipe" aria-label={L("මකන්න", 'Delete')} onClick={wipe}>⌫</button>
        {[6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => press(String(n))}>{n}</button>)}
        <button ref={check} className="enter" disabled={!typed} aria-label={L("පිළිතුර පරීක්ෂා කරන්න", 'Check my answer')} onClick={enter}>✓</button>
      </div>
    </>
  )
}
