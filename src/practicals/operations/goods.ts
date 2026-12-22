import { ball, box, cone, rod, sculpt, type Part } from '../../three/sculpt'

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

const note = (colour: string, pale: string, y = 0.03): Part[] => [
  { shape: box, colour, at: [0, y, 0], size: [0.42, 0.035, 0.24] }, { shape: box, colour: pale, at: [0, y + 0.02, 0], size: [0.3, 0.012, 0.16] }, { shape: rod, colour, at: [0.05, y + 0.03, 0], size: [0.055, 0.01, 0.055] },
]
const coin = (size: number, rim: string, face: string): Part[] => [
  { shape: rod, colour: rim, at: [0, 0.04, 0], size: [size, 0.07, size] }, { shape: rod, colour: face, at: [0, 0.045, 0], size: [size * 0.76, 0.075, size * 0.76] },
]
/** Rupees, ten times as much each time: two coins, two notes, a bundle of notes and a case. */
export const MONEY = [
  coin(0.13, '#c79a2b', '#f0cb58'),
  coin(0.18, '#9aa6ad', '#dbe3e7'),
  note('#ee7a2c', '#ffd9b0'),
  note('#3f9a55', '#cdebc6'),
  [...[0, 1, 2, 3].flatMap((i) => note('#3f9a55', '#cdebc6', 0.03 + i * 0.05)), { shape: box, colour: '#d8343c', at: [0, 0.11, 0], size: [0.09, 0.23, 0.26] }],
  [{ shape: box, colour: '#8a5a33', at: [0, 0.15, 0], size: [0.44, 0.26, 0.3] }, { shape: box, colour: '#ffc93c', at: [0, 0.17, 0.15], size: [0.1, 0.08, 0.03] }],
].map((parts) => sculpt(parts as Part[]))

export type Crop = 'tomato' | 'okra' | 'olive'
/** What is shared out: single ones, nets of ten and crates of a hundred. */
export const CROPS: Record<Crop, typeof GOODS> = {
  tomato: GOODS.slice(0, 3),
  okra: [sculpt([
    { shape: cone, colour: '#6fae3f', at: [0.04, 0.09, 0], turn: [0, 0, -Math.PI / 2], size: [0.085, 0.4, 0.085] },
    { shape: rod, colour: '#4c8a30', at: [-0.17, 0.09, 0], turn: [0, 0, Math.PI / 2], size: [0.07, 0.05, 0.07] }, { shape: rod, colour: '#4c8a30', at: [-0.23, 0.09, 0], turn: [0, 0, Math.PI / 2], size: [0.025, 0.09, 0.025] },
  ]), ...GOODS.slice(1, 3)],
  olive: [sculpt([{ shape: ball, colour: '#8fb03a', at: [0, 0.12, 0], size: [0.18, 0.12, 0.13] }, { shape: ball, colour: '#c3d975', at: [-0.03, 0.19, 0.03], size: [0.07, 0.04, 0.05] }]), ...GOODS.slice(1, 3)],
}
