import { expect, it } from 'vitest'
import type { Progress } from './backend/types'
import { COUNTRIES, standings } from './countries'
import { crownsWon, GRAND, grandOf } from './grand'
import { ACTIVITIES } from './practicals/catalog'
import { layOut, palaceSpot } from './three/places'
import { clearance, PARADE_WAY } from './three/turtlePath'

const row = (practical: string, part = '1', stars = 1): Progress => ({ practical, part, stars, feeling: 0, updatedAt: '2026-12-23T00:00:00Z' })
const levels = ACTIVITIES.flatMap((a) => a.parts.map((p) => row(a.id, p.id)))
const finals = COUNTRIES.map((c) => row(c.final))
const grand = (progress: Progress[]) => grandOf(standings(progress), progress)

it('lights the world when every island is finished, before the last gate is won', () => {
  expect(grand(levels.slice(1)).bright).toBe(false)
  expect(grand([...levels, ...finals.slice(0, 2)])).toMatchObject({ bright: true, open: false, won: null })
})
it('opens the grand challenge when all countries are won, also for children who finished long ago', () => {
  expect(grand([...levels, ...finals])).toMatchObject({ bright: true, open: true, won: null })
})
it('gives the crown only for the grand challenge', () => {
  expect(crownsWon([...levels, ...finals])).toEqual([])
  expect(crownsWon([row(GRAND, '1', 0)])).toEqual([])
  expect(crownsWon([row(GRAND)])).toEqual([GRAND])
})
it('leads the parade past every country without touching an island', () => {
  for (const tall of [true, false]) {
    const places = layOut(tall)
    const way = PARADE_WAY(tall).getSpacedPoints(300)
    // Half the width of the turtle's shell.
    expect(Math.min(...way.map((p) => clearance(p, [...places, palaceSpot(tall)])))).toBeGreaterThan(1)
    COUNTRIES.forEach((_, i) => expect(Math.min(...way.map((p) => clearance(p, places.filter((s) => s.country === i))))).toBeLessThan(4.5))
  }
})
