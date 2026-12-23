import { expect, test } from 'vitest'
import { layOut, turtleSpot } from './places'
import { clearance, TURNS } from './turtlePath'

for (const tall of [true, false]) {
  const [places, home] = [layOut(tall), turtleSpot(tall)]
  const way = TURNS(tall, home).getSpacedPoints(400)

  test(`the turtle is above water for most of its way, and always at its button (${tall ? 'tall' : 'wide'})`, () => {
    expect(clearance(home, places)).toBeGreaterThan(1.75)
    expect(way.filter((p) => clearance(p, places) > 1.44).length / way.length).toBeGreaterThan(0.75)
  })

  test(`it swims round every island of every country (${tall ? 'tall' : 'wide'})`, () => {
    for (const { id, x, z } of places) {
      let turned = 0
      for (let i = 1; i < way.length; i++) {
        const step = Math.atan2(way[i].z - z, way[i].x - x) - Math.atan2(way[i - 1].z - z, way[i - 1].x - x)
        turned += Math.atan2(Math.sin(step), Math.cos(step))
      }
      expect(Math.abs(Math.round(turned / (2 * Math.PI))), id).toBe(1)
    }
  })
}
