import * as THREE from 'three'
import { ball, box, orb, rod, sculpt, type Part } from '../sculpt'
import type { Body } from './bodies'
import { beadwork, glints, type Bead } from './beads'
import { mirrored, turned } from './clothes'

/** The teacher of The Maths Class in his deep red suit, and in the suit sewn with golden beads that he keeps for the crowning. */
export type Suit = 'red' | 'gala'

type Triple = [number, number, number]
const SKIN = '#c98d5f', HAIR = '#1d181b', BEARD = '#2e201d', BLACK = '#17181d', WHITE = '#fffdf7'
const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`
const SUITS = {
  red: { cloth: '#bc1b2d', lapel: '#c22434', seam: '#6d0c19', trousers: '#a51626', button: '#2a1418' },
  gala: { cloth: '#b3122a', lapel: '#f2b632', seam: '#8a5310', trousers: '#a01026', button: '#ffd45a' },
}

const FLAT = 0.82
/** The outline of the jacket, from the hem to the neck, as [height, radius]. */
const JACKET = [[0.79, 0.338], [0.95, 0.325], [1.2, 0.303], [1.42, 0.338], [1.56, 0.35], [1.63, 0.335], [1.685, 0.27], [1.725, 0.195], [1.765, 0.135]] as const
const between = (table: readonly (readonly [number, number])[], y: number) => {
  let i = 1
  while (i < table.length - 1 && table[i][0] < y) i++
  const [[y0, a], [y1, b]] = [table[i - 1], table[i]]
  return THREE.MathUtils.lerp(a, b, THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1))
}
const jacketAt = (y: number) => between(JACKET, y)
const BUTTON = 1.19, NOTCH = 1.575, COLLAR = 1.72
/** Half the width of the opening in front: a deep V over the shirt, closed at the button, and cut away towards the hem. */
const openAt = (y: number) => y > BUTTON ? 0.004 + 0.112 * ((y - BUTTON) / (COLLAR - BUTTON)) ** 0.85 : 0.004 + 0.022 * (BUTTON - y) / 0.4 + 0.1 * Math.max(0, (0.9 - y) / 0.11) ** 2.4
/** How far the lapel reaches from the opening. It has a notch where the collar begins. */
const lapelAt = (y: number) => y < NOTCH ? 0.012 + 0.118 * ((y - BUTTON) / (NOTCH - BUTTON)) ** 0.8 : between([[NOTCH, 0.052], [NOTCH + 0.028, 0.098], [COLLAR, 0.075]], y)
const angle = (x: number, y: number) => Math.asin(Math.min(0.98, x / jacketAt(y)))
/** A place on the jacket. At angle 0 it is in the middle of the front. */
const onJacket = (phi: number, y: number, out = 0): Triple => [Math.sin(phi) * (jacketAt(y) + out), y, Math.cos(phi) * (jacketAt(y) + out) * FLAT]

/** A piece of cloth, seen from both sides. `place` gets two numbers from 0 to 1. */
function cloth(across: number, up: number, place: (u: number, v: number) => Triple) {
  const spots: number[] = [], faces: number[] = []
  for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) spots.push(...place(i / across, j / up))
  for (let j = 0; j < up; j++) for (let i = 0; i < across; i++) {
    const a = j * (across + 1) + i, b = a + 1, c = a + across + 1, d = c + 1
    faces.push(a, b, d, a, d, c)
  }
  const front = new THREE.BufferGeometry()
  front.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3))
  front.setIndex(faces)
  front.computeVertexNormals()
  const count = spots.length / 3
  const normals = [...front.getAttribute('normal').array]
  const both = new THREE.BufferGeometry()
  both.setAttribute('position', new THREE.Float32BufferAttribute([...spots, ...spots], 3))
  both.setAttribute('normal', new THREE.Float32BufferAttribute([...normals, ...normals.map((n) => -n)], 3))
  // `sculpt` drops this again, but every other shape has it.
  both.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 4), 2))
  both.setIndex([...faces, ...faces.map((_, i) => faces[i - (i % 3) + 2 - (i % 3)] + count)])
  return both
}
const { lerp } = THREE.MathUtils
/** A strip on the jacket between two distances from the middle, on one side. */
const strip = (side: number, low: number, high: number, from: (y: number) => number, to: (y: number) => number, out: number, up = 24) =>
  cloth(6, up, (u, v) => {
    const y = lerp(low, high, v), k = side > 0 ? u : 1 - u
    return onJacket(side * lerp(angle(from(y), y), angle(to(y), y), k), y, out)
  })
const pocket = (side: number, low: number, high: number, from: number, to: number, out: number, rise = 0) =>
  cloth(6, 1, (u, v) => onJacket(side * lerp(from, to, side > 0 ? u : 1 - u), lerp(low, high, v) + rise * (side > 0 ? u : 1 - u), out))

/** Part of a round shell, from the crown (0) down to the chin (1). Sideways, 0 is the figure's right ear, 0.5 the front and 1 the left ear. */
const shell = (from: number, to: number, start = 0, end = 2) => new THREE.SphereGeometry(1, 36, 18, start * Math.PI, (end - start) * Math.PI, from * Math.PI, (to - from) * Math.PI)

/** From ear to ear: narrow before the ears, and below the mouth in front. `drop` lowers its upper edge on the cheeks. */
const beard = (drop: number) => {
  const shape = new THREE.PlaneGeometry(1, 1, 64, 16)
  const spots = shape.getAttribute('position')
  for (let i = 0; i < spots.count; i++) {
    const across = spots.getX(i) + 0.5
    const top = 0.44 + drop + (0.275 - drop) * THREE.MathUtils.smoothstep(Math.min(across, 1 - across), 0.04, 0.24)
    const phi = (across * 1.1 - 0.05) * Math.PI
    const theta = (top + (0.5 - spots.getY(i)) * (1 - top)) * Math.PI
    spots.setXYZ(i, -Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta))
  }
  // On a round shell the way out is the place itself.
  shape.setAttribute('normal', spots.clone())
  return shape
}

const ARM = 0.37
/** Black, short and wavy on top, faded at the sides, with a trimmed beard. */
const head = () => sculpt([
  { shape: orb, colour: SKIN, size: [0.345, 0.385, 0.345] },
  { shape: shell(0.2, 0.5, -0.95, -0.05), colour: HAIR, size: [0.368, 0.405, 0.37] },
  // From black to skin in steps, down to the ears and the neck.
  ...[0.35, 0.65].map((k, i): Part => ({ shape: shell(0.48 + i * 0.06, 0.55 + i * 0.06, -0.97, -0.03), colour: mix(HAIR, SKIN, k), size: [0.361 - i * 0.006, 0.4 - i * 0.004, 0.364 - i * 0.006] })),
  ...[[-0.08, 0.15], [0.85, 1.08]].flatMap(([from, to]): Part[] => [
    { shape: shell(0.2, 0.35, from, to), colour: HAIR, size: [0.366, 0.4, 0.362] },
    { shape: shell(0.34, 0.41, from, to), colour: mix(HAIR, SKIN, 0.35), size: [0.36, 0.397, 0.358] },
    { shape: shell(0.4, 0.47, from, to), colour: mix(HAIR, SKIN, 0.62), size: [0.355, 0.394, 0.354] },
  ]),
  { shape: shell(0, 0.31), colour: HAIR, size: [0.38, 0.42, 0.38] },
  // Waves, combed up from the forehead and over to one side.
  ...([[-0.225, 0.245, 0.17, 0.085], [-0.16, 0.28, 0.23, 0.095], [-0.05, 0.3, 0.262, 0.1], [0.07, 0.3, 0.258, 0.1], [0.17, 0.275, 0.225, 0.095], [0.225, 0.245, 0.165, 0.085],
    [-0.235, 0.28, 0.04, 0.11], [-0.17, 0.335, 0.11, 0.12], [-0.03, 0.37, 0.14, 0.125], [0.11, 0.36, 0.125, 0.12], [0.215, 0.3, 0.07, 0.115],
    [-0.2, 0.32, -0.09, 0.13], [-0.06, 0.39, -0.01, 0.135], [0.1, 0.385, -0.02, 0.13], [0.21, 0.315, -0.09, 0.125], [0, 0.35, -0.17, 0.15]] as const)
    .map(([x, y, z, r], i): Part => ({ shape: orb, colour: i % 3 === 1 ? '#272126' : HAIR, at: [x, y, z], turn: [0.3, 0.45, x * -1.1 - 0.12], size: [r * 1.05, r * 0.62, r] })),
  // Thin on the cheeks, full on the chin.
  { shape: beard(0), colour: mix(BEARD, SKIN, 0.38), size: [0.353, 0.393, 0.355] },
  { shape: beard(0.13), colour: BEARD, size: [0.358, 0.402, 0.362] },
  { shape: ball, colour: BEARD, at: [0, -0.262, 0.262], size: [0.05, 0.034, 0.03] },
  { shape: ball, colour: '#b5784c', at: [0, -0.045, 0.348], size: [0.04, 0.042, 0.04] },
  ...mirrored((s): Part[] => [
    { shape: ball, colour: BEARD, at: [s * 0.048, -0.106, 0.334], turn: [0, s * 0.2, s * -0.22], size: [0.06, 0.013, 0.016] },
    { shape: ball, colour: HAIR, at: [s * 0.135, 0.122, 0.317], turn: [0, s * 0.38, s * 0.07], size: [0.082, 0.022, 0.02] },
    { shape: ball, colour: SKIN, at: [s * 0.348, -0.03, 0], size: [0.05, 0.08, 0.05] },
  ]),
])

export function teacher(suit: Suit): Body {
  const { cloth: CLOTH, lapel: LAPEL, seam: SEAM, trousers: TROUSERS, button: DARK } = SUITS[suit]
  const body: Body = {
    hip: { x: 0.125, y: 0.92 }, shoulder: { x: 0.322, y: 1.565 }, neck: 2.12, arm: ARM, eyes: { x: 0.135, y: 0.0, z: 0.322, size: 0.82 }, mouth: [0, -0.15, 0.335],
    upperArm: sculpt([
      { shape: ball, colour: CLOTH, at: [0, -0.02, 0], size: [0.115, 0.108, 0.12] },
      { shape: rod, colour: CLOTH, at: [0, -ARM * 0.55, 0], size: [0.11, ARM * 0.9, 0.112] },
      { shape: ball, colour: CLOTH, at: [0, -ARM, 0], size: 0.109 },
    ]),
    lowerArm: sculpt([
      { shape: rod, colour: CLOTH, at: [0, -0.11, 0], size: [0.105, 0.23, 0.105] },
      { shape: rod, colour: suit === 'gala' ? LAPEL : SEAM, at: [0, -0.222, 0], size: [0.108, suit === 'gala' ? 0.045 : 0.012, 0.108] },
      // The buttons sit at the back of the cuff.
      ...[0.1, 0.14, 0.18].map((y): Part => ({ shape: ball, colour: DARK, at: [0, -y, -0.106], size: [0.017, 0.017, 0.01] })),
      { shape: rod, colour: WHITE, at: [0, -0.245, 0], size: [0.09, 0.05, 0.09] },
      { shape: rod, colour: SKIN, at: [0, -0.29, 0], size: [0.07, 0.09, 0.07] },
      { shape: ball, colour: SKIN, at: [0, -ARM - 0.02, 0.01], size: [0.098, 0.108, 0.088] },
      { shape: ball, colour: SKIN, at: [0, -ARM + 0.02, 0.085], size: [0.037, 0.057, 0.037] },
    ]),
    // A round black watch, with its face on the outside of the left arm.
    hold: sculpt([
      { shape: rod, colour: BLACK, at: [0, -0.285, 0], size: [0.093, 0.042, 0.093] },
      { shape: rod, colour: '#3a3d46', at: [0.075, -0.285, 0.058], turn: [Math.PI / 2, 0, -0.91], size: [0.062, 0.035, 0.062] },
      { shape: rod, colour: '#0b0c10', at: [0.079, -0.285, 0.061], turn: [Math.PI / 2, 0, -0.91], size: [0.05, 0.035, 0.05] },
    ]),
    torso: sculpt([
      { shape: turned([[0.001, 0.8], [0.25, 0.82], [0.29, 0.9], [0.285, 1.04]]), colour: TROUSERS },
      { shape: turned([[0.262, 1.0], [0.28, 1.2], [0.314, 1.42], [0.31, 1.56], [0.272, 1.64], [0.2, 1.7], [0.115, 1.755]]), colour: WHITE },
      { shape: new THREE.TorusGeometry(0.112, 0.014, 8, 28), colour: '#e9e4da', at: [0, 1.752, 0], turn: [Math.PI / 2, 0, 0], size: [1, 0.9, 1] },
      { shape: rod, colour: SKIN, at: [0, 1.77, 0], size: [0.098, 0.18, 0.092] },
      { shape: cloth(56, 30, (u, v) => {
        const y = lerp(JACKET[0][0], 1.755, v), a = angle(openAt(y), y)
        return onJacket(lerp(a, Math.PI * 2 - a, u), y)
      }), colour: CLOTH },
      ...mirrored((s): Part[] => [
        // A darker edge under the lapel draws its line on the cloth.
        { shape: strip(s, BUTTON + 0.02, COLLAR, openAt, (y) => openAt(y) + lapelAt(y) + 0.011, 0.006, 40), colour: SEAM },
        { shape: strip(s, BUTTON + 0.03, COLLAR, (y) => openAt(y) - 0.004, (y) => openAt(y) + lapelAt(y), 0.015, 40), colour: LAPEL },
        { shape: pocket(s, 0.975, 1.02, 0.62, 1.2, 0.005), colour: SEAM },
        { shape: pocket(s, 0.985, 1.028, 0.62, 1.2, 0.014), colour: LAPEL },
      ]),
      { shape: pocket(1, 1.385, 1.412, 0.86, 1.16, 0.005, 0.022), colour: SEAM },
      { shape: pocket(1, 1.392, 1.42, 0.86, 1.16, 0.014, 0.022), colour: LAPEL },
      // The collar stands round the neck.
      { shape: cloth(36, 5, (u, v) => {
        const phi = lerp(0.62, Math.PI * 2 - 0.62, u), r = lerp(0.225, 0.128, v)
        return [Math.sin(phi) * r, lerp(1.69, 1.81, v), Math.cos(phi) * r * 0.88]
      }), colour: LAPEL },
      { shape: ball, colour: DARK, at: [0, BUTTON - 0.01, 0.256], size: [0.024, 0.024, 0.012] },
      { shape: box, colour: SEAM, at: [0, 1.0, -0.267], turn: [-0.03, 0, 0], size: [0.008, 0.4, 0.012] },
    ]),
    head: head(),
    leg: sculpt([
      { shape: rod, colour: TROUSERS, at: [0, -0.4, 0], size: [0.128, 0.86, 0.133] },
      { shape: box, colour: suit === 'gala' ? LAPEL : SEAM, at: suit === 'gala' ? [0, -0.42, 0] : [0, -0.42, 0.131], size: suit === 'gala' ? [0.264, 0.8, 0.04] : [0.007, 0.8, 0.008] },
      { shape: ball, colour: BLACK, at: [0, -0.86, 0.06], size: [0.115, 0.075, 0.2] },
      { shape: rod, colour: BLACK, at: [0, -0.905, 0.06], size: [0.112, 0.025, 0.19] },
    ]),
  }
  if (suit === 'gala') body.beads = sewn()
  return body
}

const GOLD = ['#ffc62e', '#ffe08a', '#ffb01f'], RUBY = ['#ef2b40', '#c9142c', '#ff4a48']
/** Rows of beads round something. The golden ones make a net of diamonds, with rubies inside. */
function rows(low: number, high: number, turns: number, net: number, place: (phi: number, y: number) => { at: Triple; round: number } | null, golden?: (phi: number, y: number) => boolean) {
  const beads: Bead[] = []
  const gap = 0.037
  for (let y = low, row = 0; y <= high; y += gap * 0.88, row++) {
    const round = place(Math.PI, y)?.round ?? 0.1
    const count = Math.max(6, Math.round((round * turns) / gap))
    for (let i = 0; i < count; i++) {
      const phi = ((i + (row % 2) / 2) / count) * Math.PI * 2
      const spot = place(phi, y)
      if (!spot) continue
      const u = (phi / (Math.PI * 2)) * net, v = y * 3.3
      const line = Math.min(Math.abs(((u + v) % 1) - 0.5), Math.abs((((u - v) % 1) + 1) % 1 - 0.5))
      const gold = golden?.(phi, y) || line < 0.085
      const family = gold ? GOLD : RUBY
      beads.push({ at: spot.at, out: [Math.sin(phi), 0.12, Math.cos(phi)], colour: family[(row * 7 + i * 3) % 3], size: gold ? 0.0205 : 0.0165 })
    }
  }
  return beads
}
const limb = (low: number, high: number, r: number) => rows(low, high, Math.PI * 2, 3, (phi, y) => ({ at: [Math.sin(phi) * r, y, Math.cos(phi) * r], round: r }))

/** Over the round top of the shoulder, all in gold. */
const dome = (r: number) => [0.15, 0.45, 0.75, 1.05, 1.35].flatMap((lean, row) => {
  const count = Math.round((Math.sin(lean) * r * Math.PI * 2) / 0.037) + 1
  return Array.from({ length: count }, (_, i): Bead => {
    const phi = ((i + (row % 2) / 2) / count) * Math.PI * 2
    const out: Triple = [Math.sin(phi) * Math.sin(lean), Math.cos(lean), Math.cos(phi) * Math.sin(lean)]
    return { at: [out[0] * r, out[1] * r * 0.94 - 0.02, out[2] * r], out, colour: GOLD[(row + i) % 3], size: 0.02 }
  })
})

function sewn() {
  const torso = rows(0.81, 1.7, Math.PI * 1.85, 10, (phi, y) => {
    const x = Math.abs(Math.sin(phi)) * jacketAt(y), front = Math.cos(phi) > 0
    const lapel = y > BUTTON && y < COLLAR
    if (front && x < openAt(y) + 0.012) return null
    return { at: onJacket(phi, y, front && lapel && x < openAt(y) + lapelAt(y) ? 0.017 : 0.002), round: jacketAt(y) }
  }, (phi, y) => (Math.cos(phi) > 0 && y > BUTTON && Math.abs(Math.sin(phi)) * jacketAt(y) < openAt(y) + lapelAt(y)) || y < 0.86 || y > 1.66)
  return {
    torso: beadwork(torso), upperArm: beadwork([...limb(-0.385, 0.0, 0.114), ...dome(0.119)]), lowerArm: beadwork(limb(-0.24, 0.0, 0.106)), leg: beadwork(limb(-0.8, -0.12, 0.13)),
    glints: glints(torso.filter((b, i) => i % 23 === 0 && b.at[2] > -0.1)),
  }
}
