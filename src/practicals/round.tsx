import { L } from '../lang'
import { useState } from 'react'
import { cheer, oops } from '../fx/bus'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { farmStars } from './operations/harvest'

export interface LevelProps { practical: string; onExit(): void; onNext?: () => void }

/** What every level of this lesson keeps: the mistakes, the message and the ending. */
export function useRound(practical: string, part: string, start: string) {
  const record = useApp((s) => s.record)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(start)
  const [done, setDone] = useState(false)
  const stars = farmStars(mistakes)
  return {
    message, done, stars, say: setMessage,
    slip(hint: string) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      setMessage(hint)
    },
    hit(text: string, size: 1 | 2 = 2, from?: Element) {
      play(size === 2 ? 'right' : 'found')
      cheer(size, from)
      setMessage(text)
    },
    finish() {
      setDone(true)
      void record({ practical, part, stars, feeling: 0 })
    },
  }
}
export type Round = ReturnType<typeof useRound>

export const Message = ({ round }: { round: Round }) => <p className="message" role="status"><span key={round.message}>{round.message}</span></p>

/** Answers to choose from. Give it a `key` for each question. */
export function Ask({ options, right, hint, praise, round, onRight, wide }: {
  options: string[]; right: string | string[]; hint: string; praise: string; round: Round; onRight(option: string): void; wide?: boolean
}) {
  const [wrong, setWrong] = useState<string[]>([])
  const answer = (option: string, button: Element) => {
    if ([right].flat().includes(option)) {
      round.hit(praise, 2, button)
      return onRight(option)
    }
    setWrong([...wrong, option])
    round.slip(hint)
  }
  return (
    <div className={wide ? 'options words one' : 'options words'}>
      {options.map((o) => <button key={o} className={wrong.includes(o) ? 'wrong' : ''} disabled={wrong.includes(o)} onClick={(e) => answer(o, e.currentTarget)}>{o}</button>)}
    </div>
  )
}
/** Things to choose several of, checked together. */
export function Choose({ items, right, hint, praise, round, onChange, onRight }: {
  items: string[]; right: string[]; hint: string; praise: string; round: Round; onChange(chosen: string[]): void; onRight(): void
}) {
  const [chosen, setChosen] = useState<string[]>([])
  const toggle = (item: string) => {
    play('tap')
    const next = chosen.includes(item) ? chosen.filter((c) => c !== item) : [...chosen, item]
    setChosen(next)
    onChange(next)
  }
  const check = (button: Element) => {
    const extra = chosen.find((c) => !right.includes(c))
    if (extra) return round.slip(L(`${extra} ගැළපෙන්නේ නැහැ. ${hint}`, `${extra} does not fit. ${hint}`))
    if (chosen.length < right.length) return round.slip(L(`තව ${right.length - chosen.length}ක් හොයන්න තියෙනවා. ${hint}`, `There are ${right.length - chosen.length} more to find. ${hint}`))
    round.hit(praise, 2, button)
    onRight()
  }
  return (
    <>
      <div className={items.length > 20 ? 'picks many' : 'picks'}>{items.map((i) => <button key={i} aria-pressed={chosen.includes(i)} onClick={() => toggle(i)}>{i}</button>)}</div>
      <button className="main" disabled={!chosen.length} onClick={(e) => check(e.currentTarget)}>{L('හරිද බලමු', 'Check my answer')}</button>
    </>
  )
}
export const Next = ({ last, onClick }: { last: boolean; onClick(): void }) => (
  <button className="main" onClick={() => { play('tap'); onClick() }}>{last ? L('ප්‍රතිඵලය බලමු', 'See the result') : L('ඊළඟ එක', 'Next one')}</button>
)
