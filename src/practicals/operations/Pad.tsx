import { L } from '../../lang'
import { useState } from 'react'
import { play } from '../../lib/sound'
import { spaced } from '../place-value/zones'

/** Number keys for answers with several digits. */
export default function Pad({ before = '', after = '', onEnter }: { before?: string; after?: string; onEnter(n: number, button: Element): void }) {
  const [typed, setTyped] = useState('')
  const press = (key: string) => {
    play('tap')
    setTyped(typed === '0' ? key : (typed + key).slice(0, 8))
  }
  return (
    <>
      <p className="typed">{before} <b>{typed ? spaced(Number(typed)) : '?'}</b> {after}</p>
      <div className="pad six">
        {[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => press(String(n))}>{n}</button>)}
        <button className="wipe" aria-label={L("මකන්න", 'Delete')} onClick={() => { play('tap'); setTyped(typed.slice(0, -1)) }}>⌫</button>
        {[6, 7, 8, 9, 0].map((n) => <button key={n} onClick={() => press(String(n))}>{n}</button>)}
        <button className="enter" disabled={!typed} aria-label={L("හරිද බලන්න", 'Check my answer')} onClick={(e) => { onEnter(Number(typed), e.currentTarget); setTyped('') }}>✓</button>
      </div>
    </>
  )
}
