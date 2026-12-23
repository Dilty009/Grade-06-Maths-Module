import { expect, test } from 'vitest'
import { clearance, TURNS } from './turtlePath'
import { layOut, turtleSpot } from './places'

test('the turtle is above water for most of its way, and always at its button', () => {
  for (const tall of [true, false]) {
    const [places, home] = [layOut(tall), turtleSpot(tall)]
    const way = TURNS(tall, home).getSpacedPoints(200)
    expect(clearance(home, places)).toBeGreaterThan(1.75)
    const free = way.filter((p) => clearance(p, places) > 1.44).length / way.length
    expect(free).toBeGreaterThan(0.65)
  }
})
