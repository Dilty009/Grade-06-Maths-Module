import { useEffect } from 'react'

interface Keys { onDigit?(digit: number): void; onWipe?(): void; /** Left out while there is nothing to enter. */ onEnter?(): void }

/** The keyboard of a computer for whatever has number keys on the screen. */
export function useNumberKeys({ onDigit, onWipe, onEnter }: Keys) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      // A key held down wipes on, but never types or answers twice.
      if (onWipe && e.key === 'Backspace') onWipe()
      else if (e.key === 'Enter') {
        const button = e.target instanceof HTMLElement ? e.target.closest('button, a') : null
        // Back and the like keep their own Enter.
        if (button && !button.closest('.quiz')) return
        // The number key that was clicked last still has the focus, and would be pressed again.
        if (!onEnter && !button?.closest('.pad')) return
        if (!e.repeat) onEnter?.()
      } else if (onDigit && /^\d$/.test(e.key)) {
        if (!e.repeat) onDigit(Number(e.key))
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })
}
