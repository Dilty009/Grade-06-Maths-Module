import { COUNTRIES } from '../countries'
import { LESSONS } from '../practicals/catalog'
import type { Shore } from './Air'

export interface Place extends Shore {
  /** A lesson, or the final challenge of a country. */
  id: string
  /** Counted from 0. */
  country: number
  gate: boolean
}

type Spots = [number, number][]
/** Where the countries lie, and the islands in each. The gate of the final challenge comes last, at the back. */
const TALL: { countries: Spots; two: Spots; three: Spots } = {
  countries: [[-3.2, 0], [3.4, -12.5], [-3.2, -23.5]],
  two: [[-2.2, 2.2], [2.4, -0.3], [-1.7, -3.6]], three: [[-2.2, 4], [2.6, 2], [-2.4, -2], [2.2, -5]],
}
const WIDE: typeof TALL = {
  countries: [[-10.5, 3], [1, -10.5], [12.5, 3]],
  two: [[-4.6, 1.2], [0, -1.2], [4.6, 0.9]], three: [[-6.4, 1.2], [-2, -1.6], [2.2, 1.5], [6.2, -1.3]],
}

/** How far an island is below its usual height, by its id. Written by the islands every frame. */
export const depths = new Map<string, number>()

export function layOut(tall: boolean): Place[] {
  const plan = tall ? TALL : WIDE
  return COUNTRIES.flatMap(({ lessons, final }, country) => {
    const [x, z] = plan.countries[country]
    const spots = lessons.length === 2 ? plan.two : plan.three
    return [...lessons, final].map((id, i): Place => ({ id, country, gate: id === final, radius: id === LESSONS[0].id ? 2.05 : 1.6, x: x + spots[i][0], z: z + spots[i][1] }))
  })
}

/** In the middle of the world, where the golden bridges meet and the palace of the grand challenge stands. */
export const palaceSpot = (tall: boolean): Place => ({ id: 'palace', country: -1, gate: false, radius: 2.4, x: tall ? -5.2 : 1, z: tall ? -12.6 : -3.4 })

/** Where the turtle comes when it is called: above its button, in the sea between the countries. */
export const turtleSpot = (tall: boolean): Place => ({ id: 'turtle', country: -1, gate: false, radius: 1.75, x: tall ? 4.7 : 1, z: tall ? 1 : 3.2 })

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
    countries: [{ at: [4.3, -4.6], side: 'right', to: [0.9, -4.8] }, { at: [9.2, -13.4], side: 'right', to: [7.6, -13] }, { at: [3.6, -27], side: 'right', to: [0.8, -28.2] }],
    palace: { at: [-3, -6.9], side: 'left', to: [-5.4, -10] },
  },
  wide: {
    countries: [{ at: [-16.9, 8.6], side: 'below', to: [-16.9, 6.6] }, { at: [9.8, -11], side: 'right', to: [7.5, -9.9] }, { at: [14.7, 8.6], side: 'below', to: [14.7, 6.4] }],
    palace: { at: [-6.5, -5.4], side: 'left', to: [-1.7, -3.9] },
  },
}
export const signs = (tall: boolean) => SIGNS[tall ? 'tall' : 'wide']
