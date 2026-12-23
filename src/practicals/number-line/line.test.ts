import { describe, expect, it } from 'vitest'
import { FEASTS, signOf } from './croc'
import { GAUGES, levelsOf } from './heat'
import { between, DEEP_PONDS, flawIn, GAPS, marksOf, num, PONDS } from './line'

describe('the number line', () => {
  it('has every asked and written number on a mark', () => {
    for (const { line, asks } of [...PONDS, ...DEEP_PONDS]) {
      expect(marksOf(line)).toEqual(expect.arrayContaining([...asks, ...line.shown]))
      expect(new Set(asks).size).toBe(asks.length)
      expect(line.shown.length).toBeGreaterThan(1)
    }
  })
  it('writes negative numbers with a minus sign', () => expect([num(-5), num(0), num(5)]).toEqual(['−5', '0', '5']))
})

it('every level that a child has to set can be reached on its gauge', () => {
  for (const gauge of GAUGES) for (const task of gauge.tasks) if (task.kind === 'set') expect(levelsOf(gauge)).toContain(task.to)
})

describe('integers between two integers', () => {
  it('leaves out the ends', () => {
    expect(between({ a: 0, b: 5 })).toEqual([1, 2, 3, 4])
    expect(between({ a: 7, b: 9 })).toEqual([8])
    expect(between({ a: -4, b: -3 })).toEqual([])
    expect(between({ a: -4, b: 6, only: '+' })).toEqual([1, 2, 3, 4, 5])
  })
  it('says what is wrong', () => {
    const gap = { a: -2, b: 3, only: '-' as const }
    expect(flawIn(gap, [])).toBe('missing')
    expect(flawIn(gap, [-2, -1])).toBe('end')
    expect(flawIn(gap, [4])).toBe('outside')
    expect(flawIn(gap, [0, -1])).toBe('sign')
    expect(flawIn(gap, [-1])).toBeNull()
  })
  it('stays on the line', () => {
    for (const { line, gaps } of GAPS) for (const gap of gaps) expect(marksOf(line)).toEqual(expect.arrayContaining([gap.a, gap.b, ...between(gap)]))
  })
})

describe('gauges', () => {
  it('can reach every level and offers every right answer', () => {
    for (const gauge of GAUGES) {
      expect(levelsOf(gauge)).toContain(gauge.start)
      for (const task of gauge.tasks) {
        if (task.kind !== 'ask') expect(levelsOf(gauge)).toContain(task.to)
        if (task.kind === 'read') expect(task.options).toContain(task.to)
        if (task.kind === 'ask') expect(task.options).toContain(task.right)
      }
    }
  })
})

describe('comparing', () => {
  it('knows that a number further left is smaller', () => expect([signOf(-5, -8), signOf(-4, 2), signOf(-3, -3)]).toEqual(['>', '<', '=']))
  it('has one fitting number for each missing one', () => {
    for (const { left, right, options } of FEASTS.flatMap((f) => f.meals)) {
      if (options) expect(options.filter((o) => signOf(left, o) === signOf(left, right))).toEqual([right])
    }
  })
})
