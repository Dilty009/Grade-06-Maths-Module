import { COUNTRIES } from '../countries'
import { LESSONS } from '../practicals/catalog'
import type { Shore } from './Air'

export interface Place extends Shore {
  /** A lesson, or the final challenge of a country. */
  id: string
  /** Counted from 0. */
  country: number
  gate: boolean
  /** For a gate: the way through its door, straight on from the bridge that leads to it. An angle, 0 to the back of the map and more to the right. */
  through: number
}

type Spots = [number, number][]
/** Where the countries lie, and the islands in each. The gate of the final challenge comes last, at the back. */
const TALL: { countries: Spots; two: Spots; three: Spots } = {
  countries: [[-4.4, 0], [4.4, -16], [-4.4, -32]],
  two: [[2.2, 2.2], [-2.4, -0.3], [1.7, -3.6]], three: [[-2.2, 4], [2.6, 2], [-2.4, -2], [2.2, -5]],
}
const WIDE: typeof TALL = {
  countries: [[-10.5, 3], [1, -10.5], [12.5, 3]],
  two: [[-4.6, -0.6], [0, 1.2], [4.4, -1.1]], three: [[-6.4, 1.2], [-2, -1.6], [2.2, 1.5], [6.2, -1.3]],
}

/** How far an island is below its usual height, by its id. Written by the islands every frame. */
export const depths = new Map<string, number>()

export function layOut(tall: boolean): Place[] {
  const plan = tall ? TALL : WIDE
  return COUNTRIES.flatMap(({ lessons, final }, country) => {
    const [x, z] = plan.countries[country]
    const spots = lessons.length === 2 ? plan.two : plan.three
    return [...lessons, final].map((id, i): Place => {
      const gate = id === final, before = spots[i - 1] ?? spots[i]
      // Never turned so far that its front cannot be seen.
      const through = gate ? Math.max(-0.95, Math.min(0.95, Math.atan2(spots[i][0] - before[0], before[1] - spots[i][1]))) : 0
      return { id, country, gate, through, radius: id === LESSONS[0].id ? 2.05 : 1.6, x: x + spots[i][0], z: z + spots[i][1] }
    })
  })
}

/** In the middle of the world, where the golden bridges meet and the palace of the grand challenge stands. */
export const palaceSpot = (tall: boolean): Place => ({ id: 'palace', country: -1, gate: false, through: 0, radius: 2.4, x: tall ? -5.6 : 1, z: tall ? -16 : -3.4 })

/** Where the turtle comes when it is called: above its button, in the sea between the countries. */
export const turtleSpot = (tall: boolean): Place => ({ id: 'turtle', country: -1, gate: false, through: 0, radius: 1.75, x: tall ? 4.7 : 1, z: tall ? 1 : 3.2 })

/** Where the names lie on the map of the world: on open water, so that they cover no island. */
export interface Sign {
  /** x and z of the middle of the edge that is nearest to the island. From there the button lies to one side, whatever its size. */
  at: [number, number]
  side: 'left' | 'right' | 'below'
  /** Where its arrow points. */
  to: [number, number]
}
const SIGNS: Record<'tall' | 'wide', { countries: Sign[]; palace: Sign }> = {
  tall: {
    countries: [{ at: [-6.4, -9], side: 'left', to: [-7.4, -4.4] }, { at: [9.4, -10.4], side: 'below', to: [7.2, -11.9] }, { at: [3.2, -33.4], side: 'right', to: [0.4, -31.4] }],
    palace: { at: [-7.6, -22.6], side: 'left', to: [-7.4, -17.6] },
  },
  wide: {
    countries: [{ at: [-16.9, 8.6], side: 'below', to: [-16.9, 6.6] }, { at: [9.8, -11], side: 'right', to: [7.5, -9.9] }, { at: [14.7, 8.6], side: 'below', to: [14.7, 6.4] }],
    palace: { at: [-6.5, -5.4], side: 'left', to: [-1.7, -3.9] },
  },
}
export const signs = (tall: boolean) => SIGNS[tall ? 'tall' : 'wide']
