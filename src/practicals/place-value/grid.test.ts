import { expect, it } from 'vitest'
import { between, bookGrid, digitAt, findRuns, inWords, makeGrid, raceStars, RACES, runOf } from './grid'

it('names five-digit numbers', () => {
  expect(inWords(92047)).toBe('අනූ දෙදහස් හතළිස් හත')
  expect(inWords(43582)).toBe('හතළිස් තුන් දහස් පන්සිය අසූ දෙක')
  expect(inWords(12345)).toBeNull()
})

it('reads numbers across and down, from black to black', () => {
  const runs = findRuns([1, 3, null, 2, null, 5, 4, 6, 7], 3)
  expect(runs.map((r) => r.number)).toEqual([13, 467, 124, 57])
})

it('follows the finger along one line', () => {
  expect(between(0, 7, 4)).toEqual([0, 1, 2, 3])
  expect(between(13, 1, 4)).toEqual([1, 5, 9, 13])
})

it('makes races that can always be won', () => {
  for (const race of RACES) {
    for (let i = 0; i < (race.book ? 1 : 150); i++) {
      const grid = makeGrid(race)
      if (!race.book) expect(grid.tasks).toHaveLength(2 + race.lengths.length + race.extremes.length)
      for (const task of grid.tasks) {
        expect(task.answers.length).toBeGreaterThan(0)
        for (const run of task.answers) expect(runOf(run.cells, grid)).toBe(run)
        for (const run of grid.runs) expect(task.hint(run)).not.toMatch(/undefined|null/)
      }
      for (const run of grid.runs) expect(digitAt(run.number, run.cells.length - 1)).toBeGreaterThan(0)
    }
  }
})

it('has the grid of the book', () => {
  const { cells, size, runs, tasks } = bookGrid()
  expect(cells).toHaveLength(size * size)
  expect(runs.map((r) => r.number)).toEqual(expect.arrayContaining([130, 225566, 57649059, 589650005, 92047]))
  expect(tasks.slice(8).map((t) => t.answers[0].number)).toEqual([92047, 15783, 57649059])
})

it('gives stars', () => {
  expect([raceStars(0, false), raceStars(1, false), raceStars(2, false), raceStars(1, true), raceStars(9, true)]).toEqual([3, 3, 2, 2, 1])
})
