import { expect, test } from 'vitest'
import { ACTIVITIES, LESSONS } from './practicals/catalog'
import { isOpen, itemsOf, lookOf, nextPrize, opened, SLOTS, treasureIn, wear } from './wardrobe'

test('a figure saved before the wardrobe existed looks as it did', () => {
  expect(lookOf({ body: 'girl' })).toMatchObject({ outfit: 'uniform', hair: 'plaits', back: 'orange', hat: 'none' })
  expect(lookOf({ body: 'boy' })).toMatchObject({ outfit: 'uniform', hair: 'short', back: 'teal' })
})

test('unknown things fall back, and choices stay when the body changes', () => {
  expect(lookOf({ body: 'girl', hat: 'gone' }).hat).toBe('none')
  expect(lookOf(wear({ body: 'girl', hair: 'curly' }, 'body', 'boy')).hair).toBe('curly')
})

test('every prize can be won with two thirds of the stars, and each kind has something free', () => {
  const most = ACTIVITIES.reduce((sum, a) => sum + a.parts.length * 3, 0)
  const prizes = SLOTS.flatMap((s) => s.items).filter((i) => i.stars)
  expect(Math.max(...prizes.map((i) => i.stars!))).toBeLessThan(most * (2 / 3))
  for (const s of SLOTS) expect(isOpen(itemsOf(s.slot)[0], 0)).toBe(true)
  expect(opened(4, 10).map((i) => i.id)).toEqual(['cap', 'sun'])
  expect(nextPrize(0)!.id).toBe('cap')
  expect(nextPrize(9999)).toBeUndefined()
})

test('every island has its own treasure, which stars cannot open', () => {
  const treasures = LESSONS.map((l) => treasureIn(l.id)!)
  expect(new Set(treasures.map((t) => t.item.id)).size).toBe(LESSONS.length)
  for (const { item } of treasures) {
    expect(isOpen(item, 9999)).toBe(false)
    expect(isOpen(item, 0, [item.lesson!])).toBe(true)
  }
})
