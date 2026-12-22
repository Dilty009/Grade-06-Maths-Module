import * as THREE from 'three'
import { ball, box, cone, orb, pebble, rod, sculpt, type Part } from './sculpt'

/** Small things to count. Each fits in a square of one unit and stands on the ground. */
const MAKE = {
  counter: () => [{ shape: rod, colour: '#ffd54a', at: [0, 0.12, 0], size: [0.42, 0.24, 0.42] }, { shape: rod, colour: '#fff0b3', at: [0, 0.25, 0], size: [0.28, 0.03, 0.28] }],
  pot: () => [
    { shape: new THREE.CylinderGeometry(0.46, 0.34, 0.5, 4), colour: '#c79a63', at: [0, 0.25, 0], turn: [0, Math.PI / 4, 0] }, { shape: rod, colour: '#4b3324', at: [0, 0.49, 0], size: [0.3, 0.04, 0.3] },
    { shape: rod, colour: '#4f9d3a', at: [0, 0.7, 0], size: [0.03, 0.42, 0.03] }, ...[-1, 1].map((s) => ({ shape: ball, colour: '#6cc24a', at: [s * 0.16, 0.86, 0], turn: [0, 0, s * 0.5], size: [0.18, 0.05, 0.1] })),
  ],
  olive: () => [{ shape: orb, colour: '#7da23a', at: [0, 0.3, 0], turn: [0.3, 0, 0.5], size: [0.28, 0.36, 0.28] }],
  brinjal: () => [{ shape: orb, colour: '#5b2467', at: [0, 0.2, 0.08], size: [0.2, 0.2, 0.36] }, { shape: cone, colour: '#4f9d3a', at: [0, 0.2, -0.3], turn: [-Math.PI / 2, 0, 0], size: [0.12, 0.16, 0.12] }],
  toffee: () => [{ shape: orb, colour: '#1fa5c4', at: [0, 0.2, 0], size: [0.24, 0.2, 0.2] }, ...[-1, 1].map((s) => ({ shape: cone, colour: '#d7e04a', at: [s * 0.32, 0.2, 0], turn: [0, 0, s * Math.PI / 2], size: [0.16, 0.2, 0.16] }))],
  book: () => [-1, 1].map((s) => ({ shape: box, colour: s > 0 ? '#fffdf6' : '#f1ead8', at: [s * 0.21, 0.1, 0], turn: [0, 0, s * 0.12], size: [0.42, 0.08, 0.6] })).concat([{ shape: box, colour: '#d2552d', at: [0, 0.03, 0], turn: [0, 0, 0], size: [0.9, 0.04, 0.66] }]),
  pen: () => [{ shape: rod, colour: '#23303a', at: [0, 0.1, 0], turn: [Math.PI / 2, 0, 0], size: [0.07, 0.62, 0.07] }, { shape: cone, colour: '#e0b03a', at: [0, 0.1, 0.4], turn: [Math.PI / 2, 0, 0], size: [0.07, 0.18, 0.07] }],
  mango: () => [{ shape: orb, colour: '#ffb52e', at: [0, 0.22, 0], turn: [0, 0.5, 0], size: [0.24, 0.22, 0.34] }, { shape: ball, colour: '#ff8a3c', at: [0.07, 0.27, 0.1], size: 0.17 }],
  icecream: () => [{ shape: cone, colour: '#d99a52', at: [0, 0.3, 0], turn: [Math.PI, 0, 0], size: [0.22, 0.6, 0.22] }, { shape: ball, colour: '#ff9ac4', at: [-0.1, 0.68, 0], size: 0.17 }, { shape: ball, colour: '#8fd16b', at: [0.11, 0.68, 0.03], size: 0.17 }, { shape: ball, colour: '#6b3a26', at: [0, 0.83, 0], size: 0.16 }],
  fish: () => [{ shape: orb, colour: '#ff8a2b', at: [0, 0.2, 0.05], size: [0.15, 0.2, 0.32] }, { shape: cone, colour: '#ffb25e', at: [0, 0.2, -0.36], turn: [Math.PI / 2, 0, 0], size: [0.06, 0.26, 0.2] }, { shape: ball, colour: '#23303a', at: [0.11, 0.27, 0.26], size: 0.035 }, { shape: ball, colour: '#23303a', at: [-0.11, 0.27, 0.26], size: 0.035 }],
  flower: () => [...Array.from({ length: 8 }, (_, i) => ({ shape: ball, colour: i % 2 ? '#e83fae' : '#ff6cc6', at: [Math.cos(i * 0.785) * 0.24, 0.1, Math.sin(i * 0.785) * 0.24], turn: [0, -i * 0.785, 0], size: [0.18, 0.05, 0.09] })), { shape: ball, colour: '#ffd447', at: [0, 0.13, 0], size: 0.12 }],
  carrot: () => [{ shape: cone, colour: '#ff7a1f', at: [0, 0.15, 0.08], turn: [Math.PI / 2, 0, 0], size: [0.15, 0.66, 0.15] }, { shape: cone, colour: '#4f9d3a', at: [0, 0.15, -0.36], turn: [Math.PI / 2, 0, 0], size: [0.13, 0.24, 0.13] }],
  coconut: () => [{ shape: orb, colour: '#6fbf3c', at: [0, 0.32, 0], size: [0.32, 0.34, 0.32] }, { shape: cone, colour: '#8a6a3c', at: [0, 0.67, 0], size: [0.09, 0.1, 0.09] }],
  rambutan: () => [{ shape: orb, colour: '#d92b3a', at: [0, 0.3, 0], size: 0.27 }, ...Array.from({ length: 14 }, (_, i) => { const [a, b] = [i * 2.4, 1 - (i + 0.5) / 7]; const r = Math.sqrt(1 - b * b); return { shape: cone, colour: i % 2 ? '#ff6a4a' : '#9ccc3c', at: [Math.cos(a) * r * 0.31, 0.3 + b * 0.31, Math.sin(a) * r * 0.31], turn: [Math.sin(a) * r * 1.5, 0, -Math.cos(a) * r * 1.5], size: [0.05, 0.16, 0.05] } })],
  child: () => [{ shape: new THREE.CylinderGeometry(0.16, 0.28, 0.52, 10), colour: '#fffaf0', at: [0, 0.28, 0] }, { shape: rod, colour: '#2f73d0', at: [0, 0.1, 0], size: [0.29, 0.2, 0.29] }, { shape: orb, colour: '#a9683f', at: [0, 0.74, 0], size: 0.24 }, { shape: orb, colour: '#241812', at: [0, 0.82, -0.05], size: [0.25, 0.2, 0.24] }],
  egg: () => [{ shape: orb, colour: '#e8b184', at: [0, 0.3, 0], size: [0.27, 0.36, 0.27] }, { shape: rod, colour: '#cfd6c9', at: [0, 0.08, 0], size: [0.38, 0.16, 0.38] }],
  paver: () => [{ shape: box, colour: '#ff9f1c', at: [0, 0.12, 0], size: [0.88, 0.24, 0.88] }, { shape: box, colour: '#ffb84a', at: [0, 0.25, 0], size: [0.72, 0.03, 0.72] }],
  bead: () => [{ shape: orb, colour: '#b5532a', at: [0, 0.32, 0], size: 0.36 }, { shape: pebble, colour: '#f3b488', at: [-0.1, 0.55, 0.14], size: 0.08 }],
  dot: () => [{ shape: rod, colour: '#25705c', at: [0, 0.08, 0], size: [0.42, 0.16, 0.42] }, { shape: rod, colour: '#3f9a80', at: [0, 0.17, 0], size: [0.32, 0.02, 0.32] }],
  coin: () => [{ shape: rod, colour: '#e9c46a', at: [0, 0.08, 0], size: [0.44, 0.16, 0.44] }, { shape: rod, colour: '#fbe3a0', at: [0, 0.17, 0], size: [0.33, 0.02, 0.33] }],
  pipe: () => [{ shape: rod, colour: '#8fa3b0', at: [0, 0.46, 0], turn: [Math.PI / 2, 0, 0], size: [0.46, 1.4, 0.46] }, { shape: rod, colour: '#33414b', at: [0, 0.46, 0.7], turn: [Math.PI / 2, 0, 0], size: [0.34, 0.02, 0.34] }],
} satisfies Record<string, () => unknown[]>
export type Thing = keyof typeof MAKE

const made = new Map<Thing, THREE.BufferGeometry>()
export const thing = (name: Thing) => {
  let shape = made.get(name)
  if (!shape) made.set(name, shape = sculpt(MAKE[name]() as unknown as Part[]))
  return shape
}
