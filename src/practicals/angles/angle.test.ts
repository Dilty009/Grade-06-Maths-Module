import { describe, expect, it } from 'vitest'
import { along, bearing, hat, inner, kindOf, outer, type Kind } from './angle'
import { ANGLES_WANTED, CHECKS, DANCER_ANGLES, dancerAngle, DOT_GAMES, DOTS, DRAWINGS, FLAKES, HUNTS, PAIRS, sectorsOf, TAPES } from './figures'

describe('angles', () => {
  it('measures from the right, anticlockwise', () => {
    expect(bearing([0, 0], [0, -1])).toBeCloseTo(90)
    expect(bearing([1, 1], along([1, 1], 200, 3))).toBeCloseTo(200)
    expect(inner([0, 0], [1, 0], [0, 1])).toEqual({ from: 270, sweep: 90 })
    expect(outer({ from: 270, sweep: 90 })).toEqual({ from: 0, sweep: 270 })
  })
  it('knows the kinds', () => expect([20, 90, 130, 180, 200].map(kindOf)).toEqual(['acute', 'right', 'obtuse', 'straight', 'reflex']))
  it('puts the hat on the corner', () => expect(hat('BAC')).toBe('BA\u0302C'))
})

describe('the figures of the book', () => {
  it('gives the same answer for all angles of an activity', () => {
    const answers = CHECKS.map((c) => c.angles.map((a) => c.answer(a.sweep)))
    expect(answers).toEqual([[0, 1, 2, 1], [0, 0, 0, 0], [1, 1, 1], [1, 1, 1, 1], [2, 2, 2]])
  })
  it('compares pairs', () => expect(PAIRS.map(([a, b]) => Math.sign(a.sweep - b.sweep))).toEqual([-1, 0, 1, 1]))
  it('has curves only where there is no angle', () => DRAWINGS.forEach((d) => expect(!d.curves).toBe(d.angle)))
  it('has the dancer', () => {
    expect(DANCER_ANGLES.map((a) => kindOf(dancerAngle(a).sweep))).toEqual(['obtuse', 'right', 'straight', 'acute', 'acute', 'obtuse', 'obtuse'])
  })
  it('asks for each kind of angle in the surroundings', () => {
    expect(new Set(HUNTS.flatMap((h) => h.things).map((t) => kindOf(t.angle.sweep))).size).toBe(5)
  })
})

it('can draw three angles of each kind on the dots', () => {
  const count: Partial<Record<Kind, number>> = {}
  DOTS.forEach((corner) => DOTS.forEach((a, i) => DOTS.slice(i + 1).forEach((b) => {
    if (a === corner || b === corner) return
    const { sweep } = inner(corner, a, b)
    if (sweep < 1) return
    count[kindOf(sweep)] = (count[kindOf(sweep)] ?? 0) + 1
  })))
  for (const { kind } of DOT_GAMES) if (kind !== 'reflex') expect(count[kind]).toBeGreaterThan(3)
})

it('has enough angles between the tapes, of every kind', () => {
  const sectors = sectorsOf(TAPES)
  expect(sectors.length).toBeGreaterThanOrEqual(ANGLES_WANTED)
  expect(new Set(sectors.map((s) => s.kind)).size).toBe(5)
})

it('marks real corners of the snowflakes', () => {
  for (const { arms, layers } of FLAKES) for (const layer of layers) {
    expect(360 % arms).toBe(0)
    expect(layer.lines.length).toBeGreaterThan(0)
    expect(layer.angle.sweep).toBeLessThan(360)
  }
})
