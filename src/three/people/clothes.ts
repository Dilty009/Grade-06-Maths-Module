import * as THREE from 'three'
import { itemsOf, lookOf, type Character, type Look } from '../../wardrobe'
import { frogParts } from '../scenery'
import { babyParts } from '../turtle'
import { ball, box, cone, orb, rod, type Part } from '../sculpt'

type Triple = [number, number, number]
export const mirrored = (make: (side: 1 | -1) => Part[]) => [...make(1), ...make(-1)]
/** A turned shape, such as a skirt, from its outline of [radius, height] points. */
export const turned = (outline: [number, number][], flat = 0.82) => {
  const shape = new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), 32)
  shape.scale(1, 1, flat)
  shape.computeVertexNormals()
  return shape
}
const starOutline = (() => {
  const outline = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const [a, r] = [(i / 10) * Math.PI * 2 + Math.PI / 2, i % 2 ? 0.45 : 1]
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return outline
})()
const star = new THREE.ExtrudeGeometry(starOutline, { depth: 0.3, bevelEnabled: false })
const starFrame = (() => {
  const shape = starOutline.clone()
  shape.holes.push(new THREE.Path().absarc(0, 0, 0.36, 0, Math.PI * 2, true))
  return new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false })
})()

const WHITE = '#fffdf7', NAVY = '#27488f', RED = '#e0403f', GOLD = '#ffc93c', PALE = '#dfe6ee'

const shirt = (colour: string) => ({ shape: turned([[0.262, 0.68], [0.27, 0.85], [0.23, 1.02], [0.1, 1.09]]), colour })
const seat = (colour: string) => ({ shape: turned([[0.01, 0.5], [0.24, 0.52], [0.27, 0.62], [0.265, 0.7]]), colour })
const skirt = (colour: string) => ({ shape: turned([[0.45, 0.35], [0.44, 0.38], [0.33, 0.55], [0.255, 0.72]]), colour })
const ring = (r: number, y: number, high: number, colour: string) => ({ shape: turned([[r, y], [r, y + high]]), colour })
const badge = (y: number, size: number, colour: string, z = 0.21): Part => ({ shape: star, colour, at: [0, y, z], turn: [-0.1, 0, 0], size: [size, size, 0.08] })
const tie: Part[] = [
  { shape: ball, colour: RED, at: [0, 1.02, 0.2], size: [0.045, 0.035, 0.035] },
  { shape: box, colour: RED, at: [0, 0.88, 0.235], turn: [-0.16, 0, 0], size: [0.07, 0.25, 0.02] },
  ...mirrored((s) => [{ shape: box, colour: WHITE, at: [s * 0.09, 1.045, 0.165], turn: [0.5, s * 0.35, s * 0.5], size: [0.15, 0.03, 0.09] }]),
]

export interface Outfit {
  torso: Part[]
  sleeve: string
  /** Sleeves down to the wrist. */
  long?: boolean
  glove?: string
  /** Shorts, or trousers when `full`. Without it the legs are bare below a skirt. */
  trousers?: string
  full?: boolean
}
const girlUniform = (): Outfit => ({
  sleeve: WHITE,
  torso: [
    { shape: turned([[0.46, 0.33], [0.45, 0.36], [0.33, 0.55], [0.24, 0.72], [0.25, 0.9], [0.22, 1.03], [0.1, 1.09]]), colour: WHITE },
    ring(0.262, 0.67, 0.07, NAVY),
    // Pleats.
    ...Array.from({ length: 12 }, (_, i): Part => {
      const a = (i / 12) * Math.PI * 2
      return { shape: box, colour: PALE, at: [Math.sin(a) * 0.375, 0.48, Math.cos(a) * 0.31], turn: [-0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)], size: [0.018, 0.27, 0.018] }
    }),
    ...tie,
  ],
})
const boyUniform = (): Outfit => ({
  sleeve: WHITE, trousers: NAVY,
  torso: [
    seat(NAVY), ring(0.272, 0.66, 0.05, '#3a2a22'), { shape: box, colour: GOLD, at: [0, 0.685, 0.225], size: [0.07, 0.05, 0.02] }, shirt(WHITE),
    { shape: box, colour: PALE, at: [0.13, 0.83, 0.195], turn: [-0.05, 0.45, 0], size: [0.09, 0.09, 0.02] }, ...tie,
  ],
})

/** Each outfit, for a girl or a boy. */
const OUTFITS: Record<string, (girl: boolean) => Outfit> = {
  uniform: (girl) => (girl ? girlUniform() : boyUniform()),
  tee: (girl) => ({
    sleeve: GOLD, trousers: girl ? undefined : '#3f6fa8',
    torso: [shirt(GOLD), girl ? skirt('#3f6fa8') : seat('#3f6fa8'), ring(0.275, 0.68, 0.045, '#2b5080'), badge(0.87, 0.11, '#ff6f4a')],
  }),
  sport: () => ({
    sleeve: '#1f4fb4', trousers: '#1f4fb4', full: true,
    torso: [seat('#1f4fb4'), shirt('#1f4fb4'), ring(0.281, 0.8, 0.05, GOLD), ring(0.274, 0.88, 0.02, GOLD), { shape: turned([[0.155, 1.05], [0.13, 1.1]]), colour: GOLD }, ...mirrored((s) => [{ shape: box, colour: GOLD, at: [s * 0.255, 0.55, 0], size: [0.03, 0.14, 0.07] }])],
  }),
  festive: (girl) => (girl ? {
    sleeve: RED,
    torso: [
      { shape: turned([[0.4, 0.1], [0.41, 0.13], [0.33, 0.45], [0.25, 0.74]]), colour: RED }, ring(0.415, 0.1, 0.07, GOLD), ring(0.385, 0.24, 0.025, GOLD), { shape: turned([[0.258, 0.76], [0.262, 0.9], [0.22, 1.03], [0.1, 1.09]]), colour: '#fff1d0' },
      ring(0.262, 0.7, 0.07, GOLD),
      // A shawl across the front.
      { shape: box, colour: RED, at: [0.02, 0.9, 0.215], turn: [-0.12, 0, 0.72], size: [0.4, 0.1, 0.03] }, { shape: box, colour: GOLD, at: [0.05, 0.86, 0.225], turn: [-0.12, 0, 0.72], size: [0.4, 0.02, 0.03] },
      { shape: ball, colour: GOLD, at: [0, 1.02, 0.17], size: 0.035 },
    ],
  } : {
    sleeve: '#fff1d0', long: true,
    torso: [
      { shape: turned([[0.3, 0.09], [0.31, 0.12], [0.29, 0.45], [0.27, 0.7]]), colour: '#a8233a' }, ring(0.315, 0.1, 0.06, GOLD), ring(0.303, 0.22, 0.02, GOLD),
      { shape: turned([[0.3, 0.54], [0.275, 0.72], [0.272, 0.86], [0.23, 1.02], [0.12, 1.12]]), colour: '#fff1d0' }, ...[0.72, 0.8, 0.88, 0.96].map((y): Part => ({ shape: ball, colour: GOLD, at: [0, y, 0.23 - (y - 0.72) * 0.06], size: 0.019 })),
    ],
  }),
  science: (girl) => ({
    sleeve: WHITE, long: true, trousers: girl ? undefined : '#4a5561', full: true,
    torso: [
      seat('#4a5561'), { shape: turned([[0.36, 0.36], [0.33, 0.5], [0.275, 0.72], [0.278, 0.86], [0.235, 1.03], [0.1, 1.09]]), colour: WHITE },
      { shape: box, colour: '#33b3a6', at: [0, 0.94, 0.2], turn: [-0.2, 0, 0], size: [0.12, 0.2, 0.03] }, ...mirrored((s) => [{ shape: box, colour: PALE, at: [s * 0.085, 0.96, 0.21], turn: [-0.2, 0, s * -0.28], size: [0.05, 0.22, 0.03] }, { shape: box, colour: PALE, at: [s * 0.17, 0.6, 0.235], turn: [-0.2, s * 0.5, 0], size: [0.12, 0.11, 0.02] }]),
      ...[0.52, 0.64, 0.76].map((y): Part => ({ shape: ball, colour: '#4a5561', at: [0, y, 0.262 - (y - 0.52) * 0.14], size: 0.018 })),
      { shape: rod, colour: RED, at: [0.17, 0.89, 0.195], size: [0.013, 0.1, 0.013] }, { shape: rod, colour: '#2f73d0', at: [0.135, 0.89, 0.205], size: [0.013, 0.1, 0.013] },
    ],
  }),
  hero: (girl) => ({
    sleeve: '#2456c8', long: true, glove: RED, trousers: '#2456c8', full: true,
    torso: [seat(RED), shirt('#2456c8'), ...(girl ? [{ shape: turned([[0.37, 0.48], [0.265, 0.7]]), colour: RED }] : []), ring(0.276, 0.665, 0.06, GOLD), { shape: orb, colour: RED, at: [0, 0.88, 0.17], size: [0.135, 0.115, 0.07] }, badge(0.875, 0.09, GOLD, 0.225)],
  }),
  space: () => ({
    sleeve: '#f4f6f8', long: true, glove: '#ff8a3c', trousers: '#f4f6f8', full: true,
    torso: [
      { shape: turned([[0.01, 0.48], [0.27, 0.5], [0.31, 0.62], [0.3, 0.8], [0.26, 1.02], [0.14, 1.1]]), colour: '#f4f6f8' }, ring(0.318, 0.63, 0.06, '#ff8a3c'), { shape: new THREE.TorusGeometry(0.19, 0.045, 10, 30), colour: '#9fb0bf', at: [0, 1.09, 0], turn: [Math.PI / 2, 0, 0] },
      { shape: box, colour: '#9fb0bf', at: [0, 0.85, 0.235], turn: [-0.08, 0, 0], size: [0.24, 0.16, 0.05] }, ...['#e0403f', '#ffc93c', '#2fae62'].map((c, i): Part => ({ shape: ball, colour: c, at: [(i - 1) * 0.07, 0.875, 0.265], size: 0.022 })), { shape: box, colour: '#2456c8', at: [0, 0.82, 0.265], size: [0.16, 0.025, 0.01] },
    ],
  }),
  royal: (girl) => ({
    sleeve: '#6a2fb0', long: true, trousers: girl ? undefined : '#4a1f86', full: true,
    torso: [
      ...(girl ? [{ shape: turned([[0.52, 0.12], [0.5, 0.16], [0.4, 0.45], [0.26, 0.72]]), colour: '#6a2fb0' }, ring(0.525, 0.11, 0.07, GOLD), { shape: turned([[0.445, 0.33], [0.43, 0.37]]), colour: GOLD }] : [seat('#4a1f86'), { shape: turned([[0.35, 0.42], [0.275, 0.7]]), colour: '#6a2fb0' }, ring(0.352, 0.41, 0.045, GOLD)]),
      shirt('#6a2fb0'), ring(0.277, 0.67, 0.07, GOLD), { shape: ball, colour: '#35d0ff', at: [0, 0.705, 0.235], size: [0.04, 0.04, 0.025] },
      // A soft white collar with black flecks.
      { shape: new THREE.TorusGeometry(0.2, 0.07, 10, 30), colour: '#fffaf0', at: [0, 1.04, 0.01], turn: [Math.PI / 2 + 0.1, 0, 0] }, ...Array.from({ length: 9 }, (_, i): Part => ({ shape: ball, colour: '#23262e', at: [Math.sin(i * 0.7) * 0.245, 1.075, Math.cos(i * 0.7) * 0.245 + 0.01], size: [0.012, 0.022, 0.012] })),
      ...[0.8, 0.88].map((y): Part => ({ shape: ball, colour: GOLD, at: [0, y, 0.228], size: 0.022 })),
    ],
  }),
}
export const outfitOf = (look: Look) => (OUTFITS[look.outfit] ?? OUTFITS.uniform)(look.body === 'girl')

/** An outfit by itself, on a hanger. */
export function hung(body: Character['body'], id: string): Part[] {
  const { torso, sleeve, long, trousers, full } = outfitOf(lookOf({ body, outfit: id }))
  const arm = long ? 0.42 : 0.2, leg = full ? 0.44 : 0.2
  return [
    ...torso, ...mirrored((s) => [
      { shape: rod, colour: sleeve, at: [s * (0.27 + arm * 0.17), 0.99 - arm * 0.45, 0], turn: [0, 0, s * 0.35], size: [0.1, arm, 0.1] },
      ...(trousers ? [{ shape: rod, colour: trousers, at: [s * 0.13, 0.58 - leg / 2, 0] as Triple, size: [0.13, leg, 0.13] as Triple }] : []),
    ]),
    { shape: rod, colour: '#8a5a33', at: [0, 1.1, 0], turn: [0, 0, Math.PI / 2], size: [0.025, 0.4, 0.025] }, { shape: rod, colour: '#8a5a33', at: [0, 1.17, 0], size: [0.015, 0.14, 0.015] },
  ]
}
/** A pair of shoes by itself. */
export const shoesOf = (id: string): Part[] => {
  const colour = itemsOf('shoes').find((i) => i.id === id)!.icon
  return mirrored((s) => [
    { shape: ball, colour, at: [s * 0.15, 0.085, 0.05], size: [0.125, 0.085, 0.19] }, { shape: rod, colour, at: [s * 0.15, 0.13, -0.03], size: [0.1, 0.08, 0.1] }, { shape: rod, colour: '#8d8378', at: [s * 0.15, 0.172, -0.03], size: [0.075, 0.005, 0.075] },
    { shape: rod, colour: id === 'white' ? '#cfd8dc' : '#fffdf7', at: [s * 0.15, 0.028, 0.05], size: [0.12, 0.025, 0.18] },
  ])
}

/** Straps and a bag, bright against the uniform. */
const bag = (colour: string, dark: string): Part[] => [
  { shape: ball, colour, at: [0, 0.8, -0.31], size: [0.27, 0.32, 0.17] },
  { shape: ball, colour: dark, at: [0, 0.68, -0.42], size: [0.17, 0.14, 0.09] },
  ...mirrored((s) => [
    { shape: box, colour, at: [s * 0.17, 0.92, 0.185], turn: [-0.28, 0, 0], size: [0.065, 0.28, 0.03] },
    { shape: box, colour, at: [s * 0.17, 1.07, 0.02], turn: [1.35, 0, 0], size: [0.065, 0.3, 0.03] },
  ]),
]
/** Part of a cone behind the child, seen from both sides. */
const cape = () => {
  const outside = new THREE.LatheGeometry([[0.62, 0.22], [0.5, 0.45], [0.36, 0.8], [0.25, 1.06]].map(([r, y]) => new THREE.Vector2(r, y)), 20, Math.PI * 0.56, Math.PI * 0.88)
  const inside = outside.clone().scale(-0.985, 1, 0.985)
  return [{ shape: outside, colour: RED }, { shape: inside, colour: '#b3262b' }].map((p): Part => ({ ...p, at: [0, 0, -0.02] }))
}
const BACKS: Record<string, () => Part[]> = {
  orange: () => bag('#ff8a3c', '#ffb066'),
  teal: () => bag('#19a7b8', '#6bd3dc'),
  none: () => [],
  cape: () => [...cape(), { shape: new THREE.TorusGeometry(0.2, 0.035, 8, 28), colour: RED, at: [0, 1.06, 0.01], turn: [Math.PI / 2, 0, 0] }, { shape: ball, colour: GOLD, at: [0, 1.04, 0.21], size: 0.04 }],
  wings: () => mirrored((s) => [
    { shape: orb, colour: '#ff6cc6', at: [s * 0.55, 1.12, -0.3], turn: [0, s * 0.3, s * -0.75], size: [0.24, 0.46, 0.035] }, { shape: orb, colour: '#ffe27a', at: [s * 0.6, 1.17, -0.29], turn: [0, s * 0.3, s * -0.75], size: [0.13, 0.28, 0.04] },
    { shape: orb, colour: '#8a5cf0', at: [s * 0.47, 0.6, -0.3], turn: [0, s * 0.3, s * -2.1], size: [0.19, 0.33, 0.035] }, { shape: orb, colour: '#7fe3f0', at: [s * 0.5, 0.58, -0.29], turn: [0, s * 0.3, s * -2.1], size: [0.1, 0.18, 0.04] },
    { shape: orb, colour: '#5a3a8a', at: [0, 0.85, -0.27], size: [0.045, 0.3, 0.05] },
  ]),
  eagle: () => mirrored((s) => [
    ...Array.from({ length: 8 }, (_, i): Part => {
      const a = 0.45 + i * 0.27, long = 0.47 - i * 0.028
      return { shape: orb, colour: i % 2 ? '#8a5a33' : '#6b4123', at: [s * (0.2 + Math.sin(a) * long), 0.98 + Math.cos(a) * long, -0.3 + i * 0.006], turn: [0, 0, -s * a], size: [0.085, long, 0.03] }
    }),
    ...Array.from({ length: 6 }, (_, i): Part => {
      const a = 0.5 + i * 0.32
      return { shape: orb, colour: i % 2 ? '#d9a75c' : '#f2d9a6', at: [s * (0.17 + Math.sin(a) * 0.23), 0.98 + Math.cos(a) * 0.23, -0.275 + i * 0.006], turn: [0, 0, -s * a], size: [0.075, 0.23, 0.035] }
    }),
    { shape: box, colour: '#6b4123', at: [s * 0.17, 0.92, 0.19], turn: [-0.28, 0, 0], size: [0.055, 0.28, 0.03] }, { shape: box, colour: '#6b4123', at: [s * 0.17, 1.07, 0.02], turn: [1.35, 0, 0], size: [0.055, 0.3, 0.03] },
  ]),
  jet: () => [
    ...mirrored((s) => [
      { shape: rod, colour: '#cfd8e0', at: [s * 0.17, 0.82, -0.36], size: [0.14, 0.52, 0.14] }, { shape: cone, colour: RED, at: [s * 0.17, 1.2, -0.36], size: [0.14, 0.24, 0.14] }, { shape: rod, colour: '#59636f', at: [s * 0.17, 0.53, -0.36], size: [0.1, 0.08, 0.1] },
      { shape: cone, colour: '#ff8a1f', at: [s * 0.17, 0.35, -0.36], turn: [Math.PI, 0, 0], size: [0.1, 0.3, 0.1] }, { shape: cone, colour: '#ffe27a', at: [s * 0.17, 0.4, -0.36], turn: [Math.PI, 0, 0], size: [0.06, 0.2, 0.105] },
      { shape: box, colour: '#59636f', at: [s * 0.17, 0.92, 0.19], turn: [-0.28, 0, 0], size: [0.055, 0.28, 0.03] }, { shape: box, colour: '#59636f', at: [s * 0.17, 1.07, 0.02], turn: [1.35, 0, 0], size: [0.055, 0.3, 0.03] },
      { shape: box, colour: RED, at: [s * 0.35, 0.68, -0.38], turn: [0, 0, s * 0.5], size: [0.16, 0.14, 0.03] },
    ]),
  ],
}
/** The turtle's shell with its nine cells, worn like a bag. */
const shellBag = (shell = '#2c9c63', cell = '#7fd8a4', rim = '#e0a94a'): Part[] => {
  const cells = [-0.17, 0, 0.17].flatMap((x) => [-0.2, 0, 0.2].map((y): Part => {
    const out = Math.sqrt(1 - (x / 0.33) ** 2 - (y / 0.4) ** 2)
    return { shape: ball, colour: x === 0 && y === 0 ? GOLD : cell, at: [x, 0.82 + y, -0.21 - 0.24 * out], size: [0.07, 0.08, 0.03] }
  }))
  return [
    { shape: ball, colour: rim, at: [0, 0.82, -0.21], size: [0.37, 0.44, 0.07] }, { shape: ball, colour: shell, at: [0, 0.82, -0.21], size: [0.33, 0.4, 0.24] },
    ...cells, ...bag(rim, rim).slice(2),
  ]
}
// The ones, tens and hundreds of the first lesson, stacked in an open bag.
Object.assign(BACKS, {
  shell: () => shellBag(),
  'gold-shell': () => shellBag('#f5b301', '#fff0a8', '#fff3c4'),
  blocks: () => [
    ...bag('#2f73d0', '#7fb2ff'),
    ...[0, 1, 2].map((i): Part => ({ shape: box, colour: i % 2 ? '#38cc7c' : '#22a45d', at: [-0.09, 1.12 + i * 0.085, -0.33], size: [0.3, 0.078, 0.26] })),
    ...[0, 1, 2].map((i): Part => ({ shape: box, colour: i % 2 ? '#ff7a6e' : RED, at: [0.13 + i * 0.075, 1.25, -0.34], turn: [0, 0, -0.08], size: [0.066, 0.46, 0.066] })),
    ...[[-0.14, 1.41, -0.3], [0.0, 1.41, -0.36], [-0.07, 1.49, -0.33]].map((at): Part => ({ shape: box, colour: GOLD, at: at as Triple, turn: [0, 0.3, 0], size: 0.085 })),
  ],
})
export const backOf = (look: Look) => (BACKS[look.back] ?? BACKS.none)()

const dome = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2)
const HATS: Record<string, () => Part[]> = {
  none: () => [],
  cap: () => [
    { shape: dome, colour: '#2f73d0', at: [0, 0.2, -0.06], turn: [-0.12, 0, 0], size: [0.535, 0.44, 0.52] }, { shape: rod, colour: '#1f56a6', at: [0, 0.235, 0.43], turn: [0.2, 0, 0], size: [0.33, 0.035, 0.27] },
    { shape: ball, colour: GOLD, at: [0, 0.645, -0.11], size: 0.045 }, { shape: star, colour: GOLD, at: [0, 0.41, 0.375], turn: [-0.62, 0, 0], size: [0.11, 0.11, 0.08] },
  ],
  flowers: () => Array.from({ length: 13 }, (_, i): Part[] => {
    const a = (i / 13) * Math.PI * 2
    const [x, y, z] = [Math.sin(a) * 0.47, 0.32 - Math.cos(a) * 0.0, Math.cos(a) * 0.43 - 0.06]
    const petal = ['#ff6cc6', '#fffdf7', '#ffa53c'][i % 3]
    return [{ shape: ball, colour: '#4f9d3a', at: [x, y - 0.03, z], size: [0.09, 0.05, 0.09] }, ...[0, 1, 2, 3, 4].map((p): Part => ({ shape: ball, colour: petal, at: [x + Math.cos(a) * Math.cos(p * 1.257) * 0.062, y + 0.03 + Math.sin(p * 1.257) * 0.062, z - Math.sin(a) * Math.cos(p * 1.257) * 0.062], size: 0.05 })), { shape: ball, colour: GOLD, at: [x * 1.09, y + 0.03, z * 1.09], size: 0.038 }]
  }).flat(),
  // Leather with ear flaps, and goggles on the forehead.
  pilot: () => [
    { shape: dome, colour: '#7d4a28', at: [0, 0.17, -0.06], turn: [-0.12, 0, 0], size: [0.54, 0.47, 0.525] }, { shape: new THREE.TorusGeometry(0.515, 0.035, 8, 40), colour: '#f0dcb4', at: [0, 0.18, -0.06], turn: [Math.PI / 2 - 0.12, 0, 0], size: [1, 0.96, 1] },
    ...mirrored((s): Part[] => [
      { shape: ball, colour: '#7d4a28', at: [s * 0.485, -0.06, -0.03], size: [0.07, 0.25, 0.17] }, { shape: ball, colour: GOLD, at: [s * 0.55, -0.2, -0.02], size: 0.03 },
      { shape: orb, colour: '#8fe3ff', at: [s * 0.15, 0.37, 0.365], turn: [-0.62, s * 0.3, 0], size: [0.12, 0.1, 0.05] }, { shape: new THREE.TorusGeometry(0.12, 0.028, 8, 28), colour: GOLD, at: [s * 0.15, 0.37, 0.375], turn: [-0.62, s * 0.3, 0], size: [1, 0.86, 1] },
    ]),
    { shape: box, colour: '#3b2415', at: [0, 0.375, 0.4], turn: [-0.62, 0, 0], size: [0.07, 0.04, 0.03] },
  ],
  party: () => [
    { shape: new THREE.ConeGeometry(0.25, 0.56, 28), colour: '#e0479a', at: [0, 0.73, -0.06], turn: [-0.08, 0, 0] }, { shape: orb, colour: '#ffe27a', at: [0, 1.03, -0.085], size: 0.08 },
    ...Array.from({ length: 12 }, (_, i): Part => { const h = 0.1 + (i % 3) * 0.13; const r = 0.25 * (1 - h / 0.56); const a = i * 1.3; return { shape: ball, colour: ['#35d0ff', '#fffdf7', GOLD][i % 3], at: [Math.sin(a) * r, 0.45 + h, Math.cos(a) * r - 0.05], size: 0.033 } }),
    { shape: new THREE.TorusGeometry(0.245, 0.03, 8, 30), colour: '#35d0ff', at: [0, 0.46, -0.04], turn: [Math.PI / 2 - 0.08, 0, 0] },
  ],
  graduate: () => [
    { shape: dome, colour: '#23262e', at: [0, 0.22, -0.06], size: [0.53, 0.42, 0.51] }, { shape: box, colour: '#30343e', at: [0, 0.66, -0.06], turn: [0, Math.PI / 4, 0], size: [0.82, 0.04, 0.82] }, { shape: ball, colour: GOLD, at: [0, 0.69, -0.06], size: 0.04 },
    { shape: box, colour: GOLD, at: [0.24, 0.687, 0.06], turn: [0, -0.46, 0], size: [0.54, 0.014, 0.02] }, { shape: rod, colour: GOLD, at: [0.48, 0.58, 0.18], size: [0.014, 0.22, 0.014] }, { shape: cone, colour: GOLD, at: [0.48, 0.42, 0.18], size: [0.04, 0.14, 0.04] },
  ],
  crown: () => [
    { shape: turned([[0.37, 0.4], [0.4, 0.58]], 0.94), colour: '#ffc52e' }, { shape: turned([[0.385, 0.58], [0.355, 0.4]], 0.94), colour: '#b87400' }, { shape: turned([[0.385, 0.4], [0.388, 0.45]], 0.94), colour: '#e79f0c' },
    ...Array.from({ length: 9 }, (_, i): Part[] => { const a = (i / 9) * Math.PI * 2; const at = (r: number, y: number): Triple => [Math.sin(a) * r, y, Math.cos(a) * r * 0.94]; return [{ shape: cone, colour: '#ffc52e', at: at(0.395, 0.67), size: [0.085, 0.2, 0.085] }, { shape: ball, colour: '#fff3c9', at: at(0.395, 0.78), size: 0.034 }, { shape: ball, colour: ['#e0403f', '#35d0ff', '#2fae62'][i % 3], at: at(0.4, 0.51), size: 0.036 }] }).flat(),
  ],
}
/** The place of a jewel on the champion's crown, counted from the front. There is one for each question of the grand challenge. */
export const jewelAt = (i: number, r = 0.425): Triple => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * r, 0.44, Math.cos(a) * r * 0.94 - 0.05] }
/** Ruby, sapphire and emerald: one for each country. */
export const JEWELS = ['#f0324b', '#2f86ff', '#1fc46b']
/** The crown of the World of Maths: twelve jewels, tall points and two arches with a star where they meet. */
export const championParts = (jewels = true): Part[] => [
  { shape: turned([[0.385, 0.34], [0.425, 0.54]], 0.94), colour: '#ffc52e', at: [0, 0, -0.05] }, { shape: turned([[0.41, 0.54], [0.37, 0.34]], 0.94), colour: '#b87400', at: [0, 0, -0.05] },
  ...[0.345, 0.54].map((y, i): Part => ({ shape: new THREE.TorusGeometry(i ? 0.42 : 0.39, 0.024, 8, 40), colour: '#ffe08a', at: [0, y, -0.05], turn: [Math.PI / 2, 0, 0], size: [1, 0.94, 1] })),
  { shape: dome, colour: '#b3203a', at: [0, 0.46, -0.05], size: [0.36, 0.3, 0.34] },
  ...Array.from({ length: 8 }, (_, i): Part[] => {
    const a = ((i + 0.5) / 8) * Math.PI * 2
    const at = (r: number, y: number): Triple => [Math.sin(a) * r, y, Math.cos(a) * r * 0.94 - 0.05]
    return [{ shape: cone, colour: '#ffc52e', at: at(0.425, 0.66), size: [0.085, 0.26, 0.085] }, { shape: ball, colour: '#fffaf0', at: at(0.425, 0.8), size: 0.042 }]
  }).flat(),
  ...[0, Math.PI / 2].map((a): Part => ({ shape: new THREE.TorusGeometry(0.4, 0.034, 8, 36, Math.PI), colour: '#ffd04a', at: [0, 0.52, -0.05], turn: [0, a, 0], size: [1, 0.95, 1] })),
  { shape: ball, colour: '#ffd04a', at: [0, 0.94, -0.05], size: 0.075 }, { shape: star, colour: '#fff3b0', at: [0, 1.09, -0.075], size: [0.13, 0.13, 0.16] },
  ...(jewels ? Array.from({ length: 12 }, (_, i): Part => ({ shape: ball, colour: JEWELS[Math.floor(i / 4)], at: jewelAt(i), size: 0.055 })) : []),
]
Object.assign(HATS, {
  champion: () => championParts(),
  farmer: () => [
    { shape: rod, colour: '#e8bf62', at: [0, 0.27, -0.06], turn: [-0.08, 0, 0], size: [0.82, 0.035, 0.78] }, { shape: rod, colour: '#d3a344', at: [0, 0.255, -0.06], turn: [-0.08, 0, 0], size: [0.84, 0.02, 0.8] },
    { shape: dome, colour: '#f2cf7a', at: [0, 0.27, -0.08], turn: [-0.08, 0, 0], size: [0.5, 0.42, 0.48] }, { shape: turned([[0.505, 0.29], [0.48, 0.4]], 0.96), colour: '#c43d3d', at: [0, 0, -0.08] },
    ...[0.42, 0.55, 0.64].map((y, i): Part => ({ shape: new THREE.TorusGeometry([0.455, 0.35, 0.21][i], 0.012, 6, 30), colour: '#d3a344', at: [0, y, -0.1], turn: [Math.PI / 2 - 0.08, 0, 0], size: [1, 0.96, 1] })),
    // A tomato flower and an ear of rice in the ribbon.
    { shape: ball, colour: '#e5484d', at: [0.3, 0.37, 0.32], size: 0.075 }, { shape: ball, colour: '#3f9d4a', at: [0.3, 0.44, 0.31], size: [0.05, 0.02, 0.05] },
    ...[0, 1, 2, 3].map((i): Part => ({ shape: ball, colour: GOLD, at: [0.4 + i * 0.025, 0.4 + i * 0.065, 0.2], turn: [0, 0, -0.4], size: [0.025, 0.045, 0.025] })),
  ],
  bulbs: () => [
    { shape: new THREE.TorusGeometry(0.475, 0.02, 6, 40), colour: '#2f5d4a', at: [0, 0.3, -0.06], turn: [Math.PI / 2 - 0.1, 0, 0], size: [1, 0.95, 1] },
    ...Array.from({ length: 11 }, (_, i): Part[] => {
      const a = (i / 11) * Math.PI * 2
      const [x, y, z] = [Math.sin(a) * 0.49, 0.36 + Math.cos(a) * 0.045, Math.cos(a) * 0.465 - 0.06]
      return [{ shape: rod, colour: '#59636f', at: [x, y, z], size: [0.028, 0.06, 0.028] }, { shape: ball, colour: ['#ffd21f', '#ff6b5e', '#35d0ff', '#6fe07a'][i % 4], at: [x, y + 0.085, z], size: [0.058, 0.075, 0.058] }, { shape: ball, colour: '#ffffff', at: [x * 1.06, y + 0.11, z * 1.06], size: 0.018 }]
    }).flat(),
  ],
})
export const hatOf = (look: Look) => (HATS[look.hat] ?? HATS.none)().map((p) => ({ ...p, at: [p.at?.[0] ?? 0, (p.at?.[1] ?? 0) - (look.hat === 'crown' ? 0.05 : 0), (p.at?.[2] ?? 0) - (look.hat === 'crown' ? 0.06 : 0)] as Triple }))

const frame = (r: number, thick: number) => new THREE.TorusGeometry(r, thick, 8, 28)
const temples = (colour: string): Part[] => mirrored((s) => [{ shape: box, colour, at: [s * 0.4, 0.03, 0.24], turn: [0, s * -0.42, 0], size: [0.02, 0.025, 0.36] }])
/** A strip round the front of the head, from ear to ear. */
const band = (from: number, to: number, less = 0) => new THREE.SphereGeometry(1, 36, 6, (0.12 + less) * Math.PI, (0.76 - less * 2) * Math.PI, from * Math.PI, (to - from) * Math.PI)
const GLASSES: Record<string, () => Part[]> = {
  none: () => [],
  round: () => [...mirrored((s) => [{ shape: frame(0.125, 0.016), colour: '#23303a', at: [s * 0.17, 0, 0.445], turn: [0, s * 0.3, 0] }]), { shape: box, colour: '#23303a', at: [0, 0.01, 0.475], size: [0.09, 0.02, 0.02] }, ...temples('#23303a')],
  sun: () => [...mirrored((s) => [{ shape: orb, colour: '#1d2733', at: [s * 0.17, 0, 0.44], turn: [0, s * 0.3, 0], size: [0.145, 0.115, 0.03] }, { shape: box, colour: '#8fb4d8', at: [s * 0.17 - 0.05, 0.045, 0.473], turn: [0, s * 0.3, 0.7], size: [0.05, 0.014, 0.006] }]), { shape: box, colour: '#1d2733', at: [0, 0.04, 0.465], size: [0.12, 0.03, 0.025] }, ...temples('#1d2733')],
  visor: () => [{ shape: band(0.4, 0.58), colour: '#e8edf2', size: [0.487, 0.5, 0.468] }, { shape: band(0.425, 0.555, 0.03), colour: '#19c8ee', size: [0.497, 0.5, 0.48] }, { shape: band(0.44, 0.46, 0.08), colour: '#c9f7ff', size: [0.502, 0.5, 0.485] }, ...temples('#e8edf2')],
  star: () => [...mirrored((s) => [{ shape: starFrame, colour: '#ff5fa8', at: [s * 0.18, 0.0, 0.435], turn: [0, s * 0.3, 0], size: [0.235, 0.235, 0.12] }]), { shape: box, colour: '#ff5fa8', at: [0, 0.01, 0.47], size: [0.1, 0.025, 0.02] }, ...temples('#ff5fa8')],
}
export const glassesOf = (look: Look) => (GLASSES[look.glasses] ?? GLASSES.none)()

/** Hair that moves with the head, and plaits, which swing by themselves. */
const fringe = (c: string): Part[] => mirrored((s) => [{ shape: orb, colour: c, at: [s * 0.2, 0.31, 0.24], turn: [0.5, s * 0.5, s * -0.5], size: [0.25, 0.13, 0.13] }])
const crownOf = (c: string): Part => ({ shape: orb, colour: c, at: [0, 0.075, -0.075], size: [0.495, 0.475, 0.455] })
const HAIR: Record<string, (c: string) => Part[]> = {
  plaits: (c) => [crownOf(c), ...fringe(c)],
  short: (c) => [
    { shape: orb, colour: c, at: [0, 0.095, -0.065], size: [0.49, 0.455, 0.445] },
    ...[-0.27, -0.13, 0.02, 0.16, 0.29].map((x, i): Part => ({ shape: orb, colour: c, at: [x, 0.325 - Math.abs(x) * 0.25, 0.315 - Math.abs(x) * 0.3], turn: [0.75, x, -0.55 - i * 0.06], size: [0.085, 0.16, 0.085] })),
    { shape: orb, colour: c, at: [0.05, 0.53, 0.02], turn: [0.3, 0, -0.6], size: [0.06, 0.13, 0.06] },
  ],
  side: (c) => [
    { shape: orb, colour: c, at: [0, 0.095, -0.065], size: [0.49, 0.455, 0.445] },
    // Combed over from the parting.
    ...[[0.2, 0.36, 0.25, 0.16], [0.06, 0.39, 0.29, 0.2], [-0.1, 0.38, 0.28, 0.2], [-0.25, 0.32, 0.22, 0.17]].map(([x, y, z, r]): Part => ({ shape: orb, colour: c, at: [x, y, z], turn: [0.45, 0, 0.4], size: [r, 0.095, 0.15] })),
  ],
  spiky: (c) => [
    { shape: orb, colour: c, at: [0, 0.085, -0.065], size: [0.488, 0.45, 0.442] },
    ...[[0.27, 5, 0.2], [0.06, 6, 0.24], [-0.17, 5, 0.22], [-0.36, 4, 0.17]].flatMap(([z, count, high]) => Array.from({ length: count }, (_, i): Part => {
      const x = (i / (count - 1) - 0.5) * 0.62
      return { shape: orb, colour: c, at: [x, 0.5 - x * x * 0.85 - (z + 0.06) ** 2 * 0.95, z], turn: [z * 1.3 + 0.1, 0, -x * 1.5], size: [0.07, high, 0.07] }
    })),
  ],
  crop: (c) => [{ shape: orb, colour: c, at: [0, 0.085, -0.07], size: [0.482, 0.445, 0.44] }],
  bob: (c) => [crownOf(c), ...fringe(c), ...mirrored((s) => [{ shape: orb, colour: c, at: [s * 0.42, -0.14, -0.02], turn: [0, 0, s * 0.12], size: [0.13, 0.34, 0.24] }]), { shape: orb, colour: c, at: [0, -0.16, -0.27], size: [0.42, 0.33, 0.24] }],
  tail: (c) => [
    crownOf(c), ...fringe(c), { shape: ball, colour: '#ffc93c', at: [0.12, 0.45, -0.36], size: 0.085 },
    ...[[0.2, 0.52, -0.46, 0.13], [0.33, 0.46, -0.53, 0.14], [0.43, 0.32, -0.54, 0.135], [0.48, 0.16, -0.52, 0.12], [0.49, 0.01, -0.49, 0.095], [0.48, -0.12, -0.47, 0.065]].map(([x, y, z, r]): Part => ({ shape: orb, colour: c, at: [x, y, z], size: r })),
  ],
  bun: (c) => [crownOf(c), ...fringe(c), { shape: orb, colour: c, at: [0, 0.56, -0.2], size: [0.2, 0.17, 0.2] }, { shape: new THREE.TorusGeometry(0.15, 0.03, 8, 24), colour: '#ff6cc6', at: [0, 0.48, -0.17], turn: [Math.PI / 2 - 0.35, 0, 0] }],
  curly: (c) => [
    { shape: orb, colour: c, at: [0, 0.095, -0.075], size: [0.49, 0.46, 0.45] },
    ...Array.from({ length: 46 }, (_, i): Part => {
      // Spread evenly over the head, leaving the face free.
      const [y, a] = [1 - (i / 45) * 1.35, i * 2.4]
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const z = Math.cos(a) * r
      return { shape: ball, colour: c, at: [Math.sin(a) * r * 0.5, 0.08 + y * 0.45, z * 0.45 - 0.06], size: z > 0.45 && y < 0.62 ? 0.001 : 0.125 }
    }).filter((p) => p.size !== 0.001),
    ...[-0.28, -0.14, 0, 0.14, 0.28].map((x): Part => ({ shape: ball, colour: c, at: [x, 0.34 - x * x * 0.9, 0.31 - x * x * 0.9], size: 0.105 })),
  ],
  scarf: () => [
    { shape: orb, colour: '#fffdf7', at: [0, 0.045, -0.075], size: [0.56, 0.5, 0.48] }, { shape: new THREE.TorusGeometry(0.405, 0.08, 12, 40), colour: '#fffdf7', at: [0, -0.03, 0.15], size: [1.04, 1, 1.7] },
    { shape: orb, colour: '#fffdf7', at: [0, -0.4, 0.09], size: [0.3, 0.13, 0.26] }, { shape: orb, colour: '#f1eee4', at: [0, -0.5, 0.02], size: [0.36, 0.16, 0.32] },
  ],
}
export const hairOf = (look: Look) => {
  const hair = (HAIR[look.hair] ?? HAIR.plaits)(look.tint)
  if (!['cap', 'pilot', 'graduate', 'farmer'].includes(look.hat)) return hair
  // Locks that would come through a closed hat are tucked away.
  return hair.filter(({ at: [, y, z] = [0, 0, 0] }) => y < 0.13 || (y < 0.5 && z < -0.33) || look.hair === 'scarf')
}
export const plaitOf = (colour: string): Part[] => [
  { shape: ball, colour: RED, at: [0, 0, 0.03], size: 0.06 },
  ...mirrored((s) => [{ shape: ball, colour: RED, at: [s * 0.09, 0.01, 0.04], turn: [0, 0, s * 0.4], size: [0.085, 0.055, 0.035] }]),
  ...[0, 1, 2, 3].map((i): Part => ({ shape: ball, colour: i % 2 ? `#${new THREE.Color(colour).lerp(new THREE.Color('#ffffff'), 0.08).getHexString()}` : colour, at: [0, -0.1 - i * 0.115, 0], size: 0.095 - i * 0.009 })),
  ...mirrored((s) => [{ shape: ball, colour: RED, at: [s * 0.055, -0.52, 0.02], turn: [0, 0, s * 0.4], size: [0.06, 0.04, 0.03] }]),
  { shape: ball, colour, at: [0, -0.58, 0], size: [0.05, 0.08, 0.05] },
]

/** Things held in the hand of a lifted forearm. They stand up along z and face -y, as the forearm points forward. */
const HOLDS: Record<string, () => Part[]> = {
  protractor: () => {
    const up: Triple = [Math.PI / 2, 0, 0]
    const at = (r: number, deg: number): Triple => { const a = (deg * Math.PI) / 180; return [Math.cos(a) * r, -0.33, 0.12 + Math.sin(a) * r] }
    return [
      { shape: new THREE.TorusGeometry(0.33, 0.055, 6, 40, Math.PI), colour: GOLD, at: [0, -0.33, 0.12], turn: up, size: [1, 1, 0.5] }, { shape: box, colour: GOLD, at: [0, -0.33, 0.12], size: [0.76, 0.05, 0.08] },
      { shape: ball, colour: RED, at: [0, -0.33, 0.12], size: 0.045 }, ...[20, 40, 60, 80, 100, 120, 140, 160].map((d): Part => ({ shape: ball, colour: '#8a5a00', at: [at(0.33, d)[0], -0.362, at(0.33, d)[2]], size: 0.02 })),
      { shape: box, colour: RED, at: [Math.cos(0.9) * 0.15, -0.34, 0.12 + Math.sin(0.9) * 0.15], turn: [0, -0.9, 0], size: [0.3, 0.025, 0.025] },
    ]
  },
  umbrella: () => {
    const sector = (i: number) => new THREE.SphereGeometry(0.72, 6, 10, (i / 7) * Math.PI * 2, Math.PI * 2 / 7, 0, Math.PI * 0.4).toNonIndexed()
    const inside = new THREE.SphereGeometry(0.7, 28, 10, 0, Math.PI * 2, 0, Math.PI * 0.4).scale(-1, 1, 1)
    const stand: Triple = [Math.PI / 2, 0, 0]
    return [
      { shape: rod, colour: '#8a5a33', at: [0, -0.3, 0.86], turn: stand, size: [0.022, 1.86, 0.022] }, { shape: new THREE.TorusGeometry(0.06, 0.022, 8, 16, Math.PI), colour: '#8a5a33', at: [0.06, -0.3, -0.07], turn: [-Math.PI / 2, 0, 0] },
      ...['#e5484d', '#ff8a3c', '#ffd21f', '#45b85a', '#35a7e8', '#3f5fd0', '#8a4fd0'].map((colour, i): Part => ({ shape: sector(i), colour, at: [0, -0.3, 1.1], turn: stand })),
      { shape: inside, colour: '#fff1d0', at: [0, -0.3, 1.1], turn: stand }, { shape: ball, colour: GOLD, at: [0, -0.3, 1.84], size: 0.04 },
    ]
  },
}
export const holdOf = (look: Look) => HOLDS[look.hold]?.() ?? []
/** On a hanging forearm, with its face to the front. */
const WRISTS: Record<string, () => Part[]> = {
  watch: () => [
    { shape: rod, colour: '#c43d3d', at: [0, -0.18, 0], size: [0.105, 0.07, 0.105] }, { shape: rod, colour: GOLD, at: [0, -0.18, 0.105], turn: [Math.PI / 2, 0, 0], size: [0.095, 0.05, 0.095] }, { shape: rod, colour: '#fffdf7', at: [0, -0.18, 0.125], turn: [Math.PI / 2, 0, 0], size: [0.076, 0.02, 0.076] },
    { shape: box, colour: '#23262e', at: [0, -0.158, 0.138], size: [0.013, 0.05, 0.008] }, { shape: box, colour: '#23262e', at: [0.017, -0.18, 0.138], size: [0.036, 0.012, 0.008] }, { shape: ball, colour: GOLD, at: [0.1, -0.18, 0.105], size: 0.02 },
  ],
}
export const wristOf = (look: Look) => WRISTS[look.wrist]?.() ?? []
const FRIENDS: Record<string, () => Part[]> = {
  frog: () => frogParts,
  turtle: babyParts,
  chick: () => [
    { shape: orb, colour: '#ffd93b', at: [0, 0.27, 0], size: [0.26, 0.24, 0.25] }, { shape: orb, colour: '#ffe466', at: [0, 0.55, 0.06], size: 0.19 }, { shape: cone, colour: '#ff8a1f', at: [0, 0.53, 0.29], turn: [Math.PI / 2, 0, 0], size: [0.06, 0.13, 0.05] },
    ...mirrored((s) => [
      { shape: ball, colour: '#1b1416', at: [s * 0.09, 0.6, 0.215], size: 0.034 }, { shape: ball, colour: '#ffffff', at: [s * 0.09 + 0.01, 0.612, 0.243], size: 0.012 }, { shape: ball, colour: '#ff9f7a', at: [s * 0.135, 0.52, 0.19], size: [0.035, 0.026, 0.02] },
      { shape: orb, colour: '#ffc21f', at: [s * 0.25, 0.3, -0.02], turn: [0.2, 0, s * 0.35], size: [0.06, 0.15, 0.13] }, { shape: rod, colour: '#ff8a1f', at: [s * 0.09, 0.03, 0.02], size: [0.02, 0.09, 0.02] }, { shape: ball, colour: '#ff8a1f', at: [s * 0.09, 0.0, 0.07], size: [0.06, 0.018, 0.08] },
    ]),
    ...[-0.25, 0, 0.25].map((a): Part => ({ shape: ball, colour: '#ffc21f', at: [Math.sin(a) * 0.1, 0.76, 0.02], turn: [0, 0, -a * 2], size: [0.018, 0.06, 0.018] })),
    // It still wears a piece of its egg.
    { shape: new THREE.SphereGeometry(0.205, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.36), colour: '#fff7ea', at: [0, 0.575, 0.03], turn: [-0.15, 0, 0.12] },
  ],
}
export const friendOf = (id: string) => FRIENDS[id]?.() ?? []

/** A thing by itself, as it comes out of a treasure chest. */
export function treasureParts(slot: string, id: string): Part[] {
  const make = { hat: HATS, glasses: GLASSES, back: BACKS, friend: FRIENDS, hold: HOLDS, wrist: WRISTS }[slot]?.[id]
  return make?.() ?? []
}
