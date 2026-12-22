import type { Progress } from './backend/types'
import { L } from './lang'
import { ACTIVITIES, LESSONS } from './practicals/catalog'

/** The three modules of the pupils' textbook. On the map each is a country, and its lessons are the islands. */
export interface Country {
  id: string
  /** From 1, as in the textbook. This is also the number the teacher's openings are saved under. */
  number: number
  /** Its name on the map. */
  name: string
  /** The name of the module in the textbook, shown small so that a child finds the same place in the book. */
  module: string
  /** The practical under which its final challenge is saved. */
  final: string
  lessons: string[]
}
/** The names of the countries, in the order of the modules. To rename a country, change it here only. */
const NAMES = [L('ඉලක්කම් දේශය', 'Number Land'), L('හැඩතල දේශය', 'Shape Land'), L('රටා රාජධානිය', 'Pattern Kingdom')]
/** Sinhala only: "in the country of ...". */
export const inside = (name: string) => (name.endsWith('ය') ? `${name.slice(0, -1)}යේ` : `${name} රටේ`)

export const COUNTRIES: Country[] = [...new Set(LESSONS.map((l) => l.module))].map((module, i) => ({
  id: `country-${i + 1}`, number: i + 1, name: NAMES[i], module, final: `final-${i + 1}`, lessons: LESSONS.filter((l) => l.module === module).map((l) => l.id),
}))
export const countryOf = (lesson: string) => COUNTRIES.findIndex((c) => c.lessons.includes(lesson) || c.final === lesson)

const LEVELS = ACTIVITIES.flatMap((a) => a.parts.map((p) => ({ lesson: a.lesson, key: `${a.id}/${p.id}` })))

/** Finished levels in some lessons, whatever the number of stars. */
export function levelsIn(lessons: string[], progress: Progress[]) {
  const finished = new Set(progress.filter((p) => p.stars > 0).map((p) => `${p.practical}/${p.part}`))
  const levels = LEVELS.filter((l) => lessons.includes(l.lesson))
  return { done: levels.filter((l) => finished.has(l.key)).length, of: levels.length }
}

/** An island: a lesson, or at the end of the country its final challenge. */
export interface Isle {
  id: string
  done: number
  of: number
  open: boolean
  /** Open for another reason than finishing the island before: it is the first, was played already, or the teacher opened the country. */
  given: boolean
}
/** Lessons with every level finished. Each gives the treasure of its island. */
export const finishedLessons = (progress: Progress[]) => LESSONS.map((l) => l.id).filter((id) => { const { done, of } = levelsIn([id], progress); return done === of })

export interface Standing {
  country: Country
  done: number
  of: number
  /** The islands can be visited. */
  open: boolean
  /** In the order in which they open. The final challenge comes last. */
  isles: Isle[]
  /** Every level is finished, so the final challenge can be played. */
  ready: boolean
  /** The final challenge is won. This is what the stamp in the passport stands for. */
  won: Progress | null
}

/**
 * How far a child has come. A country opens when the final challenge of the one before is won or when the teacher
 * opens it. Inside, each island opens when every level of the one before is finished, or all at once if the teacher
 * opened the country. What the child has already played stays open, so nobody loses what they had.
 */
export function standings(progress: Progress[], openings: number[] = []): Standing[] {
  const wins = COUNTRIES.map((c) => progress.find((p) => p.practical === c.final && p.stars > 0) ?? null)
  return COUNTRIES.map((country, i) => {
    const { done, of } = levelsIn(country.lessons, progress)
    const open = i === 0 || !!wins[i - 1] || openings.includes(country.number) || done > 0
    const ready = done === of
    const isles: Isle[] = []
    for (const id of country.lessons) {
      const levels = levelsIn([id], progress)
      const before = isles.at(-1)
      const given = open && (!before || levels.done > 0 || openings.includes(country.number))
      isles.push({ id, ...levels, given, open: given || (open && before!.done === before!.of) })
    }
    isles.push({ id: country.final, done: wins[i] ? 1 : 0, of: 1, given: !!wins[i], open: ready })
    return { country, done, of, ready, won: wins[i], open, isles }
  })
}
