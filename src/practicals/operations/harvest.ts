export interface Job { id: string; sign: '+' | '-'; a: number; b: number; story: string }

// In the steps of the student book, pp. 28-32: from four digits up to six, column by column from the ones.
export const ADDITIONS: Job[] = [
  { id: '1', sign: '+', a: 1476, b: 2318, story: 'උදේ තක්කාලි 1 476ක් නෙළුවා, හවස 2 318ක් නෙළුවා. ඔක්කොම කීයද?' },
  { id: '2', sign: '+', a: 5637, b: 2895, story: 'පරණ කොටුවෙන් තක්කාලි 5 637යි, අලුත් කොටුවෙන් 2 895යි. ඔක්කොම කීයද?' },
  { id: '3', sign: '+', a: 36478, b: 25304, story: 'ජනවාරි මාසේ තක්කාලි 36 478යි, පෙබරවාරි මාසේ 25 304යි. ඔක්කොම කීයද?' },
  { id: '4', sign: '+', a: 58746, b: 27965, story: 'ලොරි දෙකක තක්කාලි 58 746යි, 27 965යි තියෙනවා. ඔක්කොම කීයද?' },
  { id: '5', sign: '+', a: 240853, b: 168479, story: 'ගොවිපොළවල් දෙකක අස්වැන්න 240 853යි, 168 479යි. ඔක්කොම කීයද?' },
]
export const SUBTRACTIONS: Job[] = [
  { id: '1', sign: '-', a: 3482, b: 1257, story: 'තක්කාලි 3 482කින් 1 257ක් විකුණුවා. ඉතිරි කීයද?' },
  { id: '2', sign: '-', a: 6325, b: 2748, story: 'තක්කාලි 6 325කින් 2 748ක් ලොරියට පැටෙව්වා. ඉතිරි කීයද?' },
  { id: '3', sign: '-', a: 45061, b: 18724, story: 'තක්කාලි 45 061කින් 18 724ක් පොළට යැව්වා. ඉතිරි කීයද?' },
  { id: '4', sign: '-', a: 50300, b: 23146, story: 'තක්කාලි 50 300කින් 23 146ක් යාළුවන්ට බෙදුවා. ඉතිරි කීයද?' },
  { id: '5', sign: '-', a: 600205, b: 284637, story: 'තක්කාලි 600 205කින් 284 637ක් කර්මාන්තශාලාවට දුන්නා. ඉතිරි කීයද?' },
]

export const resultOf = (job: Job) => (job.sign === '+' ? job.a + job.b : job.a - job.b)
/** The digits of a number from the right, with noughts up to the wanted length. */
export const fromRight = (n: number, length: number) => Array.from({ length }, (_, place) => Math.floor(n / 10 ** place) % 10)
export const columnsOf = (job: Job) => String(Math.max(job.a, resultOf(job))).length

/** Rows of three in a tray: 0-8 for the first number, 9-18 for the second or for an opened crate, 19 for a carried one. */
export const CARRIED = 19

export interface Piece {
  id: number
  place: number
  slot: number
  /** Packed pieces go together in the middle of a tray and turn into something else. */
  state: 'here' | 'packed' | 'taken'
  /** The tray in whose middle it is packed, or in whose middle it appeared. */
  tray?: number
}

export interface Farm {
  job: Job
  columns: number
  pieces: Piece[]
  /** The column being worked on, from the right. */
  column: number
  /** Whether the second number has been taken away in this column. */
  taken: boolean
  /** Written answers, from the right. */
  digits: number[]
  /** What is written small above a column: a carried 1, or what is there after opening a crate. */
  notes: (number | null)[]
}

export type Reason = 'few' | 'pack' | 'open' | 'nearer' | 'enough' | 'take' | 'count' | 'other'
export type Move = { farm: Farm } | { no: Reason }

export const pieceIn = (farm: Farm, place: number) => farm.pieces.filter((p) => p.state === 'here' && p.place === place)
export const countIn = (farm: Farm, place: number) => pieceIn(farm, place).length
const second = (farm: Farm, place: number) => fromRight(farm.job.b, farm.columns)[place]
/** What must still be taken away from the current column. */
export const toTake = (farm: Farm) => (farm.job.sign === '-' && !farm.taken ? second(farm, farm.column) : 0)

export function startFarm(job: Job): Farm {
  const columns = columnsOf(job)
  const pieces: Piece[] = []
  const lay = (n: number, from: number) => fromRight(n, columns).forEach((digit, place) => {
    for (let i = 0; i < digit; i++) pieces.push({ id: pieces.length, place, slot: from + i, state: 'here' })
  })
  lay(job.a, 0)
  if (job.sign === '+') lay(job.b, 9)
  return { job, columns, pieces, column: 0, taken: false, digits: [], notes: Array.from({ length: columns }, () => null) }
}

/** Ten in the current tray become one in the next. */
export function pack(farm: Farm): Move {
  const here = pieceIn(farm, farm.column)
  if (here.length < 10) return { no: 'few' }
  const going = new Set([...here].sort((a, b) => b.slot - a.slot).slice(0, 10).map((p) => p.id))
  let slot = 0
  const pieces = farm.pieces.map((p): Piece => {
    if (going.has(p.id)) return { ...p, state: 'packed', tray: farm.column }
    return p.state === 'here' && p.place === farm.column ? { ...p, slot: slot++ } : p
  })
  pieces.push({ id: pieces.length, place: farm.column + 1, slot: CARRIED, state: 'here', tray: farm.column })
  return { farm: { ...farm, pieces, notes: farm.notes.map((n, i) => (i === farm.column + 1 ? 1 : n)) } }
}

/** One in a tray becomes ten in the tray on its right, when the current column has too few. */
export function unpack(farm: Farm, place: number): Move {
  if (place < farm.column) return { no: 'other' }
  if (countIn(farm, farm.column) >= toTake(farm)) return { no: 'enough' }
  let nearest = farm.column + 1
  while (!countIn(farm, nearest)) nearest++
  if (place !== nearest) return { no: 'nearer' }
  const gone = pieceIn(farm, place).sort((a, b) => b.slot - a.slot)[0]
  const pieces = farm.pieces.map((p): Piece => (p === gone ? { ...p, state: 'packed', tray: place - 1 } : p))
  for (let i = 0; i < 10; i++) pieces.push({ id: pieces.length, place: place - 1, slot: 9 + i, state: 'here', tray: place - 1 })
  const next = { ...farm, pieces }
  return { farm: { ...next, notes: farm.notes.map((n, i) => (i === place || i === place - 1 ? countIn(next, i) : n)) } }
}

export function take(farm: Farm): Move {
  const wanted = toTake(farm)
  if (!wanted) return { no: 'other' }
  const here = pieceIn(farm, farm.column)
  if (here.length < wanted) return { no: 'open' }
  const going = new Set([...here].sort((a, b) => b.slot - a.slot).slice(0, wanted).map((p) => p.id))
  return { farm: { ...farm, taken: true, pieces: farm.pieces.map((p) => (going.has(p.id) ? { ...p, state: 'taken' as const } : p)) } }
}

/** Touching a tray does the one thing that can be done there. */
export function touch(farm: Farm, place: number): Move {
  if (farm.column >= farm.columns) return { no: 'other' }
  if (farm.job.sign === '+') return place === farm.column ? pack(farm) : { no: 'other' }
  return place === farm.column ? take(farm) : unpack(farm, place)
}

export function writeDigit(farm: Farm, digit: number): Move {
  const count = countIn(farm, farm.column)
  if (farm.job.sign === '+' && count > 9) return { no: 'pack' }
  if (toTake(farm)) return { no: count < toTake(farm) ? 'open' : 'take' }
  if (digit !== count) return { no: 'count' }
  return { farm: { ...farm, digits: [...farm.digits, digit], column: farm.column + 1, taken: false } }
}

/** One slip is forgiven, since there are many columns. */
export const farmStars = (mistakes: number) => (mistakes < 2 ? 3 : mistakes < 4 ? 2 : 1)
