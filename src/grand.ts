import { L } from './lang'
import type { Progress } from './backend/types'
import { LESSONS } from './practicals/catalog'
import type { Standing } from './countries'

/** The practical under which the grand challenge, with questions from every country, is saved. */
export const GRAND = 'final-world'
export const GRAND_LABEL = L('මහා අභියෝගය', 'Grand challenge')

export interface Grand {
  /** Every level of every country is finished: the islands light up and golden bridges join the countries. */
  bright: boolean
  /** Every country is won: the palace rises where the bridges meet, and the grand challenge can be played. */
  open: boolean
  /** The child is the champion, and has a right to the golden crown. */
  won: Progress | null
}
export function grandOf(standing: Standing[], progress: Progress[]): Grand {
  const won = progress.find((p) => p.practical === GRAND && p.stars > 0) ?? null
  const open = !!won || standing.every((s) => s.won)
  return { won, open, bright: open || standing.every((s) => s.ready) }
}
/** The crown is a thing for the character like the treasures of the islands. */
export const crownsWon = (progress: Progress[]) => (progress.some((p) => p.practical === GRAND && p.stars > 0) ? [GRAND] : [])
export const ISLANDS = LESSONS.length
