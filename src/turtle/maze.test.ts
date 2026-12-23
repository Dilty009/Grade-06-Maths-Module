import { expect, test } from 'vitest'
import { hintFor, isNext, isOut, leftAfter, MAZES, waysOut } from './maze'

test('every maze of page 17 has a way out, and all right ways count', () => {
  expect(MAZES.map((m) => waysOut(m).length)).toEqual([1, 1, 3, 2, 1, 4, 3])
  const [example] = MAZES
  expect(waysOut(example)[0]).toEqual(example.shown)
  expect(leftAfter(example, example.shown)).toBe(2)
  for (const m of MAZES) {
    expect(m.stones).toHaveLength(m.size ** 2)
    for (const way of waysOut(m)) {
      expect(isOut(m, way)).toBe(true)
      expect(way.slice(1).every((s, i) => isNext(m, way[i], s))).toBe(true)
    }
  }
})

test('the turtle leads out, also from a wrong way', () => {
  for (const m of MAZES) {
    let path = [m.start]
    for (let i = 0; i < 40 && !isOut(m, path); i++) {
      const hint = hintFor(m, path)
      path = 'next' in hint ? [...path, hint.next] : path.slice(0, path.indexOf(hint.back) + 1)
    }
    expect(isOut(m, path)).toBe(true)
  }
  expect(hintFor(MAZES[0], [0, 4, 8])).toEqual({ back: 0 })
})
