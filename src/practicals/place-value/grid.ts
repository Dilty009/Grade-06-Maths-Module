import { shuffle } from './logic'
import { AT_PLACES } from './zones'

export interface Race {
  id: string
  size: number
  /** Lengths that are asked for by the name of their highest place. */
  lengths: number[]
  extremes: ('largest' | 'smallest')[]
}

// The race of the student book, pp. 18-20: a 12 by 12 grid at a minute a question, with two smaller grids before it.
// The digits are new in every race, so the answers cannot be copied from a friend.
export const RACES: Race[] = [
  { id: '1', size: 8, lengths: [6, 8], extremes: ['largest'] },
  { id: '2', size: 10, lengths: [8, 9, 10], extremes: ['smallest'] },
  { id: '3', size: 12, lengths: [9, 10, 11, 12], extremes: ['largest', 'smallest'] },
]
export const SECONDS_A_QUESTION = 60

/** A number in the grid: from one black square (or the edge) to the next. */
export interface Run { cells: number[]; number: number; down: boolean }
export interface Task { ask: string; answers: Run[]; hint(run: Run): string }
export interface Grid { size: number; cells: (number | null)[]; runs: Run[]; tasks: Task[] }

const TENS_ALONE = ['', '', 'විස්ස', 'තිහ', 'හතළිහ', 'පනහ', 'හැට', 'හැත්තෑව', 'අසූව', 'අනූව']
const TENS = ['', '', 'විසි', 'තිස්', 'හතළිස්', 'පනස්', 'හැට', 'හැත්තෑ', 'අසූ', 'අනූ']
const ONES_ALONE = ['', 'එක', 'දෙක', 'තුන', 'හතර', 'පහ', 'හය', 'හත', 'අට', 'නවය']
const ONES = ['', 'එක්', 'දෙ', 'තුන්', 'හතර', 'පන්', 'හය', 'හත්', 'අට', 'නව']
const HUNDREDS = ['', 'එකසිය', 'දෙසිය', 'තුන්සිය', 'හාරසිය', 'පන්සිය', 'හයසිය', 'හත්සිය', 'අටසිය', 'නවසිය']

/** A five-digit number in words, such as "අනූ දෙදහස් හතළිස් හත". Null for the few with irregular names. */
export function inWords(n: number): string | null {
  const [a, b, c, d, e] = [...String(n)].map(Number)
  if (n < 20000 || n > 99999 || b === 0 || d === 1 || (d === 0 && e === 0)) return null
  const thousands = `${TENS[a]} ${b === 2 ? 'දෙදහස්' : `${ONES[b]} දහස්`}`
  const rest = d === 0 ? ONES_ALONE[e] : e === 0 ? TENS_ALONE[d] : `${TENS[d]} ${ONES_ALONE[e]}`
  return [thousands, HUNDREDS[c], rest].filter(Boolean).join(' ')
}

export const lengthOf = (run: Run) => run.cells.length
export const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10
const placeName = (place: number) => AT_PLACES[place].slice(0, -1)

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
  const ofLength = (length: number) => runs.filter((r) => lengthOf(r) === length)

  const named = runs.filter((r) => inWords(r.number) && runs.filter((o) => o.number === r.number).length === 1)
  if (!named.length) return null
  const spoken = pick(named, random)
  const tasks: Task[] = [{
    ask: `"${inWords(spoken.number)}" හොයන්න`, answers: [spoken],
    hint: (run) => lengthOf(run) === 5 ? 'කලාප දෙක වෙන වෙන ම කියවලා බලන්න' : 'මේකට ඉලක්කම් 5ක් තියෙනවා. දහස් කලාපයෙන් පටන් ගන්න',
  }]

  const place = race.size === 8 ? 5 : 6
  const long = runs.filter((r) => lengthOf(r) > place && digitAt(r.number, place) > 0)
  if (!long.length) return null
  const digit = digitAt(pick(long, random).number, place)
  tasks.push({
    ask: `${AT_PLACES[place]} ${digit} ඉලක්කම තියෙන සංඛ්‍යාවක් හොයන්න`,
    answers: runs.filter((r) => lengthOf(r) > place && digitAt(r.number, place) === digit),
    hint: (run) => lengthOf(run) > place
      ? `ඔයාගේ සංඛ්‍යාවේ ${AT_PLACES[place]} තියෙන්නේ ${digitAt(run.number, place)}`
      : `ඔයාගේ සංඛ්‍යාව ${placeName(place)} වෙනකල් යන්නේ නැහැ`,
  })

  for (const length of race.lengths) {
    if (!ofLength(length).length) return null
    tasks.push({
      ask: `${placeName(length - 1)} තෙක් ඉලක්කම් තියෙන සංඛ්‍යාවක් හොයන්න`, answers: ofLength(length),
      hint: (run) => lengthOf(run) < length
        ? `ඔයාගේ සංඛ්‍යාව යන්නේ ${placeName(lengthOf(run) - 1)} තෙක් විතරයි`
        : `ඔයාගේ සංඛ්‍යාව ${placeName(lengthOf(run) - 1)} තෙක් යනවා, ඒක වැඩියි`,
    })
  }

  let lengths = [4, 5, 6, 7, 8].filter((l) => {
    const numbers = new Set(ofLength(l).map((r) => r.number))
    return numbers.size > 2 && numbers.size < 7 && numbers.size === ofLength(l).length
  })
  for (const want of race.extremes) {
    if (!lengths.length) return null
    const length = pick(lengths, random)
    lengths = lengths.filter((l) => l !== length)
    const sorted = [...ofLength(length)].sort((a, b) => a.number - b.number)
    const word = want === 'largest' ? 'විශාල ම' : 'කුඩා ම'
    tasks.push({
      ask: `${placeName(length - 1)} තෙක් ඉලක්කම් තියෙන ${word} සංඛ්‍යාව හොයන්න`,
      answers: [want === 'largest' ? sorted[sorted.length - 1] : sorted[0]],
      hint: (run) => lengthOf(run) === length
        ? `මීටත් වඩා ${want === 'largest' ? 'විශාල' : 'කුඩා'} එකක් තියෙනවා`
        : `ඉලක්කම් ${length}ක් තියෙන සංඛ්‍යා විතරක් බලන්න`,
    })
  }
  return { size, cells, runs, tasks: [tasks[0], ...shuffle(tasks.slice(1))] }
}

export function makeGrid(race: Race, random: () => number = Math.random): Grid {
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
