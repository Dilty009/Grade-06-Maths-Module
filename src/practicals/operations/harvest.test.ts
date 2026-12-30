import { expect, it } from 'vitest'
import {
  ADDITIONS, countIn, fromRight, pack, resultOf, startFarm, stepOf, SUBTRACTIONS, take, touch, toTake, unpack, writeDigit, type Farm, type Move,
} from './harvest'

const done = (move: Move): Farm => {
  if ('no' in move) throw new Error(move.no)
  return move.farm
}
const worth = (farm: Farm) => farm.pieces.filter((p) => p.state === 'here').reduce((sum, p) => sum + 10 ** p.place, 0)
const spacedOut = (n: number) => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')

/** Plays a whole level as a careful child would. */
function solve(start: Farm) {
  let farm = start
  while (farm.column < farm.columns) {
    if (farm.job.sign === '+') {
      while (countIn(farm, farm.column) > 9) farm = done(pack(farm))
    } else if (toTake(farm)) {
      while (countIn(farm, farm.column) < toTake(farm)) {
        let place = farm.column + 1
        while (!countIn(farm, place)) place++
        const before = worth(farm)
        farm = done(unpack(farm, place))
        expect(worth(farm)).toBe(before)
      }
      farm = done(take(farm))
    }
    const slots = farm.pieces.filter((p) => p.state === 'here').map((p) => `${p.place}:${p.slot}`)
    expect(new Set(slots).size).toBe(slots.length)
    farm = done(writeDigit(farm, countIn(farm, farm.column)))
  }
  return farm
}

it('can solve every level', () => {
  for (const job of [...ADDITIONS, ...SUBTRACTIONS]) {
    const farm = solve(startFarm(job))
    expect(farm.digits).toEqual(fromRight(resultOf(job), farm.columns))
    expect(worth(farm)).toBe(resultOf(job))
    expect(job.story).toContain(spacedOut(job.a))
    expect(job.story).toContain(spacedOut(job.b))
  }
})

it('asks for the crate before the digit', () => {
  const farm = startFarm({ id: '', page: '', sign: '+', a: 1476, b: 2318, story: '' })
  expect(writeDigit(farm, 4)).toEqual({ no: 'pack' })
  const packed = done(touch(farm, 0))
  expect(countIn(packed, 1)).toBe(9)
  expect(writeDigit(packed, 5)).toEqual({ no: 'count' })
  expect(touch(packed, 0)).toEqual({ no: 'few' })
  expect(done(writeDigit(packed, 4)).column).toBe(1)
})

it('opens crates across noughts, nearest first', () => {
  const farm = startFarm({ id: '', page: '', sign: '-', a: 50300, b: 23146, story: '' })
  expect(touch(farm, 0)).toEqual({ no: 'open' })
  expect(touch(farm, 4)).toEqual({ no: 'nearer' })
  const once = done(touch(farm, 2))
  expect(countIn(once, 1)).toBe(10)
  const twice = done(touch(once, 1))
  expect([countIn(twice, 0), countIn(twice, 1), countIn(twice, 2)]).toEqual([10, 9, 2])
  expect(touch(twice, 1)).toEqual({ no: 'enough' })
})

it('always names a step that can be done', () => {
  for (const job of [...ADDITIONS, ...SUBTRACTIONS]) {
    let farm = startFarm(job)
    for (let step = stepOf(farm); step; step = stepOf(farm)) {
      farm = done(step.act === 'write' ? writeDigit(farm, countIn(farm, farm.column)) : touch(farm, step.place))
    }
    expect(farm.digits).toEqual(fromRight(resultOf(job), farm.columns))
  }
})
