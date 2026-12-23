import * as THREE from 'three'

interface Round { x: number; z: number; radius: number }
/** Points of the turtle's way: once round every country. It starts and ends at its button. */
const TALL: [number, number][] = [
  [1.4, 6.4], [-3.2, 7.9], [-8.6, 7.8], [-10.6, 4.4], [-10.2, -2], [-5.7, -6.7], [-0.2, -10.6], [3.2, -8.9], [8, -11.2], [10.1, -15.7], [8.8, -20.8], [4.3, -24.9], [0.9, -23.7],
  [-3.4, -19.7], [-7.4, -21.6], [-10.6, -30.6], [-8.8, -36.7], [-2.6, -40.7], [1.6, -38.5], [2, -32.5], [1.8, -27.5], [0.8, -23.5], [-1.4, -17.7], [0.4, -10.5], [1.9, -4.8],
]
const WIDE: [number, number][] = [
  [-1.4, 6.6], [-5.5, 8.4], [-12.5, 8.2], [-19, 8], [-21.2, 4], [-18.4, 0.2], [-12.5, -2.4], [-5, -2.6], [1, -5.8], [7.4, -6], [9.6, -10], [6.5, -14.6],
  [1, -15.6], [-4.6, -14.4], [-7.6, -9.6], [-5, -5.4], [1, -3.2], [6.5, -1], [10.5, -2.4], [18.4, -2.2], [22.2, 1.6], [19.4, 6.4], [13, 8.4], [6.4, 8], [3.2, 6.4],
]
export const TURNS = (tall: boolean, home: Round) =>
  new THREE.CatmullRomCurve3([[home.x, home.z] as [number, number], ...(tall ? TALL : WIDE)].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')

/** The way of the great parade: past every country in turn, on the outside, to the square in front of the palace. It never touches an island. */
const PARADE_TALL: [number, number][] = [
  [-11, -3.5], [-11.1, 2], [-9.6, 6.8], [-4.2, 8.6], [1.4, 7], [4.4, 1.5], [6.8, -5.2], [10.6, -13.5], [10.4, -19.2], [5.8, -27.1], [3.2, -33], [2, -38], [-2.7, -41.1], [-8.8, -38.5], [-11.3, -33.5], [-11.2, -21.9], [-10.8, -16.4], [-9.1, -12.3],
]
const PARADE_WIDE: [number, number][] = [
  [-0.6, 5.4], [-5.5, 8.6], [-12.5, 8.6], [-19, 8], [-21.4, 4], [-18.6, 0], [-13.6, -4], [-9.6, -9], [-5.4, -14.6], [1, -16.4], [7, -15], [11, -10.4], [14.4, -5.4], [20, -2.6], [22.6, 1.8], [19.6, 7.2], [13, 9], [6.4, 8.8], [1.6, 8], [-1.1, 5.6], [-0.4, 3], [1.9, 1.5],
]
/** The side of the turtle on which the open sea lies, and the camera with it: 1 for its left. */
export const SEAWARD = (tall: boolean) => (tall ? -1 : 1)
/** Where the turtle waits once the child has jumped off, out of the way of the stage. */
export const ASIDE = (tall: boolean) => (tall ? new THREE.Vector3(-10.6, 0, -11.8) : new THREE.Vector3(4.8, 0, 0.1))
export const PARADE_WAY = (tall: boolean) => new THREE.CatmullRomCurve3((tall ? PARADE_TALL : PARADE_WIDE).map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')

/** How much water there is between a place and the nearest island. */
export const clearance = (at: { x: number; z: number }, islands: Round[]) => Math.min(...islands.map((i) => Math.hypot(i.x - at.x, i.z - at.z) - i.radius))
