import * as THREE from 'three'

interface Round { x: number; z: number; radius: number }
/** Points of the turtle's way round, between and behind the countries. It starts and ends at its button. */
const TALL: [number, number][] = [[3.4, -2.5], [2.6, -6.2], [0.1, -7.7], [-4.6, -9], [-5.6, -13], [-2.4, -16.6], [1.6, -19.6], [4.6, -18.6], [4.3, -14.8], [5, -9], [6, -3.5]]
const WIDE: [number, number][] = [[-0.7, -0.6], [-6.5, -4], [-12.8, -5.2], [-12.5, -11], [-6.5, -15.4], [1, -16.2], [8.5, -15.4], [14.5, -11], [14.8, -5.2], [8.5, -4], [2.7, -0.6]]
export const TURNS = (tall: boolean, home: Round) =>
  new THREE.CatmullRomCurve3([[home.x, home.z] as [number, number], ...(tall ? TALL : WIDE)].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')

/** How much water there is between a place and the nearest island. */
export const clearance = (at: { x: number; z: number }, islands: Round[]) => Math.min(...islands.map((i) => Math.hypot(i.x - at.x, i.z - at.z) - i.radius))
