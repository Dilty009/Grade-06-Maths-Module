import { L } from '../../lang'
import { bearing, distance, inner, kindOf, turnOf, type Kind, type Opening, type Spot } from './angle'

// Everything here is taken from the pupils' textbook. Drawings were measured on the page, so sizes are close, not exact.

/** p. 73: times to set on the clock. */
export const TIMES = [
  { hour: 3, text: L('ප.ව. 3.00', '3.00 pm') }, { hour: 2, text: L('ප.ව. 2.00', '2.00 pm') }, { hour: 4, text: L('ප.ව. 4.00', '4.00 pm') }, { hour: 8, text: L('පෙ.ව. 8.00', '8.00 am') }, { hour: 6, text: L('පෙ.ව. 6.00', '6.00 am') },
]
export const DOOR_OPEN = 120
/** p. 74: how far the door is opened. */
export const DOORS = [
  { text: L('දොර මඳක් විවෘත කරන්න', 'Open the door slightly'), test: (deg: number) => deg > 0 && deg <= 40, low: L('දොර තවමත් වසා ඇත. මඳක් විවෘත කරන්න', 'The door is still closed. Open it a little'), high: L('දොර වැඩියෙන් විවෘත වී ඇත. විවෘත කළ යුත්තේ මඳක් පමණි', 'That is too much. Only slightly') },
  { text: L('දොර සම්පූර්ණයෙන් ම විවෘත කරන්න', 'Open the door completely'), test: (deg: number) => deg === DOOR_OPEN, low: L('දොර තවත් විවෘත කළ හැකි ය', 'It can open more'), high: '' },
  { text: L('කලින් අවස්ථා දෙක අතර පිහිටන සේ දොර විවෘත කරන්න', 'Move the door to a position between those two'), test: (deg: number) => deg > 40 && deg < DOOR_OPEN, low: L('තවත් මඳක් විවෘත කරන්න', 'Open it a little more'), high: L('මඳක් වසන්න', 'Close it a little') },
]

export interface Figure { lines: Spot[][]; curves?: Spot[][]; angle: boolean }
/** p. 76: which drawings show an angle? In hundredths of the page. */
export const DRAWINGS: Figure[] = [
  { angle: true, lines: [[[91, 0], [0, 0], [63, 64]]] },
  { angle: false, lines: [[[0, 93], [0, 0]]], curves: [[[0, 0], [22, 12], [38, 45], [46, 93]]] },
  { angle: true, lines: [[[0, 33], [91, 33]], [[59, 0], [123, 65]]] },
  { angle: true, lines: [[[90, 0], [0, 0], [0, 91]]] },
  { angle: false, lines: [], curves: [[[0, 0], [38, 17], [55, 55], [38, 93], [0, 109]], [[0, 0], [58, 12], [89, 50], [97, 90]]] },
  { angle: true, lines: [[[0, 40], [77, 88], [57, 0], [134, 48]]] },
  { angle: true, lines: [[[0, 91], [0, 0], [43, 43], [86, 0], [86, 91]]] },
]
/** p. 78: two angles side by side. */
export const PAIRS: [Opening, Opening][] = [
  [{ from: 12, sweep: 19 }, { from: 348, sweep: 42 }],
  [{ from: 0, sweep: 90 }, { from: 0, sweep: 90 }],
  [{ from: 323, sweep: 156 }, { from: 0, sweep: 119 }],
  [{ from: 339, sweep: 338 }, { from: 194, sweep: 301 }],
]

export interface Check {
  id: string
  page: string
  /** Right-angled corners of folded paper that are laid on the angle. */
  corners: 1 | 2
  /** Starts by folding the corner. */
  fold?: boolean
  angles: Opening[]
  options: string[]
  answer(sweep: number): number
  lesson: string
}
const against = (count: number) => (sweep: number) => (Math.abs(sweep - count * 90) < 0.6 ? 1 : sweep < count * 90 ? 0 : 2)
const ONE = [L('ඍජු කෝණයට වඩා අඩු ය', 'Lesser than the right angle'), L('ඍජු කෝණයට සමාන ය', 'Equal to the right angle'), L('ඍජු කෝණයට වඩා වැඩි ය', 'Greater than the right angle')]
const TWO = [L('ඍජු කෝණ 2කට වඩා අඩු ය', 'Lesser than 2 right angles'), L('ඍජු කෝණ 2කට සමාන ය', 'Equal to 2 right angles'), L('ඍජු කෝණ 2කට වඩා වැඩි ය', 'Greater than 2 right angles')]
export const CHECKS: Check[] = [
  { id: '1', page: '79-80', corners: 1, fold: true, options: ONE, answer: against(1), lesson: L('ඔබ සෑදූ මුල්ල හරියට ම ඍජු කෝණයකි. එය ඇසුරෙන් ඕනෑ ම කෝණයක් පරීක්ෂා කළ හැකි ය', 'The corner you made is exactly a right angle. You can use it to check any angle'), angles: [{ from: 270, sweep: 26 }, { from: 180, sweep: 90 }, { from: 253, sweep: 107 }, { from: 45, sweep: 90 }] },
  { id: '2', page: '81-82', corners: 1, options: ONE, answer: against(1), lesson: L('ඍජු කෝණයකට වඩා අඩු කෝණයක්, සුළු කෝණයක් ලෙස හැඳින්වේ', 'An angle which is lesser than a right angle is called an acute angle'), angles: [{ from: 44, sweep: 46 }, { from: 248, sweep: 62 }, { from: 83, sweep: 84 }, { from: 170, sweep: 16 }] },
  { id: '3', page: '82-83', corners: 2, options: TWO, answer: against(2), lesson: L('ඍජු කෝණ 2කට සමාන කෝණයක්, සරල කෝණයක් ලෙස හැඳින්වේ', 'An angle which is equal to two right angles is called a straight angle'), angles: [{ from: 0, sweep: 180 }, { from: 25, sweep: 180 }, { from: 270, sweep: 180 }] },
  {
    id: '4', page: '84', corners: 2, options: [L('ඍජු කෝණ 1කට වඩා අඩු ය', 'Lesser than 1 right angle'), L('ඍජු කෝණ 1කට වැඩි ය, 2කට අඩු ය', 'Greater than 1 right angle, lesser than 2'), L('ඍජු කෝණ 2කට වඩා වැඩි ය', 'Greater than 2 right angles')], answer: (s) => (s < 90 ? 0 : s < 180 ? 1 : 2),
    lesson: L('ඍජු කෝණයකට වඩා වැඩි, සරල කෝණයකට වඩා අඩු කෝණයක්, මහා කෝණයක් ලෙස හැඳින්වේ', 'An angle which is greater than a right angle but lesser than a straight angle is called an obtuse angle'), angles: [{ from: 0, sweep: 97 }, { from: 188, sweep: 171 }, { from: 71, sweep: 109 }, { from: 180, sweep: 140 }],
  },
  {
    id: '5', page: '85-86', corners: 2, options: [L('සරල කෝණයට වඩා අඩු ය', 'Lesser than the straight angle'), L('සරල කෝණයට සමාන ය', 'Equal to the straight angle'), L('සරල කෝණයට වඩා වැඩි ය', 'Greater than the straight angle')], answer: against(2),
    lesson: L('සරල කෝණයකට වඩා වැඩි, ඍජු කෝණ 4කට වඩා අඩු කෝණයක්, පරාවර්ත කෝණයක් ලෙස හැඳින්වේ', 'An angle which is greater than a straight angle but lesser than four right angles is called a reflex angle'), angles: [{ from: 58, sweep: 302 }, { from: 334, sweep: 242 }, { from: 180, sweep: 270 }],
  },
]

export type ThingName = 'road' | 'window' | 'scissors' | 'pyramid' | 'wheel' | 'arch' | 'pipe' | 'chair' | 'fan' | 'stop' | 'sofa'
export interface Thing { name: ThingName; text: string; at: Spot; angle: Opening }
/** pp. 78-85: angles around us. */
export const HUNTS: { id: string; page: string; things: Thing[] }[] = [
  {
    id: '1', page: L('78-81', '79-81'), things: [
      { name: 'road', text: L('හතරමං හන්දිය', 'Crossroads'), at: [0.55, 0.45], angle: { from: 0, sweep: 90 } },
      { name: 'scissors', text: L('කතුර', 'Scissors'), at: [0, 1.5], angle: { from: 72, sweep: 36 } },
      { name: 'window', text: L('ජනේල රාමුව', 'Window frame'), at: [2, -1.4], angle: { from: 180, sweep: 90 } },
      { name: 'pyramid', text: L('පිරමීඩය', 'Pyramid'), at: [0, -1.9], angle: { from: 240, sweep: 60 } },
      { name: 'wheel', text: L('කරත්ත රෝදයේ ගරාදි', 'Spokes of a cart wheel'), at: [0, 1], angle: { from: 247.5, sweep: 45 } },
    ],
  },
  {
    id: '2', page: '82-85', things: [
      { name: 'arch', text: L('ආරුක්කු ජනේලය', 'Arched window'), at: [0, 2.6], angle: { from: 0, sweep: 180 } },
      { name: 'chair', text: L('දිග ඇඳි පුටුව', 'Deck chair'), at: [-0.6, 1.6], angle: { from: 0, sweep: 135 } },
      { name: 'stop', text: L('STOP පුවරුව', 'STOP sign'), at: [1.036, 3.5], angle: { from: 180, sweep: 225 } },
      { name: 'pipe', text: L('වතුර බටය', 'Water pipe'), at: [0, 1], angle: { from: 30, sweep: 180 } },
      { name: 'fan', text: L('අත් පවන', 'Hand fan'), at: [0, 3], angle: { from: 15, sweep: 150 } },
      { name: 'sofa', text: L('පුටුවේ ඇන්ද සහ කකුල', 'Armrest and leg of the chair'), at: [1.1, 1], angle: { from: 285, sweep: 245 } },
    ],
  },
]

/** p. 86: three different angles of each kind on nine dots. */
export const DOT_GAMES: { id: string; kind: Kind }[] = [{ id: '1', kind: 'acute' }, { id: '2', kind: 'right' }, { id: '3', kind: 'obtuse' }, { id: '4', kind: 'reflex' }]
export const DOTS: Spot[] = [-1.3, 1, 3.3].flatMap((z) => [-2.3, 0, 2.3].map((x): Spot => [x, z]))

/** p. 87: tapes across the table. The book lets every group lay its own, so this pattern is ours. */
export const TAPES: [Spot, Spot][] = [
  [[-3.5, -1.2], [3.5, -1.2]], [[-2.2, -2.5], [-2.2, 4.5]], [[-2.2, 3], [3.2, 1.2]], [[1.2, -1.2], [2.6, 4.4]], [[3.2, 1.2], [2.2, 4.4]], [[-2.2, 0.6], [1.2, -1.2]],
]
export interface Sector extends Opening { at: Spot; kind: Kind }
/** Every angle between neighbouring tapes. */
export function sectorsOf(tapes: [Spot, Spot][]): Sector[] {
  const points: Spot[] = []
  tapes.forEach(([a, b], i) => tapes.slice(i + 1).forEach(([c, d]) => {
    const [r, s] = [[b[0] - a[0], b[1] - a[1]], [d[0] - c[0], d[1] - c[1]]]
    const cross = r[0] * s[1] - r[1] * s[0]
    if (Math.abs(cross) < 1e-9) return
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / cross
    const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / cross
    if (t < -1e-6 || t > 1 + 1e-6 || u < -1e-6 || u > 1 + 1e-6) return
    const p: Spot = [a[0] + r[0] * t, a[1] + r[1] * t]
    if (!points.some((q) => distance(p, q) < 0.01)) points.push(p)
  }))
  return points.flatMap((at) => {
    const rays = tapes.flatMap(([a, b]) => {
      const off = Math.abs((b[0] - a[0]) * (a[1] - at[1]) - (a[0] - at[0]) * (b[1] - a[1])) / distance(a, b)
      const inside = distance(a, at) + distance(b, at) < distance(a, b) + 0.01
      return off < 0.01 && inside ? [a, b].filter((end) => distance(end, at) > 0.05).map((end) => bearing(at, end)) : []
    }).sort((p, q) => p - q)
    return rays.map((from, i): Sector => {
      const sweep = turnOf(rays[(i + 1) % rays.length] - from)
      return { at, from, sweep, kind: kindOf(sweep) }
    })
  })
}
export const ANGLES_WANTED = 20

/** Lines in an arm's own measure: along it and to its left, where 1 is the length of the arm. */
export interface Layer {
  lines: [number, number, number, number][]
  mirror?: boolean
  /** Turned away from the first arm. */
  offset?: number
  ask: string
  /** The corner that is asked about, and its opening measured from the arm. */
  at: Spot
  angle: Opening
}
const diamond = (u: number, s: number): Layer['lines'] => [[u, 0, u + s, s], [u + s, s, u + 2 * s, 0]]
/** p. 89: the four snowflakes. */
export const FLAKES: { id: string; arms: number; layers: Layer[] }[] = [
  {
    id: '1', arms: 6, layers: [
      { lines: [[0, 0, 0.98, 0]], at: [0, 0], angle: { from: 0, sweep: 60 }, ask: L('එක ළඟ ඇති අතු දෙකක් අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between two branches next to each other?') },
      { lines: [[0.62, 0, 0.31, 0.537]], at: [0.62, 0], angle: { from: 120, sweep: 120 }, ask: L('පැති හයකින් යුත් මෙම රාමුවේ මුල්ලක ඇති කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle at a corner of this six-sided frame?') },
      { lines: [[0.62, 0, -0.31, 0.537]], at: [0.62, 0], angle: { from: 150, sweep: 60 }, ask: L('ඇතුළත ඇති තරුවේ මුල්ලක කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle at a corner of the star inside?') },
      { lines: [[0.78, 0, 0.93, 0.15]], mirror: true, at: [0.78, 0], angle: { from: 45, sweep: 270 }, ask: L('කුඩා අතු දෙකට පිටුපසින් ඇති කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle behind the two small branches?') },
    ],
  },
  {
    id: '2', arms: 6, layers: [
      { lines: [[0, 0, 1, 0]], at: [0, 0], angle: { from: 0, sweep: 180 }, ask: L('එකිනෙකට විරුද්ධ පසින් ඇති අතු දෙකක් අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between two branches on opposite sides?') },
      { lines: [[0.48, 0, 0.7, 0.22]], mirror: true, at: [0.48, 0], angle: { from: 0, sweep: 45 }, ask: L('කුඩා අත්ත සහ විශාල අත්තේ පිටත කොටස අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between the small branch and the outer part of the big branch?') },
      { lines: [[0.7, 0, 0.9, 0.2]], mirror: true, at: [0.7, 0], angle: { from: 45, sweep: 135 }, ask: L('කුඩා අත්ත සහ විශාල අත්තේ ඇතුළත කොටස අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between the small branch and the inner part of the big branch?') },
    ],
  },
  {
    id: '3', arms: 4, layers: [
      { lines: [[0, 0, 0.8, 0]], at: [0, 0], angle: { from: 0, sweep: 90 }, ask: L('එක ළඟ ඇති අතු දෙකක් අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between two branches next to each other?') },
      { lines: [[0, 0, 0.56, 0]], offset: 45, at: [0, 0], angle: { from: -45, sweep: 45 }, ask: L('අලුත් අත්තක් සහ පැරණි අත්තක් අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between a new branch and an old one?') },
      { lines: diamond(0.56, 0.13), mirror: true, offset: 45, at: [0.56, 0], angle: { from: -45, sweep: 90 }, ask: L('කොටුවේ මුල්ලක ඇති කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle at a corner of the square?') },
      { lines: diamond(0.8, 0.09), mirror: true, at: [0.8, 0], angle: { from: 45, sweep: 270 }, ask: L('කොටුවෙන් පිටත ඇති කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle outside the square?') },
    ],
  },
  {
    id: '4', arms: 6, layers: [
      { lines: [[0, 0, 0.9, 0]], at: [0, 0], angle: { from: 0, sweep: 60 }, ask: L('එක ළඟ ඇති අතු දෙකක් අතර කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle between two branches next to each other?') },
      { lines: [[0.9, 0, 0.433, 0.25]], mirror: true, at: [0.433, 0.25], angle: { from: 331.8, sweep: 116.4 }, ask: L('තරුවේ අතු දෙකක් අතර, පිටතින් ඇති කෝණය අයත් වන වර්ගය කුමක් ද?', 'What is the angle outside, between two arms of the star?') },
    ],
  },
]

export interface Named {
  /** The end of an arm, the corner and the end of the other arm. */
  letters: string
  /** Where the first and the last letter are. */
  arms: [number, number]
  /** The marked angle is the one that is more than two right angles. */
  reflex?: boolean
}
/** pp. 90-91: angles with letters. The first page asks for both angles at the corner. */
export const NAMINGS: { id: string; page: string; both: boolean; figures: Named[] }[] = [
  { id: '1', page: '90', both: true, figures: [{ letters: 'BAC', arms: [77, 31] }, { letters: 'PQR', arms: [180, 90] }, { letters: 'XYZ', arms: [229, 329] }] },
  { id: '2', page: '91', both: false, figures: [{ letters: 'ABC', arms: [245, 295] }, { letters: 'RQP', arms: [28, 270] }, { letters: 'XYZ', arms: [180, 270] }, { letters: 'LMN', arms: [40, 320], reflex: true }] },
]

/** p. 92: columns and rows of the squared paper. */
const PAPER: Record<string, Spot> = {
  A: [0, 7], B: [3, 5], C: [6, 6], D: [10, 6], E: [14, 5], F: [18, 4], G: [18, 2], H: [3, 16], I: [4, 19], J: [6, 14], K: [10, 13], L: [14, 15], M: [13, 19], N: [15, 19],
}
export const PAPER_SIZE = { columns: 19, rows: 20, cell: 0.34, left: -3.23, top: -2.45 }
export const onPaper = ([column, row]: Spot): Spot => [PAPER_SIZE.left + column * PAPER_SIZE.cell, PAPER_SIZE.top + row * PAPER_SIZE.cell]
export const DANCER = Object.fromEntries(Object.entries(PAPER).map(([letter, spot]) => [letter, onPaper(spot)])) as Record<string, Spot>
export const CHAINS = ['ABCDEFG', 'HIJKLMN']
/** p. 93: angles of the dancer to put in the table. The first one is given in the book. */
export const DANCER_ANGLES: { letters: string; reflex?: boolean }[] = [
  { letters: 'ABC' }, { letters: 'CDK' }, { letters: 'DEF' }, { letters: 'HIJ' }, { letters: 'LMN' }, { letters: 'KLM' }, { letters: 'JKL', reflex: true },
]
export const dancerAngle = ({ letters: [a, corner, b] }: { letters: string }) => inner(DANCER[corner], DANCER[a], DANCER[b])
