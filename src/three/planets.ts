import * as THREE from 'three'

/** Where the planets are, and how large. The first is the nearest. */
export interface Globe { x: number; y: number; z: number; r: number }
const TALL: Globe[] = [{ x: -1.5, y: -4.6, z: 0, r: 2.9 }, { x: 2.5, y: 1.2, z: -1, r: 2.25 }, { x: -2.1, y: 6, z: -2, r: 2 }]
const WIDE: Globe[] = [{ x: -7, y: -0.5, z: 0, r: 3 }, { x: 0.6, y: 0.9, z: -1, r: 2.35 }, { x: 7.4, y: -0.1, z: -1, r: 2.15 }]
/** Behind the login the planets stand around the spaceship. After it they glide to their own places. */
export const BEHIND: Globe[] = [{ x: -6.3, y: -3.4, z: -4, r: 3 }, { x: 6, y: 3.7, z: -5, r: 2.5 }, { x: -5.4, y: 5.2, z: -7, r: 2.2 }]
export const globes = (tall: boolean) => (tall ? TALL : WIDE)

/** How far the planets lean towards the camera. */
export const LEAN = 0.34
/** The highest point of a planet, where the child stands. */
export const top = ({ x, y, z, r }: Globe, height = 0) => new THREE.Vector3(x, y + Math.cos(LEAN) * (r + height), z + Math.sin(LEAN) * (r + height))
/**
 * The spaceship of the login brings both children from class 5 to class 6. At first there is only the small planet of class 5. While it
 * is lost in the distance the ship flies far out, the three planets come up one after the other, and it returns to the front through a golden ring.
 */
export const RING = { x: 0, y: 0.75, z: 10.6, r: 1.95 }
export const FIVE = { x: 0, y: -0.5, z: 10.2, r: 1.15 }
export const HOVER = new THREE.Vector3(0, 0.28, 12.4)
export const ARRIVAL_WAY = new THREE.CatmullRomCurve3([[0, 1.15, 10.2], [0.9, 2.2, 8], [4, 2.6, -2], [1.4, 3, -12], [-1.6, 1.8, -5], [-0.2, 0.7, 5], [0, 0.45, 10.6], HOVER.toArray()].map((p) => new THREE.Vector3(...p)))
/** Seconds: the start from the small planet, the moment in the ring, and the rest in front of it. `leave` is the way on to the first planet, after the login. */
export const ARRIVAL = { start: 1.9, ring: 6.2, rest: 7, leave: 1.9 }
/** How far each planet behind the login has come up, from 0 to 1. Moved every frame. */
export const risen = [0, 0, 0]
/** From where they come: small points, far away. */
export const FAR = { near: 0.3, z: -75 }

/** Where the spaceship waits beside a planet. */
export const dock = ({ x, y, z, r }: Globe) => new THREE.Vector3(x - r * 0.95, y + r * 0.42, z + r * 0.75)

/** Seconds of the journey from one planet to the next. */
export const FLIGHT = { come: 1.3, leap: 1.75, board: 3, fly: 5 }
/** The camera falls towards a planet for this long before the clouds close. */
export const FALL = 0.95

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const around = ({ x, y, z, r }: Globe, above = 0) => [v(x - r, y, z), v(x + r, y, z), v(x, y - r, z), v(x, y + r + above, z)]

/** What the camera shows: all planets, the one the child lands on, or the spaceship at the start and the end of its journey. */
export function spaceShot(shot: 'space' | 'login' | 'choose', tall: boolean, landing: number | null, flight: { to: number; step: 'board' | 'fly' | 'arrive' } | null) {
  if (shot === 'login') return { focus: v(0, 0.75, HOVER.z), from: v(0, 0.03, 1), keep: [v(-2.35, 0, HOVER.z), v(2.35, 0, HOVER.z), v(0, 3.5, RING.z), v(0, -1, HOVER.z)], fill: 0.97 }
  if (shot === 'choose') return { focus: v(0, 0.95, HOVER.z), from: v(0, 0.08, 1), keep: [v(-1.5, 0, HOVER.z), v(1.5, 0, HOVER.z), v(0, 2.1, HOVER.z), v(0, -0.5, HOVER.z + 1.4)], fill: 0.97 }
  const all = globes(tall)
  if (landing !== null) {
    const g = all[landing]
    return { focus: v(g.x, g.y + g.r * 0.1, g.z), from: v(0, 0.12, 1), keep: [v(g.x - g.r * 0.35, g.y, g.z + g.r), v(g.x + g.r * 0.35, g.y, g.z + g.r)], fill: 0.98 }
  }
  if (flight?.step === 'board') {
    const at = top(all[flight.to - 1])
    return { focus: at.clone().add(v(0, 0.9, 0)), from: v(0.25, 0.12, 1), keep: [at.clone().add(v(-2.1, 0, 0)), at.clone().add(v(2.1, 0, 0)), at.clone().add(v(0, 3, 0)), at.clone().add(v(0, -1.2, 0))], fill: 0.96 }
  }
  if (flight?.step === 'arrive') {
    const g = all[flight.to], at = dock(g)
    return { focus: v(g.x - g.r * 0.3, g.y + g.r * 0.3, g.z), from: v(-0.12, 0.05, 1), keep: [...around(g), at.clone().add(v(-1.3, 0, 0)), at.clone().add(v(0, 1.5, 0))], fill: 0.95 }
  }
  const [left, right] = [Math.min(...all.map((g) => g.x - g.r)), Math.max(...all.map((g) => g.x + g.r))]
  const [low, high] = [Math.min(...all.map((g) => g.y - g.r)), Math.max(...all.map((g) => g.y + g.r))]
  return { focus: v((left + right) / 2, (low + high) / 2, 0), from: v(0, 0, 1), keep: [...all.flatMap((g, i) => around(g, i === 0 ? 1.1 : 0)), v(0, low - 0.5, 0)], fill: 0.98 }
}
