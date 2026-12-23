/** Moments that the island, the child's character and the confetti all react to together. */
export type Moment =
  | { kind: 'deal' }
  | { kind: 'oops' }
  /** 1: a small find, 2: a right answer, 3: a finished level. */
  | { kind: 'cheer'; size: 1 | 2 | 3; x: number; y: number; word?: string }

const listeners = new Set<(moment: Moment) => void>()

export function onMoment(listener: (moment: Moment) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
const tell = (moment: Moment) => listeners.forEach((listener) => listener(moment))

/** The cards, coins or tiles of a new level are thrown on to the table. */
export const deal = () => tell({ kind: 'deal' })
export const oops = () => tell({ kind: 'oops' })

/** Celebrates from the middle of an element, or from the middle of the screen. `word` takes the place of the praise that size 2 picks at random. */
export function cheer(size: 1 | 2 | 3, from?: Element | null, word?: string) {
  const box = from?.getBoundingClientRect()
  tell({
    kind: 'cheer', size, word,
    x: box ? box.left + box.width / 2 : innerWidth / 2,
    y: box ? box.top + box.height / 2 : innerHeight * 0.4,
  })
}
