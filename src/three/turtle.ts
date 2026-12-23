import * as THREE from 'three'
import { ball, orb, rod, type Part } from './sculpt'

const SKIN = '#7ccf6b', DARK = '#1f7a55', SHELL = '#2f9e6b', RIM = '#e2b45a', INK = '#12343b'
type Triple = [number, number, number]
const mirrored = (make: (side: 1 | -1) => Part[]) => [...make(-1), ...make(1)]
const dome = new THREE.SphereGeometry(1, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2)

/** A head that looks along z, with its middle at the origin. */
const headParts = (): Part[] => [
  { shape: orb, colour: SKIN, size: [0.6, 0.55, 0.66] }, { shape: orb, colour: '#94dd80', at: [0, -0.12, 0.24], size: [0.5, 0.36, 0.5] },
  ...mirrored((s) => [
    { shape: orb, colour: '#ffffff', at: [s * 0.3, 0.24, 0.4], size: [0.2, 0.24, 0.17] }, { shape: ball, colour: INK, at: [s * 0.28, 0.33, 0.51], size: [0.115, 0.135, 0.085] }, { shape: ball, colour: '#ffffff', at: [s * 0.25, 0.4, 0.565], size: 0.04 },
    { shape: ball, colour: '#ff9fb0', at: [s * 0.42, -0.06, 0.46], size: [0.09, 0.06, 0.06] }, { shape: ball, colour: DARK, at: [s * 0.08, 0.03, 0.75], size: 0.022 },
  ]),
  ...Array.from({ length: 9 }, (_, i): Part => { const a = (i / 8 - 0.5) * 1.5; return { shape: ball, colour: DARK, at: [Math.sin(a) * 0.34, -0.24 + Math.abs(Math.sin(a)) * 0.12, 0.4 + Math.cos(a) * 0.31], size: 0.035 } }),
]
const flipper = (long: number): Part[] => [
  { shape: orb, colour: SKIN, at: [long * 0.5, 0, 0], size: [long * 0.62, 0.13, long * 0.27] },
  ...[0.35, 0.62, 0.86].map((x, i): Part => ({ shape: ball, colour: '#5fb653', at: [long * x, 0.1, (i % 2 ? 0.05 : -0.06) * long], size: [long * 0.075, 0.04, long * 0.06] })),
]

/** How high the shell is above its rim, at a place on it. */
const ACROSS = 2.05, HIGH = 1, LONG = 2.15
export const PITCH = 1
/** Where a cell lies on the shell, counted from 0 along the rows, and how it is tilted. */
export function cellAt(index: number) {
  const x = ((index % 3) - 1) * PITCH, z = (Math.floor(index / 3) - 1) * PITCH
  const y = HIGH * Math.sqrt(1 - (x / ACROSS) ** 2 - (z / LONG) ** 2)
  const up = new THREE.Vector3(x / ACROSS ** 2, y / HIGH ** 2, z / LONG ** 2).normalize()
  return { at: new THREE.Vector3(x, y, z), turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up) }
}
/** The turtle of the map, in pieces that move. Its shell has room for nine cells. */
export const giantParts = {
  /** Gold once the child has found the last secret. */
  shell: (golden = false): Part[] => [
    { shape: orb, colour: golden ? '#fff0b8' : RIM, at: [0, 0, 0], size: [2.28, 0.26, 2.38] }, { shape: orb, colour: '#f3d9a0', at: [0, -0.16, 0], size: [2.02, 0.3, 2.1] }, { shape: dome, colour: golden ? '#f2a900' : SHELL, size: [ACROSS, HIGH, LONG] },
    ...Array.from({ length: 20 }, (_, i): Part => { const a = (i / 20) * Math.PI * 2; return { shape: ball, colour: golden ? (i % 2 ? '#fff6d0' : '#ffd447') : i % 2 ? '#f0c878' : '#cf9a3d', at: [Math.sin(a) * 2.14, 0.13, Math.cos(a) * 2.24], size: [0.2, 0.11, 0.2] } }),
    { shape: orb, colour: SKIN, at: [0, -0.02, -2.4], size: [0.16, 0.1, 0.36] }, { shape: orb, colour: SKIN, at: [0, 0.02, 2.2], size: [0.42, 0.32, 0.6] },
  ],
  head: headParts, front: () => flipper(1.9), back: () => flipper(1.05),
}

/** A small one, for the table and as a friend. It stands on the ground and looks along z. */
export const babyParts = (): Part[] => {
  const cell = (x: number, z: number, colour: string): Part => ({ shape: ball, colour, at: [x, 0.2 + 0.27 * Math.sqrt(Math.max(0, 1 - (x / 0.34) ** 2 - ((z + 0.05) / 0.38) ** 2)), z], size: [0.075, 0.03, 0.08] })
  return [
    { shape: orb, colour: RIM, at: [0, 0.2, -0.05], size: [0.37, 0.07, 0.41] }, { shape: dome, colour: SHELL, at: [0, 0.2, -0.05], size: [0.34, 0.27, 0.38] },
    ...[-0.17, 0, 0.17].flatMap((x) => [-0.23, -0.05, 0.13].map((z) => cell(x, z, x === 0 && z === -0.05 ? '#ffc93c' : '#7fd8a4'))),
    ...headParts().map((p): Part => {
      const s = 0.36
      const size: Triple = typeof p.size === 'number' ? [p.size * s, p.size * s, p.size * s] : (p.size ?? [1, 1, 1]).map((n) => n * s) as Triple
      const [x, y, z] = p.at ?? [0, 0, 0]
      return { ...p, size, at: [x * s, 0.42 + y * s, 0.42 + z * s] }
    }),
    { shape: rod, colour: SKIN, at: [0, 0.29, 0.34], turn: [0.7, 0, 0], size: [0.1, 0.2, 0.1] },
    ...mirrored((s) => [
      { shape: orb, colour: SKIN, at: [s * 0.32, 0.1, 0.2], turn: [0, s * 0.5, s * -0.45], size: [0.16, 0.06, 0.1] }, { shape: orb, colour: SKIN, at: [s * 0.26, 0.09, -0.3], turn: [0, s * -0.5, s * -0.4], size: [0.13, 0.055, 0.09] },
    ]),
  ]
}
