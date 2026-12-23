import * as THREE from 'three'
import { ball, bead, box, cone, pebble, rod, type Part } from './sculpt'

type Triple = [number, number, number]

/** The same "random" island every time the app opens. */
export function dice(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

export function palmParts(x: number, z: number, size: number, lean = 0.12): Part[] {
  const parts: Part[] = []
  let px = 0
  for (let i = 0; i < 5; i++) {
    px += lean * i * 0.32 * size
    parts.push({ shape: rod, colour: i % 2 ? '#a8733f' : '#b98049', at: [x + px, (0.25 + i * 0.52) * size, z], turn: [0, i, -Math.atan(lean * i * 0.62)], size: [(0.15 - i * 0.014) * size, 0.58 * size, (0.15 - i * 0.014) * size] })
  }
  const top: Triple = [x + px + 0.08 * size, 2.62 * size, z]
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2
    for (const [out, drop, tilt, length] of [[0.48, 0.1, -0.12, 0.55], [1.14, -0.18, -0.75, 0.42]]) {
      const leaf = new THREE.SphereGeometry(1, 7, 5)
      leaf.scale(length * size, 0.045 * size, 0.2 * size)
      leaf.rotateZ(tilt)
      leaf.translate(out * size, drop * size, 0)
      leaf.rotateY(-a)
      parts.push({ shape: leaf, colour: i % 2 ? '#2fa35a' : '#49c06a', at: top })
    }
  }
  for (let i = 0; i < 3; i++) parts.push({ shape: ball, colour: '#f2a93b', at: [top[0] + Math.cos(i * 2.1) * 0.17 * size, top[1] - 0.12 * size, z + Math.sin(i * 2.1) * 0.17 * size], size: 0.12 * size })
  return parts
}

export const bush = (x: number, z: number, size: number): Part[] => [
  { shape: pebble, colour: '#3fae5c', at: [x, 0.22 * size, z], size: [0.42 * size, 0.34 * size, 0.4 * size] },
  { shape: pebble, colour: '#58c66f', at: [x + 0.32 * size, 0.16 * size, z + 0.12 * size], size: 0.26 * size },
  { shape: pebble, colour: '#ff7aa8', at: [x - 0.12 * size, 0.5 * size, z + 0.16 * size], size: 0.07 * size },
  { shape: pebble, colour: '#ffd447', at: [x + 0.2 * size, 0.42 * size, z + 0.24 * size], size: 0.07 * size },
]
export const rock = (x: number, z: number, size: number): Part[] => [
  { shape: pebble, colour: '#a3acae', at: [x, 0.12 * size, z], turn: [0.4, x, 0.2], size: [0.4 * size, 0.28 * size, 0.33 * size] },
]
const flower = (x: number, z: number, colour: string): Part[] => [
  { shape: rod, colour: '#2f9a4f', at: [x, 0.11, z], size: [0.016, 0.22, 0.016] },
  ...Array.from({ length: 5 }, (_, i): Part => ({
    shape: bead, colour, at: [x + Math.cos(i * 1.257) * 0.08, 0.23, z + Math.sin(i * 1.257) * 0.08], size: [0.06, 0.03, 0.06],
  })),
  { shape: bead, colour: '#ffd447', at: [x, 0.25, z], size: 0.045 },
]

/** A round island with an uneven edge, its grass at height 0. */
export function islandParts(radius: number, seed: number, { sand, side, grass }: Land = LANDS[0]): Part[] {
  const roll = dice(seed)
  const bumps = Array.from({ length: 5 }, () => roll() * Math.PI * 2)
  const disc = (r: number, bottom: number, top: number, slope: number) => {
    const shape = new THREE.CylinderGeometry(r, r + slope, top - bottom, 44, 1)
    const p = shape.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i))
      const push = 1 + 0.035 * Math.sin(a * 2 + bumps[0]) + 0.03 * Math.sin(a * 3 + bumps[1]) + 0.018 * Math.sin(a * 7 + bumps[2])
      p.setX(i, p.getX(i) * push)
      p.setZ(i, p.getZ(i) * push)
    }
    shape.translate(0, (top + bottom) / 2, 0)
    shape.computeVertexNormals()
    return shape
  }
  return [
    { shape: disc(radius * 1.0 + 0.32, -1.3, -0.34, 0.42), colour: sand },
    { shape: disc(radius, -0.6, -0.12, 0.12), colour: side },
    { shape: disc(radius - 0.05, -0.2, 0, 0.05), colour: grass },
  ]
}

/** Trees that shape each country, next to its colours. */
const cypress = (x: number, z: number, size: number): Part[] => [
  { shape: rod, colour: '#8a5a33', at: [x, 0.18 * size, z], size: [0.09 * size, 0.4 * size, 0.09 * size] },
  ...[0, 1, 2].map((i): Part => ({ shape: cone, colour: i % 2 ? '#2f8f6b' : '#257a5c', at: [x, (0.75 + i * 0.5) * size, z], turn: [0, i, 0], size: [(0.5 - i * 0.11) * size, 0.9 * size, (0.5 - i * 0.11) * size] })),
]
const blossom = (x: number, z: number, size: number): Part[] => [
  { shape: rod, colour: '#7a5147', at: [x, 0.5 * size, z], turn: [0, 0, 0.08], size: [0.09 * size, 1.05 * size, 0.09 * size] },
  ...[[0, 1.35, 0, 0.55], [0.42, 1.15, 0.1, 0.4], [-0.4, 1.2, 0.12, 0.42], [0.08, 1.2, 0.4, 0.38], [0, 1.75, -0.05, 0.36]].map(([dx, y, dz, r], i): Part => ({ shape: pebble, colour: ['#ff9ecb', '#ffb9da', '#ff86bd'][i % 3], at: [x + dx * size, y * size, z + dz * size], size: r * size })),
]

interface Land { sand: string; side: string; grass: string }
/** Green palms, golden hills with dark cypresses, and violet meadows with blossom. */
export const LANDS: Land[] = [
  { sand: '#f6dfa3', side: '#5fbf5a', grass: '#84d66b' }, { sand: '#f3c08a', side: '#d9952f', grass: '#f7cf5c' }, { sand: '#fbe6f1', side: '#7f6bd0', grass: '#b7a4f5' },
]
export const TREES = [(x: number, z: number, size: number) => palmParts(x, z, size, x > 0 ? -0.14 : 0.14), (x: number, z: number, size: number) => cypress(x, z, size * 0.95), (x: number, z: number, size: number) => blossom(x, z, size * 0.95)]

const arc = (r: number, tube: number, angle: number) => new THREE.TorusGeometry(r, tube, 6, 28, angle)
const RED = '#ff5a4f', BLUE = '#3b8bff', GREEN = '#2fbf71', SUN = '#ffc93c', PURPLE = '#9a6bff', WHITE = '#fffaf0'

/** What stands on each island of the map: one toy for each lesson. */
export const TOYS: Record<string, Part[]> = {
  'place-value': [
    ...[0, 1, 2].map((i): Part => ({ shape: box, colour: i % 2 ? '#38cc7c' : GREEN, at: [-0.75, 0.14 + i * 0.25, -0.45], size: [1.05, 0.23, 1.05] })),
    ...[0, 1, 2].map((i): Part => ({ shape: box, colour: i % 2 ? '#ff7a6e' : RED, at: [0.2 + i * 0.25, 0.55, -0.7], size: [0.2, 1.1, 0.2] })),
    ...[0, 1, 2].map((i): Part => ({ shape: box, colour: BLUE, at: [0.95, 0.13 + i * 0.24, -0.25 - (i % 2) * 0.05], turn: [0, i * 0.5, 0], size: 0.23 })),
  ],
  operations: [
    { shape: box, colour: RED, at: [-0.5, 0.5, 0], size: [0.8, 0.24, 0.26] }, { shape: box, colour: RED, at: [-0.5, 0.5, 0], size: [0.24, 0.8, 0.26] },
    { shape: box, colour: BLUE, at: [0.55, 0.42, 0.25], turn: [0, 0, 0.78], size: [0.8, 0.2, 0.24] }, { shape: box, colour: BLUE, at: [0.55, 0.42, 0.25], turn: [0, 0, -0.78], size: [0.8, 0.2, 0.24] },
    { shape: box, colour: SUN, at: [0.1, 0.62, -0.75], size: [0.8, 0.2, 0.24] }, { shape: ball, colour: SUN, at: [0.1, 0.95, -0.75], size: 0.14 }, { shape: ball, colour: SUN, at: [0.1, 0.28, -0.75], size: 0.14 },
  ],
  'number-line': [
    { shape: box, colour: WHITE, at: [0, 0.42, 0], size: [2.5, 0.12, 0.42] },
    ...Array.from({ length: 9 }, (_, i): Part => ({ shape: box, colour: i === 4 ? RED : '#25525c', at: [-1.1 + i * 0.275, 0.5, 0.05], size: [0.05, 0.06, i % 2 ? 0.2 : 0.32] })),
    ...[-1.05, 1.05].map((x): Part => ({ shape: rod, colour: '#b98049', at: [x, 0.2, 0], size: [0.1, 0.45, 0.1] })),
    { shape: ball, colour: GREEN, at: [0.55, 0.72, 0], size: [0.24, 0.2, 0.22] }, { shape: ball, colour: WHITE, at: [0.47, 0.92, 0.08], size: 0.075 }, { shape: ball, colour: WHITE, at: [0.65, 0.92, 0.08], size: 0.075 },
    { shape: ball, colour: '#17262e', at: [0.47, 0.93, 0.14], size: 0.035 }, { shape: ball, colour: '#17262e', at: [0.65, 0.93, 0.14], size: 0.035 },
  ],
  angles: [
    { shape: arc(0.85, 0.09, Math.PI), colour: SUN, at: [0, 0.1, 0] }, { shape: box, colour: SUN, at: [0, 0.12, 0], size: [1.85, 0.16, 0.18] },
    { shape: box, colour: RED, at: [0.33, 0.45, 0.06], turn: [0, 0, 0.9], size: [1.0, 0.08, 0.1] }, { shape: arc(0.42, 0.05, 0.9), colour: BLUE, at: [0, 0.14, 0.08] },
    { shape: ball, colour: WHITE, at: [0, 0.14, 0.1], size: 0.1 },
  ],
  time: [
    { shape: box, colour: '#c98b57', at: [0, 0.6, -0.1], size: [0.62, 1.2, 0.55] }, { shape: cone, colour: RED, at: [0, 1.75, -0.1], turn: [0, 0.45, 0], size: [0.62, 0.55, 0.62] },
    { shape: rod, colour: WHITE, at: [0, 1.0, 0.18], turn: [Math.PI / 2, 0, 0], size: [0.36, 0.08, 0.36] }, { shape: box, colour: '#17262e', at: [0, 1.1, 0.24], size: [0.05, 0.22, 0.03] },
    { shape: box, colour: RED, at: [0.08, 1.0, 0.24], size: [0.18, 0.05, 0.03] }, { shape: box, colour: '#8a5a33', at: [0, 0.22, 0.18], size: [0.24, 0.42, 0.05] },
  ],
  estimation: [
    { shape: rod, colour: '#25808a', at: [0, 0.55, 0], size: [0.07, 1.1, 0.07] }, { shape: rod, colour: '#25808a', at: [0, 0.06, 0], size: [0.38, 0.12, 0.38] },
    { shape: box, colour: SUN, at: [0, 1.08, 0], turn: [0, 0, 0.16], size: [1.8, 0.08, 0.1] },
    { shape: rod, colour: BLUE, at: [-0.8, 0.62, 0], size: [0.38, 0.07, 0.38] }, { shape: rod, colour: BLUE, at: [0.8, 0.86, 0], size: [0.38, 0.07, 0.38] },
    { shape: rod, colour: WHITE, at: [-0.8, 0.78, 0], size: [0.02, 0.36, 0.02] }, { shape: rod, colour: WHITE, at: [0.8, 1.02, 0], size: [0.02, 0.36, 0.02] },
    { shape: ball, colour: RED, at: [-0.88, 0.76, 0.1], size: 0.14 }, { shape: ball, colour: '#ff9f43', at: [-0.68, 0.76, 0.05], size: 0.14 }, { shape: ball, colour: RED, at: [0.8, 1.0, 0.1], size: 0.14 },
  ],
  gate: [
    ...[-0.95, 0.95].flatMap((x): Part[] => [
      { shape: rod, colour: '#e9e2d2', at: [x, 0.95, 0], size: [0.4, 1.9, 0.4] }, { shape: rod, colour: '#cfc5b0', at: [x, 1.92, 0], size: [0.48, 0.14, 0.48] }, { shape: cone, colour: RED, at: [x, 2.35, 0], size: [0.5, 0.8, 0.5] },
      { shape: ball, colour: SUN, at: [x, 2.8, 0], size: 0.09 },
    ]),
    { shape: box, colour: '#e9e2d2', at: [0, 1.66, 0], size: [1.5, 0.42, 0.5] }, { shape: box, colour: '#cfc5b0', at: [0, 1.92, 0], size: [1.6, 0.12, 0.56] },
    { shape: ball, colour: SUN, at: [0, 1.7, 0.27], size: 0.16 },
  ],
  factors: Array.from({ length: 12 }, (_, i): Part => ({
    shape: ball, colour: [RED, SUN, BLUE][i % 3], at: [-0.42 + (i % 3) * 0.42, 0.2, -0.65 + Math.floor(i / 3) * 0.42], size: 0.19,
  })),
  'number-types': [[-0.45, 0, 0], [0, 0, 0], [0.45, 0, 0], [-0.22, 1, 0], [0.22, 1, 0], [0, 2, 0]].map(([x, row], i): Part => ({
    shape: ball, colour: [PURPLE, BLUE, GREEN, SUN, '#ff9f43', RED][i], at: [x, 0.24 + row * 0.38, 0], size: 0.24,
  })),
}

/** One of the two doors of a gate, seen from its hinge. */
export const DOOR: Part[] = [
  { shape: box, colour: '#9a5b2e', at: [0.3, 0.73, 0], size: [0.6, 1.44, 0.12] }, ...[0.12, 0.3, 0.48].map((x): Part => ({ shape: box, colour: '#7d4722', at: [x, 0.73, 0.05], size: [0.025, 1.4, 0.05] })),
  ...[0.3, 1.15].map((y): Part => ({ shape: box, colour: '#5d6a72', at: [0.3, y, 0.065], size: [0.6, 0.09, 0.04] })), { shape: ball, colour: SUN, at: [0.5, 0.73, 0.1], size: 0.07 },
]

/** The garden around the table. */
export function gardenParts(): Part[] {
  const roll = dice(77)
  const flowers = Array.from({ length: 34 }, () => {
    const a = roll() * Math.PI * 2
    const r = 5.2 + roll() * 2.1
    return flower(Math.cos(a) * r, 0.6 + Math.sin(a) * r, ['#ff7aa8', '#ffffff', '#ff9f43', '#c79bff'][Math.floor(roll() * 4)])
  }).flat()
  return [
    ...islandParts(8, 5),
    ...palmParts(-5.3, -3.1, 1.25, 0.1), ...palmParts(5.1, -3.5, 1.45, -0.1), ...palmParts(-6.6, 0.6, 1, -0.12), ...palmParts(6.7, 1.2, 0.95, 0.1),
    ...bush(-3.1, -4.9, 1.3), ...bush(3.3, -5.1, 1.5), ...bush(5.7, -1.2, 1.1), ...bush(-5.6, 3.4, 1.2), ...bush(5.4, 4.5, 1), ...rock(-4.4, -4.6, 1.3), ...rock(6.3, 3, 1.5), ...rock(-6.3, 2, 1),
    ...flowers,
  ]
}

/** The frog of the number line, who can also become the child's friend. */
export const frogParts: Part[] = [
  { shape: ball, colour: '#4fc14b', at: [0, 0.2, 0], size: [0.3, 0.2, 0.32] },
  { shape: ball, colour: '#dff5b4', at: [0, 0.16, 0.12], size: [0.22, 0.14, 0.22] },
  ...[-1, 1].flatMap((s): Part[] => [
    { shape: ball, colour: '#4fc14b', at: [s * 0.15, 0.4, 0.12], size: 0.11 },
    { shape: ball, colour: '#ffffff', at: [s * 0.15, 0.43, 0.18], size: 0.085 },
    { shape: ball, colour: '#12343b', at: [s * 0.15, 0.45, 0.24], size: 0.045 },
    { shape: ball, colour: '#38a336', at: [s * 0.31, 0.12, -0.08], turn: [0, s * 0.5, 0], size: [0.11, 0.11, 0.22] },
    { shape: ball, colour: '#38a336', at: [s * 0.24, 0.03, 0.27], size: [0.12, 0.03, 0.1] },
    { shape: ball, colour: '#ff9fb0', at: [s * 0.2, 0.25, 0.25], size: 0.045 },
  ]),
]
