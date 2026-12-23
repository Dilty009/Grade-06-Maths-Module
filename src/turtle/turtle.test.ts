import { expect, test } from 'vitest'
import type { Progress } from '../backend/types'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { about, troubleOf, turtleOverview } from '../teacher/summary'
import { treasureIn } from '../wardrobe'
import { HIDING, hintFor, isSolved, judge, LARGE, lines, put, SMALL, solutions, sumOf, type Filled } from './magic'
import { addMirror, chain, FAMILIES, isPalindrome, mirrorOf, WORDS } from './palindrome'
import { GIFTS, giftId, LAYOUT, PUZZLES, giftsWon, shellOf, starsOf, TURTLE } from './shell'

const row = (practical: string, part: string, stars = 1): Progress => ({ practical, part, stars, feeling: 0, updatedAt: '2026-12-23T00:00:00Z' })
const lesson = (id: string) => ACTIVITIES.filter((a) => a.lesson === id).flatMap((a) => a.parts.map((p) => row(a.id, p.id)))

test('the puzzles lie on the shell as a magic square', () => {
  for (const l of lines(3)) expect(sumOf(l.cells, LAYOUT)).toBe(15)
  expect(PUZZLES.map((p) => p.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  for (const p of PUZZLES) expect(LESSONS.some((l) => l.id === p.needs)).toBe(true)
})

test('the turtle comes after the first island, or when the teacher sends it', () => {
  expect(shellOf([]).open).toBe(false)
  expect(shellOf(lesson('place-value')).cells.filter((c) => c.open).map((c) => c.puzzle.number)).toEqual([1, 2, 3])
  expect(shellOf([], [TURTLE]).open).toBe(true)
  expect(shellOf([], [2]).open).toBe(false)
  expect(shellOf([row('turtle-1', '1')]).lit).toEqual([])
  expect(shellOf([row('turtle-1', '1'), row('turtle-1', '2')]).lit).toEqual([1])
})

test('puzzles give no stars, but gifts of their own', () => {
  expect(starsOf([row('turtle-1', '1'), row('place-value-cards', '1', 3)])).toBe(3)
  for (const n of GIFTS) expect(treasureIn(giftId(n))).toBeTruthy()
  expect(giftsWon(9, false)).toEqual(['shell-3', 'shell-6'])
  expect(giftsWon(9, true)).toHaveLength(3)
})

test('every square can be finished, by hints alone too', () => {
  for (const board of [...SMALL, ...LARGE]) {
    for (const s of solutions(board)) {
      expect(isSolved(board, s)).toBe(true)
      expect([...s].sort((a, b) => a - b)).toEqual(board.stones)
    }
    let filled: Filled = [...board.given]
    for (let i = 0; i < 60 && !isSolved(board, filled); i++) {
      const hint = hintFor(board, filled, true)!
      if (hint.kind === 'place') filled = put(filled, hint.stone, hint.cell)
    }
    expect(isSolved(board, filled), board.id).toBe(true)
    board.given.forEach((g, i) => { if (g) expect(filled[i]).toBe(g) })
  }
})

test('a full but wrong square is mended by hints', () => {
  const [board] = SMALL
  let filled: Filled = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  for (let i = 0; i < 20 && !isSolved(board, filled); i++) {
    const hint = hintFor(board, filled, true)!
    if (hint.kind === 'place') filled = put(filled, hint.stone, hint.cell)
  }
  expect(isSolved(board, filled)).toBe(true)
})

test('stones change places', () => {
  expect(put([1, 2, null], 1, 1)).toEqual([2, 1, null])
  expect(put([1, 2, null], 3, 0)).toEqual([3, 2, null])
  expect(put([1, 2, null], 2, null)).toEqual([1, null, null])
})

test('five more squares of 34 hide on page 4', () => {
  const blocks = [0, 1, 2, 4, 5, 6, 8, 9, 10].map((a) => judge([a, a + 1, a + 4, a + 5], []))
  expect(blocks.filter((b) => b === 'found')).toHaveLength(5)
  expect(blocks.filter((b) => b === 'coloured')).toHaveLength(4)
  expect(judge([0, 3, 12, 15], [])).toBe('loose')
  expect(judge([0, 1, 2, 3], [])).toBe('loose')
  expect(judge([1, 2, 5, 6], ['1'])).toBe('again')
  expect(judge([0, 1, 2, 4], [])).toBe('not')
  expect(HIDING).toHaveLength(16)
})

test('words and numbers in the mirror', () => {
  expect(WORDS.filter((w) => w.same)).toHaveLength(5)
  expect(mirrorOf(960)).toBe(69)
  expect(isPalindrome(13431)).toBe(true)
  expect(chain(196)).toBeNull()
  expect(chain(89)!.at(-1)).toBe(8813200023188)
})

test('the two families of page 12', () => {
  for (const f of FAMILIES) for (const n of [...f.numbers, ...f.others]) expect(addMirror(n)).toBe(f.meet)
  expect(chain(168)).toEqual([168, 1029, 10230, 13431])
  expect(chain(880)!.at(-1)).toBe(8813200023188)
  expect(chain(880)).toHaveLength(24)
  for (const f of FAMILIES) for (const n of f.strangers) expect(addMirror(n)).not.toBe(f.meet)
  expect(FAMILIES.map((f) => f.others)).toEqual([[267, 564, 663, 861], [187, 385, 682]])
})

test('for the teacher the turtle shows that a child was here, and nothing else', () => {
  const now = new Date('2026-12-23T10:00:00Z')
  const student = { id: 's', name: 'x', number: 1 }
  const child = about(student, { s: [row('turtle-1', '1')] }, now)
  expect(child.away).toBe(0)
  expect([child.stars, child.done, child.hard.length, troubleOf(child)]).toEqual([0, 0, 0, null])
  expect(turtleOverview([child, about(student, {}, now)])).toMatchObject({ visitors: 1, liked: { players: 1 } })
})
