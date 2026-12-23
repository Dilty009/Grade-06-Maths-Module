import * as THREE from 'three'

interface Round { x: number; z: number; radius: number }
/** Points of the turtle's way: once round every country. It starts and ends at its button. */
const TALL: [number, number][] = [
  [2.6, 6.4], [-2, 7.9], [-7.4, 7.8], [-9.4, 4.4], [-9, -2], [-5.6, -6], [-1.2, -8.3], [2.6, -7.3], [7, -8.6], [9.1, -12.5], [7.8, -16.8], [4.2, -19.2], [0.4, -18.7],
  [-4.4, -15.9], [-8.4, -17.4], [-9.4, -22.5], [-7.6, -28.2], [-1.4, -32.2], [2.8, -30], [3.2, -24], [2.6, -20.4], [0.2, -18.6], [-2.4, -14.2], [-0.6, -8.2], [2.8, -4.6],
]
const WIDE: [number, number][] = [
  [-1.4, 6.6], [-5.5, 8.4], [-12.5, 8.2], [-19, 8], [-21.2, 4], [-18.4, 0.2], [-12.5, -2.4], [-5, -2.6], [1, -5.8], [7.4, -6], [9.6, -10], [6.5, -14.6],
  [1, -15.6], [-4.6, -14.4], [-7.6, -9.6], [-5, -5.4], [1, -3.2], [6.5, -1], [10.5, -2.4], [18.4, -2.2], [22.2, 1.6], [19.4, 6.4], [13, 8.4], [6.4, 8], [3.2, 6.4],
]
export const TURNS = (tall: boolean, home: Round) =>
  new THREE.CatmullRomCurve3([[home.x, home.z] as [number, number], ...(tall ? TALL : WIDE)].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')

/** The way of the great parade: past every country in turn, on the outside, to the square in front of the palace. It never touches an island. */
const PARADE_TALL: [number, number][] = [
  [-9.8, -3.5], [-9.9, 2], [-8.4, 6.8], [-3, 8.6], [2.6, 7], [5.6, 1.5], [7.4, -5], [9.6, -10.5], [9.4, -15.5], [6.4, -20.2], [4.4, -24.5], [3.2, -29.5], [-1.5, -32.6], [-7.6, -30], [-10.1, -25], [-10.8, -18.5], [-10.4, -13], [-8.7, -8.9],
]
const PARADE_WIDE: [number, number][] = [
  [-0.6, 5.4], [-5.5, 8.6], [-12.5, 8.6], [-19, 8], [-21.4, 4], [-18.6, 0], [-13.6, -4], [-9.6, -9], [-5.4, -14.6], [1, -16.4], [7, -15], [11, -10.4], [14.4, -5.4], [20, -2.6], [22.6, 1.8], [19.6, 7.2], [13, 9], [6.4, 8.8], [1.6, 8], [-1.1, 5.6], [-0.4, 3], [1.9, 1.5],
]
/** The side of the turtle on which the open sea lies, and the camera with it: 1 for its left. */
export const SEAWARD = (tall: boolean) => (tall ? -1 : 1)
/** Where the turtle waits once the child has jumped off, out of the way of the stage. */
export const ASIDE = (tall: boolean) => (tall ? new THREE.Vector3(-10.2, 0, -8.4) : new THREE.Vector3(4.8, 0, 0.1))
export const PARADE_WAY = (tall: boolean) => new THREE.CatmullRomCurve3((tall ? PARADE_TALL : PARADE_WIDE).map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')

/** How much water there is between a place and the nearest island. */
export const clearance = (at: { x: number; z: number }, islands: Round[]) => Math.min(...islands.map((i) => Math.hypot(i.x - at.x, i.z - at.z) - i.radius))
