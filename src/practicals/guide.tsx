import { useEffect, useState, type ReactNode } from 'react'
import { onMoment } from '../fx/bus'
import { readJson, writeJson } from '../lib/storage'
import { useApp } from '../store'

/** How often a child is shown a kind of step before being left to do it alone. */
const LESSONS = 2
/** Milliseconds without a move, after which the hand comes back to help. */
const PATIENCE = 6000

/** A step that is done on the table, and that the hand of `TapHere` can show. */
export interface Guide {
  /** Changes with every step. */
  id: string | number
  /** What is to be done, such as `pack`. A child learns it once for all levels. */
  kind: string
  /** How often it is shown, where that is not twice. */
  times?: number
  /** Not shown any more to a child who knows how, because the hand would give the answer away. */
  once?: boolean
}

const store = () => `g6.shown.${useApp.getState().user?.id ?? ''}`
const shown = () => readJson<Record<string, number>>(store(), {})
const isNew = ({ kind, times = LESSONS }: Guide) => (shown()[kind] ?? 0) < times
/** The child has done a step of this kind. */
export function learnt(kind: string) {
  const all = shown()
  if ((all[kind] ?? 0) < LESSONS) writeJson(store(), { ...all, [kind]: (all[kind] ?? 0) + 1 })
}

/**
 * Whether the hand shows how it is done. The first times a child meets a kind of step it is there at once; later only after a
 * while without a move, or after a mistake, so that it does not nag a child who knows how. It goes away while a finger is down.
 */
export function useHand(guide: Guide | null | undefined) {
  const id = guide ? `${guide.kind} ${guide.id}` : ''
  const fresh = !!guide && isNew(guide)
  const helps = !!guide && (fresh || !guide.once)
  const [now, setNow] = useState({ id, hand: fresh })
  if (now.id !== id) setNow({ id, hand: fresh })
  useEffect(() => {
    if (!helps) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const show = (hand: boolean) => setNow({ id, hand })
    const wait = () => {
      clearTimeout(timer)
      timer = setTimeout(() => show(true), PATIENCE)
    }
    const hide = () => {
      clearTimeout(timer)
      show(false)
    }
    wait()
    const stop = onMoment((m) => { if (m.kind === 'oops') show(true) })
    // Before the table hears of it, so that a wrong tap brings the hand back.
    addEventListener('pointerdown', hide, true)
    addEventListener('pointerup', wait)
    addEventListener('pointercancel', wait)
    return () => {
      clearTimeout(timer)
      stop()
      removeEventListener('pointerdown', hide, true)
      removeEventListener('pointerup', wait)
      removeEventListener('pointercancel', wait)
    }
  }, [id, helps])
  return now.hand && now.id === id && helps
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
