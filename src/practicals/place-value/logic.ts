export type Place = 'hundreds' | 'tens' | 'ones'
export const PLACES: Place[] = ['hundreds', 'tens', 'ones']
export const PLACE_VALUE: Record<Place, number> = { hundreds: 100, tens: 10, ones: 1 }

export interface CardSet {
  id: string
  digits: Record<Place, number[]>
}

// The four card groups from the student book, p. 3.
export const CARD_SETS: CardSet[] = [
  { id: 'A', digits: { hundreds: [5, 4], tens: [8, 3, 6], ones: [6, 5] } },
  { id: 'B', digits: { hundreds: [2, 8], tens: [1, 5], ones: [9, 3, 2] } },
  { id: 'C', digits: { hundreds: [3, 7, 6], tens: [2, 9], ones: [7, 4] } },
  { id: 'D', digits: { hundreds: [1, 9], tens: [0, 7, 4], ones: [8, 1] } },
]

export type Slots = Record<Place, number | null>
export const EMPTY_SLOTS: Slots = { hundreds: null, tens: null, ones: null }

/** The number the three cards make, or null while a slot is empty. */
export function numberFrom(slots: Slots): number | null {
  let total = 0
  for (const place of PLACES) {
    const digit = slots[place]
    if (digit === null) return null
    total += digit * PLACE_VALUE[place]
  }
  return total
}

export function allNumbers(set: CardSet): number[] {
  const { hundreds, tens, ones } = set.digits
  return hundreds.flatMap((h) => tens.flatMap((t) => ones.map((o) => h * 100 + t * 10 + o)))
}

export function digitsOf(n: number): Record<Place, number> {
  return { hundreds: Math.floor(n / 100) % 10, tens: Math.floor(n / 10) % 10, ones: n % 10 }
}

export interface Question {
  number: number
  place: Place
  digit: number
  options: number[]
  answer: number
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** One question per place. Skips zeros and repeated digits, which would make the question unclear. */
export function makeQuestions(set: CardSet, random: () => number = Math.random): Question[] {
  const used = new Set<number>()
  return shuffle(PLACES, random).map((place) => {
    const suitable = allNumbers(set).filter((n) => {
      const d = digitsOf(n)
      return d[place] !== 0 && new Set(Object.values(d)).size === 3
    })
    const fresh = suitable.filter((n) => !used.has(n))
    const number = shuffle(fresh.length ? fresh : suitable, random)[0]
    used.add(number)
    const digit = digitsOf(number)[place]
    return {
      number,
      place,
      digit,
      options: [digit, digit * 10, digit * 100],
      answer: digit * PLACE_VALUE[place],
    }
  })
}

/** One star for finding every number, one for 2 first-try answers, one more for all 3. */
export function starsFor(firstTryCorrect: number, questionCount: number): number {
  if (firstTryCorrect >= questionCount) return 3
  return firstTryCorrect >= questionCount - 1 ? 2 : 1
}
