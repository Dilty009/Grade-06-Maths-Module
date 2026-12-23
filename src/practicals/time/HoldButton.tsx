import { useEffect, useRef, type ReactNode } from 'react'

/** Waits this long before a press counts as holding, then goes on at this pace (milliseconds). */
const WAIT = 400
const PACE = 100
/** So many single steps before the holding gets faster. */
const SLOW = 8

/** One small step for each press. Held down it goes on by itself, first in small steps and then in big ones. */
export default function HoldButton({ label, onStep, children }: { label: string; onStep(big: boolean): void; children: ReactNode }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pressed = useRef(false)
  const step = useRef(onStep)
  useEffect(() => { step.current = onStep })
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])
  const hold = (steps: number) => {
    step.current(steps > SLOW)
    timer.current = setTimeout(() => hold(steps + 1), steps ? PACE : WAIT)
  }
  return (
    <button
      aria-label={label} className="hold"
      onPointerDown={(e) => {
        if (e.button) return
        stop()
        pressed.current = true
        hold(0)
      }}
      onPointerUp={stop} onPointerLeave={stop} onPointerCancel={() => { stop(); pressed.current = false }} onContextMenu={(e) => e.preventDefault()}
      // A press has done its step already. This is for the keyboard and for screen readers.
      onClick={() => { if (!pressed.current) onStep(false); pressed.current = false }}
    >{children}</button>
  )
}
