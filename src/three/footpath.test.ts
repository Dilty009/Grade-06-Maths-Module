import { expect, test } from 'vitest'
import { approach, ashore, border, footpath, seaway, spanOf } from './footpath'
import { layOut, palaceSpot } from './places'
import { clearance } from './turtlePath'

for (const tall of [true, false]) {
  const places = layOut(tall)
  const name = tall ? 'tall' : 'wide'
  const pairs = places.flatMap((to, i) => (places[i - 1]?.country === to.country ? [[places[i - 1], to] as const] : []))

  test(`the boat never touches an island (${name})`, () => {
    for (const from of [0, 1]) for (const p of seaway(places, from, tall).getSpacedPoints(200)) expect(clearance(p, [...places, palaceSpot(tall)])).toBeGreaterThan(0.95)
  })
  test(`a bridge joins neighbours and passes no other island (${name})`, () => {
    expect(pairs).toHaveLength(8)
    for (const [from, to] of pairs) {
      const span = spanOf(from, to)
      expect(span.length).toBeGreaterThan(1)
      const others = places.filter((p) => p !== from && p !== to)
      for (let t = 0; t <= 1; t += 0.1) expect(clearance(span.at(t), others)).toBeGreaterThan(0.5)
    }
  })
  test(`the child is always on grass or on the bridge (${name})`, () => {
    for (const [from, to] of pairs) for (const p of footpath(from, to).getSpacedPoints(80)) {
      const span = spanOf(from, to)
      const onBridge = Array.from({ length: 41 }, (_, i) => span.at(i / 40)).some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.3)
      expect(clearance(p, [from, to]) < -0.1 || onBridge).toBe(true)
    }
  })
  test(`the way to the boat is on the grass of the gate (${name})`, () => {
    for (const gate of places.filter((p) => p.gate)) for (const way of [approach(gate), ashore(gate)]) for (const p of way.getSpacedPoints(40)) expect(clearance(p, [gate])).toBeLessThan(-0.1)
  })
  test(`the borders of the countries lie in open water, apart from each other (${name})`, () => {
    const lines = [0, 1, 2].map((c) => border(places.filter((p) => p.country === c)).map((d) => d.at))
    lines.forEach((line, c) => {
      for (const p of line) expect(clearance(p, [...places, palaceSpot(tall)])).toBeGreaterThan(0.6)
      for (const other of lines.slice(c + 1)) expect(Math.min(...line.flatMap((p) => other.map((q) => p.distanceTo(q))))).toBeGreaterThan(1.5)
    })
  })
}
