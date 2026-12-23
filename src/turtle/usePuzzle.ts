import { useEffect, useState } from 'react'
import { cheer } from '../fx/bus'
import { L } from '../lang'
import { readJson, writeJson } from '../lib/storage'
import { play } from '../lib/sound'
import { useMessage, type Round } from '../practicals/round'
import { useApp } from '../store'

export interface PuzzleProps { /** The part of the puzzle that is played. */ part: string; onExit(): void; onNext?: () => void }

/** Like `useRound`, but without stars: a mistake is not counted, and the child's figure is not sad about it. */
export function usePuzzle(practical: string, part: string, start: string): Round {
  const record = useApp((s) => s.record)
  const talk = useMessage(start)
  const [done, setDone] = useState(false)
  return {
    ...talk, done, stars: 1,
    slip(hint) {
      play('place')
      talk.say(hint)
    },
    hit(text, size = 2, from) {
      play(size === 2 ? 'right' : 'found')
      cheer(size, from)
      talk.say(text, true)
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
