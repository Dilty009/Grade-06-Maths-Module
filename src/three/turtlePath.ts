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

/** How much water there is between a place and the nearest island. */
export const clearance = (at: { x: number; z: number }, islands: Round[]) => Math.min(...islands.map((i) => Math.hypot(i.x - at.x, i.z - at.z) - i.radius))
