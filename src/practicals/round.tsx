import { L } from '../lang'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { cheer, oops } from '../fx/bus'
import { useNumberKeys } from '../lib/numberKeys'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { Todo } from './guide'
import { farmStars } from './operations/harvest'

export interface LevelProps { practical: string; onExit(): void; onNext?: () => void }

/** The line under a question. `praised` while it is about an answer that was right. */
export function useMessage(start: string) {
  const [now, setNow] = useState({ message: start, praised: false })
  return { ...now, say: (message: string, praised = false) => setNow({ message, praised }) }
}

/** What every level of this lesson keeps: the mistakes, the message and the ending. */
export function useRound(practical: string, part: string, start: string) {
  const record = useApp((s) => s.record)
  const [mistakes, setMistakes] = useState(0)
  const talk = useMessage(start)
  const [done, setDone] = useState(false)
  const stars = farmStars(mistakes)
  return {
    ...talk, done, stars,
    slip(hint: string) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      talk.say(hint)
    },
    hit(text: string, size: 1 | 2 = 2, from?: Element) {
      play(size === 2 ? 'right' : 'found')
      cheer(size, from)
      talk.say(text, true)
    },
    finish() {
      setDone(true)
      void record({ practical, part, stars, feeling: 0 })
    },
  }
}
export type Round = ReturnType<typeof useRound>

/** The praise, while an answered question still stands. */
const Praise = createContext<string | null>(null)
export const usePraise = () => useContext(Praise)

/** What was just said. With `todo`, the one thing to do now stands below it. */
export function Message({ round, todo }: { round: Pick<Round, 'message'>; todo?: string }) {
  const praise = usePraise()
  const text = praise ?? round.message
  if (todo) return <Todo said={praise ? undefined : text}>{praise ?? todo}</Todo>
  return <p className="message" role="status"><span key={text}>{text}</span></p>
}

/** Long enough to read the praise. */
const readingTime = (text: string) => Math.min(2600, 1200 + text.length * 25)
/** A second tap of the same finger does not skip the praise. */
const TAP = 350

/**
 * Praise belongs to the question that was answered, never to the next one. When `of` changes after a right answer,
 * the answered question stays with its praise for a moment, and then the next one comes with an empty line.
 * A tap goes on at once. Where a button leads on, keep `of` as it was, and the praise stays.
 */
export function Asking({ of, round, children }: { of: string | number; round: Pick<Round, 'message' | 'praised' | 'say'>; children: ReactNode }) {
  const [shown, setShown] = useState(of)
  const answered = useRef(children)
  const held = of !== shown && round.praised
  if (of !== shown && !held) setShown(of)
  const goOn = useRef(() => {})
  useEffect(() => {
    if (!held) answered.current = children
    goOn.current = () => round.say(' ')
  })
  useEffect(() => {
    if (!held) return
    const began = performance.now()
    const timer = setTimeout(() => goOn.current(), readingTime(round.message))
    // A tap on the 3D table may be an answer, so it does not skip a question that was not seen yet.
    const tap = (e: Event) => { if (performance.now() - began > TAP && !(e.target instanceof HTMLCanvasElement)) goOn.current() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.repeat) tap(e) }
    window.addEventListener('pointerdown', tap)
    window.addEventListener('keydown', key)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', tap)
      window.removeEventListener('keydown', key)
    }
  }, [held, round.message])
  return (
    <Praise value={held ? round.message : null}>
      <div className="holding" key={shown} inert={held}>{held ? answered.current : children}</div>
      <p className="keys" role="status">{held ? round.message : ''}</p>
    </Praise>
  )
}

/** Answers to choose from. Give it a `key` for each question. */
export function Ask({ options, right, hint, praise, round, onRight, wide }: {
  options: string[]; right: string | string[]; hint: string; praise: string; round: Round; onRight(option: string): void; wide?: boolean
}) {
  const [wrong, setWrong] = useState<string[]>([])
  const [given, setGiven] = useState('')
  const answer = (option: string, button: Element) => {
    if ([right].flat().includes(option)) {
      setGiven(option)
      round.hit(praise, 2, button)
      return onRight(option)
    }
    setWrong([...wrong, option])
    round.slip(hint)
  }
  return (
    <div className={wide ? 'options words one' : 'options words'}>
      {options.map((o) => <button key={o} className={wrong.includes(o) ? 'wrong' : o === given ? 'right' : ''} disabled={wrong.includes(o)} onClick={(e) => answer(o, e.currentTarget)}>{o}</button>)}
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
    if (extra) return round.slip(L(`${extra} නොගැළපේ. ${hint}`, `${extra} does not fit. ${hint}`))
    if (chosen.length < right.length) return round.slip(L(`තවත් ${right.length - chosen.length}ක් සොයා ගත යුතු ය. ${hint}`, `There are ${right.length - chosen.length} more to find. ${hint}`))
    round.hit(praise, 2, button)
    onRight()
  }
  return (
    <>
      <div className={items.length > 20 ? 'picks many' : 'picks'}>{items.map((i) => <button key={i} aria-pressed={chosen.includes(i)} onClick={() => toggle(i)}>{i}</button>)}</div>
      <button className="main" disabled={!chosen.length} onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>
    </>
  )
}
/** Leads on to the next question. Whoever answered on the keyboard presses Enter once more. */
export function Next({ last, label, onClick }: { last?: boolean; label?: string; onClick(): void }) {
  const go = () => {
    play('tap')
    onClick()
  }
  useNumberKeys({ onEnter: go })
  return <button className="main" onClick={go}>{label ?? (last ? L('ප්‍රතිඵලය බලන්න', 'See the result') : 'Next')}</button>
}
