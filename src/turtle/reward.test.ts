import { expect, test } from 'vitest'
import type { Progress } from '../backend/types'
import { GIVING } from '../three/award'
import { LAST, PUZZLES, sealOf } from './shell'

const row = (practical: string, part: string): Progress => ({ practical, part, stars: 1, feeling: 0, updatedAt: '2026-12-23T00:00:00Z' })

test('the stamp of the turtle comes with the last secret, not with the ninth cell', () => {
  expect(sealOf([])).toBeNull()
  const cells = PUZZLES.flatMap((p) => p.parts.map((part) => row(p.id, part.id)))
  expect(sealOf(cells)).toEqual({ won: undefined, lit: 9 })
  expect(sealOf([...cells, row(LAST, '1')])!.won).toBe('2026-12-23T00:00:00Z')
})
test('the gift follows its order', () => {
  const times = [GIVING.cells, GIVING.cells + 9 * GIVING.each, GIVING.gold, GIVING.rise, GIVING.worn, GIVING.show, GIVING.end]
  expect(times).toEqual([...times].sort((a, b) => a - b))
})
