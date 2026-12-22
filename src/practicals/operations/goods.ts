import { ball, box, rod, sculpt, type Part } from '../../three/sculpt'

const RED = '#e8432e', LEAF = '#3d9a4b', WOOD = '#c98b4a', DARK = '#2b3440'
const heap = (y: number, wide: number, deep: number): Part[] => [-1, 0, 1].flatMap((x) => [-0.5, 0.5].map((z): Part => ({ shape: ball, colour: RED, at: [x * wide, y, z * deep], size: 0.075 })))
const wheels = (x: number, z: number): Part[] => [-x, x].flatMap((a) => [-z, z].map((b): Part => ({ shape: rod, colour: DARK, at: [a, 0.07, b], turn: [Math.PI / 2, 0, 0], size: [0.07, 0.05, 0.07] })))
/** One tomato, then ten times as much each time: a net, a crate, a barrel, a cart and a lorry. */
export const GOODS = [
  [{ shape: ball, colour: RED, at: [0, 0.16, 0], size: [0.18, 0.155, 0.18] }, { shape: box, colour: LEAF, at: [0, 0.31, 0], size: [0.15, 0.03, 0.05] }, { shape: box, colour: LEAF, at: [0, 0.31, 0], size: [0.05, 0.03, 0.15] }],
  [{ shape: ball, colour: '#f2a03d', at: [0, 0.16, 0], size: [0.19, 0.17, 0.17] }, { shape: rod, colour: '#c2262f', at: [0, 0.32, 0], size: [0.05, 0.05, 0.05] }, { shape: ball, colour: '#f2a03d', at: [0, 0.38, 0], size: [0.1, 0.05, 0.09] }],
  [{ shape: box, colour: WOOD, at: [0, 0.12, 0], size: [0.4, 0.22, 0.32] }, { shape: box, colour: '#a86c30', at: [0, 0.12, 0], size: [0.42, 0.05, 0.34] }, ...heap(0.25, 0.12, 0.15)],
  [{ shape: rod, colour: '#8a5a9e', at: [0, 0.18, 0], size: [0.17, 0.36, 0.17] }, { shape: rod, colour: '#f3d36b', at: [0, 0.1, 0], size: [0.178, 0.04, 0.178] }, { shape: rod, colour: '#f3d36b', at: [0, 0.27, 0], size: [0.178, 0.04, 0.178] }, ...heap(0.37, 0.07, 0.12)],
  [{ shape: box, colour: '#2f73d0', at: [0, 0.2, 0], size: [0.4, 0.16, 0.26] }, ...wheels(0.12, 0.14), ...heap(0.3, 0.12, 0.12)],
  [{ shape: box, colour: '#2fb0c9', at: [0.13, 0.23, 0], size: [0.14, 0.26, 0.24] }, { shape: box, colour: '#fff3dc', at: [-0.08, 0.22, 0], size: [0.27, 0.22, 0.26] }, { shape: box, colour: '#fff3dc', at: [0.17, 0.29, 0], size: [0.08, 0.09, 0.25] }, ...wheels(0.13, 0.12)],
].map((parts) => sculpt(parts as Part[]))
