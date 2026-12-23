import { expect, test } from 'vitest'
import { ACTIVITIES, LESSONS } from './practicals/catalog'
import { isOpen, itemsFor, itemsOf, lookOf, nextPrize, opened, SLOTS, treasureIn, wear } from './wardrobe'

test('a figure saved before the wardrobe existed looks as it did', () => {
  expect(lookOf({ body: 'girl' })).toMatchObject({ outfit: 'uniform', hair: 'plaits', back: 'orange', hat: 'none' })
  expect(lookOf({ body: 'boy' })).toMatchObject({ outfit: 'uniform', hair: 'short', back: 'teal' })
})

test('unknown things fall back, and choices stay when the body changes', () => {
  expect(lookOf({ body: 'girl', hat: 'gone' }).hat).toBe('none')
  expect(lookOf(wear({ body: 'girl', hair: 'curly' }, 'body', 'boy')).hair).toBe('curly')
})

test('girls and boys see only what is meant for them, with the same prizes to win', () => {
  const stars = (body: 'girl' | 'boy') => SLOTS.flatMap((s) => itemsFor(s.slot, body)).flatMap((i) => i.stars ?? []).sort((a, b) => a - b)
  expect(stars('girl')).toEqual(stars('boy'))
  expect(itemsFor('hair', 'boy').map((i) => i.id)).not.toContain('plaits')
  expect(itemsFor('hair', 'girl').map((i) => i.id)).not.toContain('short')
  // Taken off by a boy, and back again for a girl.
  const girl = { body: 'girl', hat: 'flowers', hair: 'bun' } as const
  expect(lookOf(wear(girl, 'body', 'boy'))).toMatchObject({ hat: 'none', hair: 'short' })
  expect(lookOf(wear(wear(girl, 'body', 'boy'), 'body', 'girl'))).toMatchObject({ hat: 'flowers', hair: 'bun' })
})

test('every prize can be won with two thirds of the stars, and each kind has something free', () => {
  const most = ACTIVITIES.reduce((sum, a) => sum + a.parts.length * 3, 0)
  const prizes = SLOTS.flatMap((s) => s.items).filter((i) => i.stars)
  expect(Math.max(...prizes.map((i) => i.stars!))).toBeLessThan(most * (2 / 3))
  for (const s of SLOTS) expect(isOpen(itemsOf(s.slot)[0], 0)).toBe(true)
  expect(opened(4, 10, 'girl').map((i) => i.id)).toEqual(['cap', 'sun'])
  expect(nextPrize(0, 'boy')!.id).toBe('cap')
  expect(nextPrize(9999, 'girl')).toBeUndefined()
})

test('every island has its own treasure, which stars cannot open', () => {
  const treasures = LESSONS.map((l) => treasureIn(l.id)!)
  expect(new Set(treasures.map((t) => t.item.id)).size).toBe(LESSONS.length)
  for (const { item } of treasures) {
    expect(isOpen(item, 9999)).toBe(false)
    expect(isOpen(item, 0, [item.lesson!])).toBe(true)
  }
})
