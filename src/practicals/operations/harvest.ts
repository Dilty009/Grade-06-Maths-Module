import { L } from '../../lang'
export interface Job {
  id: string
  /** Page of the pupils' textbook. */
  page: string
  sign: '+' | '-'
  a: number
  b: number
  story: string
  /** Rupees are shown as coins and notes, everything else as goods. */
  money?: boolean
}

// Stories and sums of the pupils' textbook, column by column from the ones.
export const ADDITIONS: Job[] = [
  { id: '1', page: '27-28', sign: '+', a: 1850, b: 1400, money: true, story: L('සිතුම්ගේ පියා ගොම පොහොර ට්‍රැක්ටරයකට රු. 1 850ක් ද, කොම්පෝස්ට් මලු දෙකකට රු. 1 400ක් ද වැය කළේ ය. මුළු වියදම කීය ද?', 'Sithum\'s father spent Rs. 1 850 on a tractor full of cow dung and Rs. 1 400 on two bags of compost. How much is that in total?') },
  { id: '2', page: '28', sign: '+', a: 65589, b: 14503, story: L('එකතු කරන්න: 65 589 + 14 503', 'Add: 65 589 + 14 503') },
  { id: '3', page: '29', sign: '+', a: 7305, b: 1897, story: L('එකතු කරන්න: 7 305 + 1 897', 'Add: 7 305 + 1 897') },
  { id: '4', page: '29', sign: '+', a: 321009, b: 103117, story: L('එකතු කරන්න: 321 009 + 103 117', 'Add: 321 009 + 103 117') },
  { id: '5', page: '29', sign: '+', a: 122448, b: 77553, story: L('ශ්‍රී ලංකාවේ කුඩා වතු හිමියන්ට තේ හෙක්ටයාර 122 448ක් ද, තේ වතුවලට හෙක්ටයාර 77 553ක් ද අයත් ය. මුළු හෙක්ටයාර ගණන කීය ද?', 'Tea plantations in Sri Lanka: small holders have 122 448 hectares, and the government has 77 553 hectares. What is the total area?') },
]
export const SUBTRACTIONS: Job[] = [
  { id: '1', page: '30-31', sign: '-', a: 32483, b: 12268, money: true, story: L('සිතුම්ගේ පවුලේ අය එළවළු සඳහා, ගෙවත්ත වගා කිරීමට පෙර වර්ෂයේ රු. 32 483ක් ද, පසු වර්ෂයේ රු. 12 268ක් ද වැය කළහ. වියදම කොපමණ අඩු වී තිබේ ද?', 'Sithum\'s family spent Rs. 32 483 on vegetables in the year before growing their home garden, and Rs. 12 268 in the year after. How much less is that?') },
  { id: '2', page: '32', sign: '-', a: 4508, b: 1265, story: L('අඩු කරන්න: 4 508 - 1 265', 'Subtract: 4 508 - 1 265') },
  { id: '3', page: '32', sign: '-', a: 61033, b: 7286, story: L('අඩු කරන්න: 61 033 - 7 286', 'Subtract: 61 033 - 7 286') },
  { id: '4', page: '32', sign: '-', a: 23100, b: 12708, story: L('අඩු කරන්න: 23 100 - 12 708', 'Subtract: 23 100 - 12 708') },
  { id: '5', page: '32', sign: '-', a: 854167, b: 481959, story: L('අඩු කරන්න: 854 167 - 481 959', 'Subtract: 854 167 - 481 959') },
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

/** The first tray on the left of the current one that has something to open. */
function nearest(farm: Farm) {
  let place = farm.column + 1
  while (!countIn(farm, place)) place++
  return place
}

/** The one thing to do now, and the tray to press for it. `write` is done with the number keys. */
export interface Step { act: 'pack' | 'open' | 'take' | 'write'; place: number }
export function stepOf(farm: Farm): Step | null {
  const { column, columns, job } = farm
  if (column >= columns) return null
  const count = countIn(farm, column)
  if (job.sign === '+') return { act: count > 9 ? 'pack' : 'write', place: column }
  if (count < toTake(farm)) return { act: 'open', place: nearest(farm) }
  return { act: toTake(farm) ? 'take' : 'write', place: column }
}

/** One in a tray becomes ten in the tray on its right, when the current column has too few. */
export function unpack(farm: Farm, place: number): Move {
  if (place < farm.column) return { no: 'other' }
  if (countIn(farm, farm.column) >= toTake(farm)) return { no: 'enough' }
  if (place !== nearest(farm)) return { no: 'nearer' }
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
