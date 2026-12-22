import type { Progress } from './backend/types'
import { ACTIVITIES, LESSONS } from './practicals/catalog'

/** The three modules of the pupils' textbook. On the map each is a country, and its lessons are the islands. */
export interface Country {
  id: string
  /** From 1, as in the textbook. This is also the number the teacher's openings are saved under. */
  number: number
  name: string
  /** The practical under which its final challenge is saved. */
  final: string
  lessons: string[]
}
export const COUNTRIES: Country[] = [...new Set(LESSONS.map((l) => l.module))].map((name, i) => ({
  id: `country-${i + 1}`, number: i + 1, name, final: `final-${i + 1}`, lessons: LESSONS.filter((l) => l.module === name).map((l) => l.id),
}))
export const countryOf = (lesson: string) => COUNTRIES.findIndex((c) => c.lessons.includes(lesson) || c.final === lesson)

const LEVELS = ACTIVITIES.flatMap((a) => a.parts.map((p) => ({ lesson: a.lesson, key: `${a.id}/${p.id}` })))

/** Finished levels in some lessons, whatever the number of stars. */
export function levelsIn(lessons: string[], progress: Progress[]) {
  const finished = new Set(progress.filter((p) => p.stars > 0).map((p) => `${p.practical}/${p.part}`))
  const levels = LEVELS.filter((l) => lessons.includes(l.lesson))
  return { done: levels.filter((l) => finished.has(l.key)).length, of: levels.length }
}

export interface Standing {
  country: Country
  done: number
  of: number
  /** The islands can be visited. */
  open: boolean
  /** Every level is finished, so the final challenge can be played. */
  ready: boolean
  /** The final challenge is won. This is what the stamp in the passport stands for. */
  won: Progress | null
}

/**
 * How far a child has come. A country opens when the final challenge of the one before is won or when the teacher
 * opens it. One where the child has already played stays open, so nobody loses what they had.
 */
export function standings(progress: Progress[], openings: number[] = []): Standing[] {
  const wins = COUNTRIES.map((c) => progress.find((p) => p.practical === c.final && p.stars > 0) ?? null)
  return COUNTRIES.map((country, i) => {
    const { done, of } = levelsIn(country.lessons, progress)
    return { country, done, of, ready: done === of, won: wins[i], open: i === 0 || !!wins[i - 1] || openings.includes(country.number) || done > 0 }
  })
}
