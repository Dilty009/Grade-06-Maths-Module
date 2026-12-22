import { expect, it } from 'vitest'
import { FIELDS, goodCut, sumsOf } from './field'
import { kiloPrice, POSTERS, quarterPrice } from './market'
import { give, leading, linesOf, openPile, pileOf, quotient, remainder, SHARINGS, startShare, type Share, type ShareMove } from './share'
import { answerOf, MACHINES, PLACES_SHOWN, turn } from './shift'

it('splits a field into tens and the rest', () => {
  for (const field of FIELDS) {
    const [tens, rest, both] = sumsOf(field)
    expect(tens.answer + rest.answer).toBe(both.answer)
    expect(both.answer).toBe(field.across * field.rows)
    expect(Array.from({ length: field.rows - 1 }, (_, i) => i + 1).filter((c) => goodCut(field, c)).length).toBeGreaterThan(0)
  }
})

it('reaches every answer of the machine by turning it', () => {
  for (const task of MACHINES.flatMap((m) => m.tasks)) {
    let value: number | null = task.n
    for (let i = 1; i < task.by; i *= 10) value = turn(value!, task.op)
    expect(value).toBe(answerOf(task))
    expect(value).toBeLessThan(10 ** PLACES_SHOWN)
  }
  expect(turn(105, '÷')).toBeNull()
})

const done = (move: ShareMove): Share => {
  if ('no' in move) throw new Error(move.no)
  return move.share
}
function solve(share: Share): Share {
  while (share.place >= 0) {
    const each = Math.floor(pileOf(share).length / share.sharing.friends)
    share = share.written || (!each && leading(share)) ? done(openPile(share)) : done(give(share, each))
  }
  return share
}

it('shares equally, with every lot in its own place', () => {
  for (const sharing of SHARINGS) {
    const end = solve(startShare(sharing))
    const written = Object.entries(end.digits).reduce((sum, [place, digit]) => sum + digit * 10 ** Number(place), 0)
    expect(written).toBe(quotient(sharing))
    for (let friend = 0; friend < sharing.friends; friend++) {
      const mine = end.lots.filter((l) => l.state === 'given' && l.friend === friend)
      expect(mine.reduce((sum, l) => sum + 10 ** l.place, 0)).toBe(quotient(sharing))
      expect(new Set(mine.map((l) => l.slot)).size).toBe(mine.length)
    }
    expect(end.lots.filter((l) => l.state === 'pile')).toHaveLength(remainder(sharing))
  }
})

it('writes long division like the book', () => {
  const lines = linesOf(solve(startShare(SHARINGS[3])))
  expect(lines.map((l) => l.text)).toEqual(['15', '45', '45', '0'])
  expect(lines.map((l) => l.place)).toEqual([1, 0, 0, 0])
})

it('has the bill of the book, with whole prices', () => {
  expect(POSTERS.flatMap((p) => p.goods).reduce((sum, v) => sum + v.paid, 0)).toBe(87540)
  for (const v of POSTERS.flatMap((p) => p.goods)) {
    expect(Number.isInteger(kiloPrice(v))).toBe(true)
    expect(Number.isInteger(quarterPrice(v))).toBe(true)
  }
})
