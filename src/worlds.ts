import { L } from './lang'
import { GRAND } from './grand'
import type { Progress } from './backend/types'

/** One term of the school year. Each is a planet, and the first screen after the login shows all of them. */
export interface World {
  name: string
  /** The practical that is won last on this planet. Null as long as its book is not out and there is nothing to land on. */
  last: string | null
}
export const WORLDS: World[] = [
  { name: L('පළමු වාරය', 'First term'), last: GRAND },
  { name: L('දෙවන වාරය', 'Second term'), last: null },
  { name: L('තුන්වන වාරය', 'Third term'), last: null },
]

export interface Orbit {
  /** The child can land here. */
  open: boolean
  /** The planet before is won, so only the book is missing. */
  soon: boolean
  won: boolean
}
/** A planet opens when the one before is won, and has something on it. */
export function orbits(progress: Progress[], worlds = WORLDS): Orbit[] {
  const won = worlds.map((w) => progress.some((p) => p.practical === w.last && p.stars > 0))
  return worlds.map((w, i) => {
    const reached = i === 0 || won[i - 1]
    return { open: reached && !!w.last, soon: reached && !w.last, won: won[i] }
  })
}
