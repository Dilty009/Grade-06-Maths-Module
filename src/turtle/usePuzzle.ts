import { useEffect, useState } from 'react'
import { cheer } from '../fx/bus'
import { L } from '../lang'
import { readJson, writeJson } from '../lib/storage'
import { play } from '../lib/sound'
import type { Round } from '../practicals/round'
import { useApp } from '../store'

export interface PuzzleProps { /** The part of the puzzle that is played. */ part: string; onExit(): void; onNext?: () => void }

/** Like `useRound`, but without stars: a mistake is not counted, and the child's figure is not sad about it. */
export function usePuzzle(practical: string, part: string, start: string): Round {
  const record = useApp((s) => s.record)
  const [message, setMessage] = useState(start)
  const [done, setDone] = useState(false)
  return {
    message, done, stars: 1, say: setMessage,
    slip(hint) {
      play('place')
      setMessage(hint)
    },
    hit(text, size = 2, from) {
      play(size === 2 ? 'right' : 'found')
      cheer(size, from)
      setMessage(text)
    },
    finish() {
      setDone(true)
      void record({ practical, part, stars: 1, feeling: 0 })
    },
  }
}

/** State that waits on this device until the child comes back. */
export function useKept<T>(name: string, start: T) {
  const user = useApp((s) => s.user?.id)
  const key = `g6.turtle.${user}.${name}`
  const [value, setValue] = useState<T>(() => readJson(key, start))
  useEffect(() => writeJson(key, value), [key, value])
  return [value, setValue] as const
}
export const ASK = L('කැස්බෑවාගෙන් අහන්න', 'Ask the turtle')
