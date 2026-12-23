import { createContext } from 'react'
import type { Progress } from './backend/types'
import type { Standing } from './countries'
import { finishedLessons } from './countries'
import type { Grand } from './grand'
import type { Journey } from './journey'
import { ACTIVITIES } from './practicals/catalog'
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

/** The island or final challenge that was played last, or null. */
function lastPlayed(standing: Standing[], progress: Progress[]) {
  for (const { practical } of [...progress].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
    const id = ACTIVITIES.find((a) => a.id === practical)?.lesson ?? practical
    const country = standing.findIndex((s) => s.isles.some((i) => i.id === id))
    if (country >= 0) return { id, country }
  }
  return null
}

/** Where a child goes on who has been away from the lessons: to what was begun last, if it is not finished, or to what comes after it. */
export function whereLeft(standing: Standing[], grand: Grand, progress: Progress[]): Stop | null {
  const last = lastPlayed(standing, progress)
  if (!last) return nextStop(standing, grand, 0)
  const isle = standing[last.country].isles.find((i) => i.id === last.id)!
  if (isle.open && isle.done < isle.of) return { kind: last.id === standing[last.country].country.final ? 'final' : 'isle', id: last.id, country: last.country, begun: true }
  return nextStop(standing, grand, last.country)
}

/** Leads there. The map shows how an island or a country opens; once that was seen, or where nothing has to open, the way is straight. `from` is the island where the child stands on the map. */
export function follow(stop: Stop | null, standing: Standing[], { opened, isles }: Pick<Journey, 'opened' | 'isles'>, { toMap, toIsle }: Ways, from?: string) {
  if (!stop || stop.kind === 'grand') return toMap(null)
  const { country, isles: all } = standing[stop.country]
  if (stop.kind === 'country') return toMap(stop.country, stop.id)
  if (!opened.includes(country.number)) return toMap(null)
  if (stop.begun || isles.includes(stop.id) || all[0].id === stop.id) return toIsle(stop.id, stop.country)
  // It opens beside the island before it.
  toMap(stop.country, from ?? all[all.findIndex((i) => i.id === stop.id) - 1].id)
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
