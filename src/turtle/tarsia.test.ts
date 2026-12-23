import { expect, test } from 'vitest'
import { FIGURES, fits, hintFor, isWhole, lay, startOf, stateOf, turnTo, type Laid } from './tarsia'

const finished = (n: number): Laid => ({ at: Array.from({ length: n }, (_, i) => i), turns: Array(n).fill(0), hand: [] })

test('the figures of page 14 and of the guide fit together', () => {
  expect(FIGURES.map((f) => [f.pieces.length, f.joints.length])).toEqual([[5, 4], [12, 12], [9, 9]])
  for (const f of FIGURES) {
    expect(isWhole(f, finished(f.pieces.length))).toBe(true)
    expect(isWhole(f, startOf(f))).toBe(false)
  }
  expect(fits('34-15', '19')).toBe(true)
  expect(fits('8', '8')).toBe(false)
  expect(fits('', '')).toBe(false)
})

test('from the first triangle there is only one way to finish', () => {
  for (const f of FIGURES) {
    const n = f.pieces.length
    let ways = 0
    const fill = (laid: Laid) => {
      const slot = f.slots.findIndex((_, i) => laid.at[i] === null && f.joints.some((j) => j.slots.includes(i) && j.slots.some((s) => laid.at[s] !== null)))
      if (slot < 0) { ways++; return }
      for (let piece = 0; piece < n; piece++) {
        if (laid.at.includes(piece)) continue
        for (const turn of [0, 1, 2]) {
          const next = turnTo(lay(f, laid, piece, slot), piece, turn)
          if (f.joints.every((j) => stateOf(f, next, j) !== 'wrong')) fill(next)
        }
      }
    }
    fill(startOf(f))
    expect(ways, f.id).toBe(1)
  }
})

test("the turtle's hints lead to the end from anywhere", () => {
  for (const f of FIGURES) {
    const n = f.pieces.length
    const others = f.slots.map((_, i) => i).filter((i) => i !== f.first)
    // Every triangle lies in the place of the next one.
    const muddle: Laid = { at: f.slots.map((_, i) => (i === f.first ? i : others[(others.indexOf(i) + 1) % others.length])), turns: startOf(f).turns, hand: startOf(f).hand.map(() => null) }
    for (const start of [startOf(f), muddle]) {
      let laid = start
      for (let i = 0; i < n && !isWhole(f, laid); i++) {
        expect(hintFor(f, laid, false)!.kind).not.toBe('place')
        const { slot } = hintFor(f, laid, true)!
        laid = turnTo(lay(f, laid, slot, slot), slot, 0)
      }
      expect(isWhole(f, laid)).toBe(true)
      expect(hintFor(f, laid, false)).toBeNull()
    }
  }
})

test('five triangles at a time come to hand, and one of them fits', () => {
  const star = FIGURES[1]
  let laid = startOf(star)
  expect(new Set(laid.hand).size).toBe(5)
  // A triangle that is laid leaves its seat to the next one, and one that comes back finds a seat.
  const [piece] = laid.hand as number[]
  const next = lay(star, laid, piece, 6)
  expect(next.hand.slice(1)).toEqual(laid.hand.slice(1))
  expect(next.hand).not.toContain(piece)
  expect([...lay(star, next, piece, null).hand].sort()).toEqual([...laid.hand].sort())
  for (const slot of star.queue) {
    expect(laid.hand).toContain(slot)
    laid = lay(star, laid, slot, slot)
  }
  expect(laid.hand).toEqual([null, null, null, null, null])
})
