import { createContext } from 'react'
import type { Progress } from './backend/types'
import type { Standing } from './countries'
import { finishedLessons } from './countries'
import type { Grand } from './grand'
import { treasureIn } from './wardrobe'

/** What a child does next, so that nobody has to guess it. */
export interface Stop {
  kind: 'isle' | 'final' | 'country' | 'grand'
  /** The practical to open. For a country, the island where the child arrives. */
  id: string
  /** Counted from 0. For the grand challenge it does not matter. */
  country: number
  /** Not played yet, or already begun. */
  begun: boolean
}

/** The next thing to do for a child who is in this country: an island, its final challenge, another country, the grand challenge, or nothing more. */
export function nextStop(standing: Standing[], grand: Grand, country: number): Stop | null {
  const here = standing[country]
  const isle = here.isles.find((i) => i.open && i.done < i.of)
  if (isle) return { kind: isle.id === here.country.final ? 'final' : 'isle', id: isle.id, country, begun: isle.done > 0 }
  const left = (i: number) => standing[i].open && !standing[i].won
  const others = [...standing.keys()].filter(left)
  const to = others.find((i) => i > country) ?? others[0]
  if (to !== undefined && to !== country) return { kind: 'country', id: (standing[to].isles.find((i) => i.open && i.done < i.of) ?? standing[to].isles[0]).id, country: to, begun: standing[to].done > 0 }
  return grand.open && !grand.won ? { kind: 'grand', id: '', country, begun: false } : null
}

/** The island is finished, and its treasure chest was not opened yet. */
export const treasureWaits = (lesson: string, progress: Progress[], chests: string[]) => finishedLessons(progress).includes(lesson) && !!treasureIn(lesson) && !chests.includes(lesson)

/** The ways that lead out of a lesson. */
export interface Ways {
  /** To the map of this country, where the child stands on this island. The map then shows what is new, such as a treasure. */
  toMap(country: number | null, island?: string): void
  /** Straight into another island or challenge. */
  toIsle(id: string, country: number): void
}
export const WaysOut = createContext<Ways>({ toMap() {}, toIsle() {} })
