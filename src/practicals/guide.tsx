import { useEffect, useState, type ReactNode } from 'react'
import { readJson, writeJson } from '../lib/storage'
import { useApp } from '../store'

/** How often a child is shown a kind of step before being left to do it alone. */
const LESSONS = 2
/** Milliseconds without a move, after which the hand comes back to help. */
const PATIENCE = 6000

/**
 * When the hand shows where to press. The first times a child meets a kind of step it is there at once; later only after a
 * while without a move, or after a press in the wrong place, so that it does not nag a child who knows how.
 * `step` changes with every step, `kind` is what is to be done in it.
 */
export function useHand(step: string, kind: string | null) {
  const user = useApp((s) => s.user?.id ?? '')
  const key = `g6.shown.${user}`
  const known = (k: string) => (readJson<Record<string, number>>(key, {})[k] ?? 0) >= LESSONS
  const [now, setNow] = useState({ step, hand: kind !== null && !known(kind) })
  if (now.step !== step) setNow({ step, hand: kind !== null && !known(kind) })
  useEffect(() => {
    if (!kind) return
    const timer = setTimeout(() => setNow({ step, hand: true }), PATIENCE)
    return () => clearTimeout(timer)
  }, [step, kind])
  return {
    hand: now.hand && kind !== null,
    /** A press in the wrong place: shows it again at once. */
    help: () => setNow({ step, hand: true }),
    /** The child has done such a step. */
    learnt(k: string) {
      const shown = readJson<Record<string, number>>(key, {})
      if ((shown[k] ?? 0) < LESSONS) writeJson(key, { ...shown, [k]: (shown[k] ?? 0) + 1 })
    },
  }
}

/** The one thing to do now, in the same place for every step, below what was just said about the last one. */
export function Todo({ said, children }: { said?: string; children: string }) {
  return (
    <div className="todo" role="status">
      {said?.trim() && <small key={said}>{said}</small>}
      <b key={children}>{children.replace(/ ද\?/g, '\u00a0ද?')}</b>
    </div>
  )
}

/** Number keys, or in the same place one big button while something else than a number is wanted. */
export function KeysOr({ action, onAction, children }: { action: string | null; onAction(): void; children: ReactNode }) {
  return (
    <div className="keysor">
      <div className={action ? 'waits' : ''} inert={!!action}>{children}</div>
      {action && <button className="main act" key={action} onClick={onAction}>{action}</button>}
    </div>
  )
}
