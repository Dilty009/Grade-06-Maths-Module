import { EN, L } from '../../lang'
import { shuffle } from './logic'
import { AT_PLACES } from './zones'

export interface Race {
  id: string
  name: string
  size: number
  /** The grid and the questions printed in the pupils' textbook. The others are made afresh for every race. */
  book?: boolean
  /** Lengths that are asked for by the name of their highest place. */
  lengths: number[]
  extremes: ('largest' | 'smallest')[]
}

// The race of the pupils' textbook, pp. 18-20, and two smaller ones for more practice.
export const RACES: Race[] = [
  { id: '1', name: L('පොතේ කොටුව', 'The grid in the book'), size: 12, book: true, lengths: [9, 10, 11, 12], extremes: ['largest', 'smallest'] },
  { id: '2', name: L('පුහුණුව 8 × 8', 'Practice 8 × 8'), size: 8, lengths: [6, 8], extremes: ['largest'] },
  { id: '3', name: L('පුහුණුව 10 × 10', 'Practice 10 × 10'), size: 10, lengths: [8, 9, 10], extremes: ['smallest'] },
]
const BOOK_ROWS = [
  '54012■■130■5', '65■727218■57', '397■55055775', '589650005■62', '0■566■673149', '355666748993',
  '545■■359550■', '54351155■857', '810459204795', '502978459■■0', '■39189016728', '■8723■■92047',
]
export const SECONDS_A_QUESTION = 60
/** The book gives ten minutes. */
export const limitOf = (race: Race, questions: number) => (race.book ? 600 : questions * SECONDS_A_QUESTION)

/** A number in the grid: from one black square (or the edge) to the next. */
export interface Run { cells: number[]; number: number; down: boolean }
export interface Task { ask: string; answers: Run[]; hint(run: Run): string }
export interface Grid { size: number; cells: (number | null)[]; runs: Run[]; tasks: Task[] }

const TENS_ALONE = ['', '', 'විස්ස', 'තිහ', 'හතළිහ', 'පනහ', 'හැට', 'හැත්තෑව', 'අසූව', 'අනූව']
const TENS = ['', '', 'විසි', 'තිස්', 'හතළිස්', 'පනස්', 'හැට', 'හැත්තෑ', 'අසූ', 'අනූ']
const ONES_ALONE = ['', 'එක', 'දෙක', 'තුන', 'හතර', 'පහ', 'හය', 'හත', 'අට', 'නවය']
const ONES = ['', 'එක්', 'දෙ', 'තුන්', 'හතර', 'පන්', 'හය', 'හත්', 'අට', 'නව']
const HUNDREDS = ['', 'එකසිය', 'දෙසිය', 'තුන්සිය', 'හාරසිය', 'පන්සිය', 'හයසිය', 'හත්සිය', 'අටසිය', 'නවසිය']

const TENS_EN = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const ONES_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
/** As the English textbook writes them, without hyphens: "ninety two thousand forty seven". */
const inEnglish = ([a, b, c, d, e]: number[]) =>
  [TENS_EN[a], ONES_EN[b], 'thousand', c && `${ONES_EN[c]} hundred`, TENS_EN[d], ONES_EN[e]].filter(Boolean).join(' ')

/** A five-digit number in words, such as "අනූ දෙදහස් හතළිස් හත". Null for the few with irregular names. */
export function inWords(n: number): string | null {
  const [a, b, c, d, e] = [...String(n)].map(Number)
  if (n < 20000 || n > 99999 || b === 0 || d === 1 || (d === 0 && e === 0)) return null
  if (EN) return inEnglish([a, b, c, d, e])
  const thousands = `${TENS[a]} ${b === 2 ? 'දෙදහස්' : `${ONES[b]} දහස්`}`
  const rest = d === 0 ? ONES_ALONE[e] : e === 0 ? TENS_ALONE[d] : `${TENS[d]} ${ONES_ALONE[e]}`
  return [thousands, HUNDREDS[c], rest].filter(Boolean).join(' ')
}

export const lengthOf = (run: Run) => run.cells.length
export const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10
const placeName = (place: number) => L(AT_PLACES[place].slice(0, -1), AT_PLACES[place])

export function findRuns(cells: (number | null)[], size: number): Run[] {
  const runs: Run[] = []
  for (const down of [false, true]) {
    for (let line = 0; line < size; line++) {
      let run: number[] = []
      for (let i = 0; i <= size; i++) {
        const cell = down ? i * size + line : line * size + i
        if (i < size && cells[cell] !== null) {
          run.push(cell)
          continue
        }
        if (run.length > 1) runs.push({ cells: run, number: Number(run.map((c) => cells[c]).join('')), down })
        run = []
      }
    }
  }
  return runs
}

const ofLength = (runs: Run[], length: number) => runs.filter((r) => lengthOf(r) === length)

function byWords(run: Run, words: string): Task {
  const length = lengthOf(run)
  const first = [L('ඒකක', 'units'), L('දහස්', 'thousands'), L('මිලියන', 'millions'), L('බිලියන', 'billions')][Math.ceil(length / 3) - 1]
  return {
    ask: L(`"${words}" යන සංඛ්‍යාව සොයන්න`, `Find "${words}"`), answers: [run],
    hint: (r) => lengthOf(r) === length ? L('එක් එක් කලාපය වෙන වෙන ම කියවා බලන්න', 'Try reading the zones one by one') : L(`මෙම සංඛ්‍යාවේ ඉලක්කම් ${length}ක් ඇත. ${first} කලාපයෙන් ආරම්භ කරන්න`, `This number has ${length} digits. Start from the ${first} zone`),
  }
}
const byDigit = (runs: Run[], place: number, digit: number): Task => ({
  ask: L(`${AT_PLACES[place]} ${digit} ඉලක්කම ඇති සංඛ්‍යාවක් සොයන්න`, `Find a number that has ${digit} in the ${AT_PLACES[place]}`),
  answers: runs.filter((r) => lengthOf(r) > place && digitAt(r.number, place) === digit),
  hint: (run) => lengthOf(run) > place
    ? L(`ඔබ තේරූ සංඛ්‍යාවේ ${AT_PLACES[place]} ඇත්තේ ${digitAt(run.number, place)} ය`, `Your number has ${digitAt(run.number, place)} in the ${AT_PLACES[place]}`)
    : L(`ඔබ තේරූ සංඛ්‍යාවේ ${placeName(place)} දක්වා ඉලක්කම් නැත`, `Your number does not reach the ${placeName(place)}`),
})
const byLength = (runs: Run[], length: number): Task => ({
  ask: L(`${placeName(length - 1)} තෙක් ඉලක්කම් ඇති සංඛ්‍යාවක් සොයන්න`, `Find a number that has digits only up to the ${placeName(length - 1)}`), answers: ofLength(runs, length),
  hint: (run) => lengthOf(run) < length
    ? L(`ඔබ තේරූ සංඛ්‍යාවේ ඉලක්කම් ඇත්තේ ${placeName(lengthOf(run) - 1)} තෙක් පමණි`, `Your number goes only up to the ${placeName(lengthOf(run) - 1)}`)
    : L(`ඔබ තේරූ සංඛ්‍යාවේ ${placeName(lengthOf(run) - 1)} තෙක් ඉලක්කම් ඇත. එය අවශ්‍ය ප්‍රමාණයට වඩා වැඩි ය`, `Your number goes up to the ${placeName(lengthOf(run) - 1)}, and that is too far`),
})
function byRank(runs: Run[], length: number, want: 'largest' | 'smallest'): Task {
  const numbers = ofLength(runs, length).map((r) => r.number)
  const best = want === 'largest' ? Math.max(...numbers) : Math.min(...numbers)
  return {
    ask: L(`${placeName(length - 1)} තෙක් ඉලක්කම් ඇති ${want === 'largest' ? 'විශාල ම' : 'කුඩා ම'} සංඛ්‍යාව සොයන්න`, `Find the ${want} number that has digits only up to the ${placeName(length - 1)}`),
    answers: runs.filter((r) => r.number === best && lengthOf(r) === length),
    hint: (run) => lengthOf(run) === length
      ? L(`මීටත් වඩා ${want === 'largest' ? 'විශාල' : 'කුඩා'} සංඛ්‍යාවක් ඇත`, `There is one that is even ${want === 'largest' ? 'larger' : 'smaller'}`)
      : L(`ඉලක්කම් ${length}ක් ඇති සංඛ්‍යා පමණක් බලන්න`, `Look only at numbers with ${length} digits`),
  }
}

/** The printed grid, with the questions of the book in their order. */
export function bookGrid(): Grid {
  const cells = BOOK_ROWS.flatMap((row) => [...row].map((c) => (c === '■' ? null : Number(c))))
  const size = BOOK_ROWS.length
  // A few stretches begin with 0, so they are not numbers of that length.
  const runs = findRuns(cells, size).filter((r) => cells[r.cells[0]] !== 0)
  const named = (n: number, words: string) => byWords(runs.find((r) => r.number === n)!, words)
  return {
    size, cells, runs,
    tasks: [
      named(57649059, L('පනස් හත් මිලියන හයසිය හතළිස් නව දහස් පනස් නවය', 'Fifty seven million six hundred forty nine thousand fifty nine')),
      named(589650005, L('පන්සිය අසූ නව මිලියන හයසිය පනස් දහස් පහ', 'Five hundred eighty nine million six hundred fifty thousand five')),
      named(92047, L('අනූ දෙදහස් හතළිස් හත', 'Ninety two thousand forty seven')),
      ...[9, 10, 11, 12].map((length) => byLength(runs, length)),
      byDigit(runs, 6, 6), byRank(runs, 5, 'largest'), byRank(runs, 5, 'smallest'), byRank(runs, 8, 'largest'),
    ],
  }
}

const pick = <T,>(list: T[], random: () => number) => list[Math.floor(random() * list.length)]

function tryGrid(race: Race, random: () => number): Grid | null {
  const { size } = race
  const black = new Set<number>()
  const kept = new Set<number>()
  // One row, at least, for each length that will be asked.
  const rows = Array.from({ length: size }, (_, i) => i).sort(() => random() - 0.5)
  race.lengths.forEach((length, i) => {
    const from = Math.floor(random() * (size - length + 1))
    for (let c = 0; c < size; c++) {
      const cell = rows[i] * size + c
      if (c === from - 1 || c === from + length) black.add(cell)
      else if (c >= from && c < from + length) kept.add(cell)
    }
  })
  for (let cell = 0; cell < size * size; cell++) if (!kept.has(cell) && random() < 0.17) black.add(cell)
  // Half of the grids are turned over, so that long numbers also run down.
  const turned = random() < 0.5
  const cells = Array.from({ length: size * size }, (_, cell) =>
    black.has(turned ? (cell % size) * size + Math.floor(cell / size) : cell) ? null : Math.floor(random() * 10))
  for (const run of findRuns(cells, size)) if (cells[run.cells[0]] === 0) cells[run.cells[0]] = 1 + Math.floor(random() * 9)
  const runs = findRuns(cells, size)
  const named = runs.filter((r) => inWords(r.number) && runs.filter((o) => o.number === r.number).length === 1)
  if (!named.length) return null
  const spoken = pick(named, random)
  const tasks: Task[] = [byWords(spoken, inWords(spoken.number)!)]

  const place = race.size === 8 ? 5 : 6
  const long = runs.filter((r) => lengthOf(r) > place && digitAt(r.number, place) > 0)
  if (!long.length) return null
  tasks.push(byDigit(runs, place, digitAt(pick(long, random).number, place)))

  for (const length of race.lengths) {
    if (!ofLength(runs, length).length) return null
    tasks.push(byLength(runs, length))
  }

  let lengths = [4, 5, 6, 7, 8].filter((l) => {
    const all = ofLength(runs, l)
    const numbers = new Set(all.map((r) => r.number))
    return numbers.size > 2 && numbers.size < 7 && numbers.size === all.length
  })
  for (const want of race.extremes) {
    if (!lengths.length) return null
    const length = pick(lengths, random)
    lengths = lengths.filter((l) => l !== length)
    tasks.push(byRank(runs, length, want))
  }
  return { size, cells, runs, tasks: [tasks[0], ...shuffle(tasks.slice(1))] }
}

export function makeGrid(race: Race, random: () => number = Math.random): Grid {
  if (race.book) return bookGrid()
  for (;;) {
    const grid = tryGrid(race, random)
    if (grid) return grid
  }
}

/** The cells from one square to another, along the row or the column that the finger mostly followed. */
export function between(from: number, to: number, size: number): number[] {
  const [r1, c1, r2, c2] = [Math.floor(from / size), from % size, Math.floor(to / size), to % size]
  const down = Math.abs(r2 - r1) > Math.abs(c2 - c1)
  const [a, b] = down ? [Math.min(r1, r2), Math.max(r1, r2)] : [Math.min(c1, c2), Math.max(c1, c2)]
  return Array.from({ length: b - a + 1 }, (_, i) => (down ? (a + i) * size + c1 : r1 * size + a + i))
}
export const runOf = (cells: number[], grid: Grid) =>
  grid.runs.find((r) => r.cells.length === cells.length && r.cells.every((c, i) => c === cells[i]))

/** One slip is forgiven, since there are many questions. Coming in after the tortoise costs a star. */
export const raceStars = (mistakes: number, late: boolean) => Math.max(1, 3 - Math.max(0, mistakes - 1) - (late ? 1 : 0))
