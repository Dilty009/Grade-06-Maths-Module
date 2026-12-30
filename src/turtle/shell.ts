import type { Progress } from '../backend/types'
import { finishedLessons, levelsIn } from '../countries'
import { crownsWon } from '../grand'
import { L } from '../lang'
import { PARTS } from './divide'
import { MAZES } from './maze'
import { LANES, STICKS } from './multiply'
import { FIGURES } from './tarsia'
import { OWN, STARTS } from './zero'

/**
 * The further learning module of the textbook, "Let us play with numbers". It is not a country: a turtle that swims in
 * the sea carries nine puzzles on its shell. Nothing on the way through the countries waits for it.
 */
export const TITLE = L('සංඛ්‍යා සමඟ සෙල්ලම් කරමු', 'Let us play with numbers')
/** The teacher's openings are saved by country number. The turtle takes the last one that the database allows. */
export const TURTLE = 9

export interface Part { id: string; label: string }
export interface Puzzle {
  /** From 1 to 9. It is also the number on the shell. */
  number: number
  /** The practical under which its parts are saved. */
  id: string
  title: string
  about: string
  page: string
  /** The lesson after which it opens. */
  needs: string
  /** Empty while the puzzle is not made yet. */
  parts: Part[]
  /** So many finished parts light up the cell. */
  light: number
}

export const PUZZLES: Puzzle[] = [
  {
    number: 1, id: 'turtle-1', title: L('කැස්බෑවාගේ 15', "The turtle's 15"), page: '2-4', needs: 'place-value', light: 2,
    about: L('සෑම පැත්තක ම එකතුව සමාන වන සේ ගල් තබන්න.', 'Lay the stones so that every line has the same sum.'),
    parts: [{ id: '1', label: '15' }, { id: '2', label: '42' }],
  },
  {
    number: 2, id: 'turtle-2', title: L('34 මැජික් කොටුව', 'The magic square of 34'), page: '4-6', needs: 'place-value', light: 3,
    about: L('34 සැඟවී ඇති ස්ථාන සොයන්න. ඉන් පසු හිස් කොටු පුරවන්න.', 'Find where 34 is hiding. Then fill in the empty squares.'),
    parts: [{ id: '1', label: L('සොයමු', 'Find') }, ...['1', '2', '3', '4', '5', '6'].map((n) => ({ id: String(Number(n) + 1), label: n })), { id: '8', label: '65' }],
  },
  {
    number: 3, id: 'turtle-3', title: L('පැලින්ඩ්‍රොමික් යන්ත්‍රය', 'The palindrome machine'), page: '8-12', needs: 'place-value', light: 3,
    about: L('දෙපැත්තෙන් ම කියවූ විට සමාන වන සංඛ්‍යා සාදන යන්ත්‍රයකි.', 'A machine that makes numbers which read the same from both ends.'),
    parts: [{ id: '1', label: L('වචන', 'Words') }, { id: '2', label: L('මගේ 5', 'My five') }, { id: '3', label: L('යන්ත්‍රය', 'Machine') }, { id: '4', label: '168' }, { id: '5', label: '880' }],
  },
  {
    number: 4, id: 'turtle-4', title: L('ත්‍රිකෝණ ප්‍රහේලිකාව', 'The triangle puzzle'), page: '14', needs: 'operations', light: 2,
    about: L('අඩු කිරීම සහ එහි පිළිතුර ගැළපෙන සේ ත්‍රිකෝණ තබා රූප සාදන්න.', 'Match each subtraction with its answer, and make figures from triangles.'),
    parts: FIGURES.map(({ id, name }) => ({ id, label: name })),
  },
  {
    number: 5, id: 'turtle-5', title: L('බිංදුවට යන කොටු', 'Squares down to zero'), page: '15-16', needs: 'operations', light: 3,
    about: L('වෙනස සොයමින්, හතර ම 0 වන තෙක් කොටුවක් වටා කොටුවක් සාදන්න.', 'Find the differences, and build square around square until all four are 0.'),
    parts: [...STARTS.map(({ id, numbers }) => ({ id, label: String(numbers[0]) })), { id: OWN, label: L('මගේ 4', 'My four') }],
  },
  {
    number: 6, id: 'turtle-6', title: L('අඩු කිරීමේ වංකගිරිය', 'The subtraction maze'), page: '17', needs: 'operations', light: 3,
    about: L('ගලෙන් ගලට පනින්න. පනින සෑම විට ම ගලේ ඇති සංඛ්‍යාව අඩු වේ. නියමිත සංඛ්‍යාව ඉතිරි වන සේ පිටතට පැමිණෙන්න.', 'Hop from stone to stone. Each one takes its number away. Come out with the right number.'),
    parts: MAZES.map(({ id, stones, start }) => ({ id, label: String(stones[start]) })),
  },
  {
    number: 7, id: 'turtle-7', title: L('ජපන් කෝටු', 'Japanese sticks'), page: '19-23', needs: 'operations', light: 3,
    about: L('කෝටු එක මත එක තබා, කැපෙන ස්ථාන ගණන් කර ගුණ කරන්න.', 'Multiply by laying sticks across each other and counting where they cross.'),
    parts: STICKS.map(({ id, a, b }) => ({ id, label: `${a}×${b}` })),
  },
  {
    number: 8, id: 'turtle-8', title: L('චීන කොටු', 'Chinese boxes'), page: '24-26', needs: 'operations', light: 3,
    about: L('කොටු පුරවා, ඇළවල් දිගේ එකතු කර ගුණ කරන්න.', 'Multiply by filling cells and adding along the slanted lanes.'),
    parts: LANES.map(({ id, a, b }) => ({ id, label: `${a}×${b}` })),
  },
  {
    number: 9, id: 'turtle-9', title: L('7, 8, 11 සහ 13හි රහස්', 'Secrets of 7, 8, 11, 13'), page: '28-39', needs: 'factors', light: 4,
    about: L('විශාල සංඛ්‍යාවක් බෙදේ ද යන්න, නොබෙදා සොයන්න.', 'Find out whether a large number can be divided, without dividing it.'),
    parts: PARTS,
  },
]
/** How the puzzles lie on the shell: every row, column and diagonal has the sum 15. The children may find that out. */
export const LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6]

const isPuzzle = (practical: string) => practical.startsWith('turtle-')
/** Stars open clothes, and they come from the countries only: what is extra should not feel like a duty. */
export const starsOf = (progress: Progress[]) => progress.reduce((sum, p) => sum + (isPuzzle(p.practical) ? 0 : p.stars), 0)

export interface Cell { puzzle: Puzzle; open: boolean; /** Finished parts. */ done: string[]; lit: boolean }
export function shellOf(progress: Progress[], openings: number[] = []) {
  const cells = PUZZLES.map((puzzle): Cell => {
    const done = puzzle.parts.filter((part) => progress.some((p) => p.practical === puzzle.id && p.part === part.id && p.stars > 0)).map((p) => p.id)
    const lesson = levelsIn([puzzle.needs], progress)
    const open = puzzle.parts.length > 0 && (done.length > 0 || openings.includes(TURTLE) || lesson.done === lesson.of)
    return { puzzle, open, done, lit: puzzle.parts.length > 0 && done.length >= puzzle.light }
  })
  return { cells, open: cells.some((c) => c.open), lit: cells.filter((c) => c.lit).map((c) => c.puzzle.number) }
}
export type Shell = ReturnType<typeof shellOf>

/** Gifts of the turtle, by the number of lit cells. Each is an item in the wardrobe with `lesson: 'shell-3'` and so on. */
export const GIFTS = [3, 6, 9]
export const giftId = (lit: number) => `shell-${lit}`
/** The last secret opens when all nine cells are lit. It is saved under its own name, and its answer turns the shell to gold. */
export const LAST = 'turtle-secret'
export const isGolden = (progress: Progress[]) => progress.some((p) => p.practical === LAST && p.stars > 0)
/** The stamp of the turtle in the passport: when it was won, or how many cells are lit. Null before the turtle has come. */
export function sealOf(progress: Progress[], openings: number[] = []) {
  const { open, lit } = shellOf(progress, openings)
  return open ? { won: progress.find((p) => p.practical === LAST && p.stars > 0)?.updatedAt, lit: lit.length } : null
}
export type Seal = NonNullable<ReturnType<typeof sealOf>>
/** Nine cells alone are not enough for the last gift: it waits behind the secret. */
export const giftsWon = (lit: number, golden: boolean) => GIFTS.filter((n) => lit >= n && (n < 9 || golden)).map(giftId)
/** Everything whose treasure the child has a right to: finished islands, gifts of the turtle, and the crown of the champion. */
export const treasuresWon = (progress: Progress[]) => [...finishedLessons(progress), ...giftsWon(shellOf(progress).lit.length, isGolden(progress)), ...crownsWon(progress)]
