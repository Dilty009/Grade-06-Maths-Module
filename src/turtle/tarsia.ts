import { L } from '../lang'
import { put } from './magic'

/**
 * The triangle puzzle (tarsia) of page 14. Triangles lie side by side so that a subtraction meets its answer.
 * The first figure uses the triangles that can be read on page 14, the other two are those of page 54 of the teacher's guide.
 * Lengths are in sides of a triangle, x to the right and y down. Angles are in degrees, clockwise from the right.
 */
export const HIGH = Math.sqrt(3) / 2
/** From the middle of a triangle to its sides. */
const INNER = HIGH / 3

/** What stands along a side: a subtraction like '34-15', an answer like '19', or nothing. */
export type Side = string
interface Slot { x: number; y: number; /** The point is at the top. */ up: boolean }
export interface Joint { /** The two slots that meet here. */ slots: [number, number]; /** Where the side lies, seen from each of them. */ angles: [number, number]; x: number; y: number }
export interface Figure {
  /** The part under which it is saved. */
  id: string
  name: string
  slots: Slot[]
  /** The triangle with number n belongs in slot n. Its sides are in the order of `angleOf`. */
  pieces: [Side, Side, Side][]
  /** Lies there from the start. */
  first: number
  joints: Joint[]
  /** The other triangles in the order in which they come to hand: those near the first one before those far away. */
  queue: number[]
}

/** Six turns of 60 degrees go all the way round. In a slot with its point down a triangle has an odd number of them. */
export const stepsOf = (up: boolean, turn: number) => turn * 2 + (up ? 0 : 1)
/** Where the side lies on a triangle after so many steps. */
export const angleOf = (side: number, steps: number) => (90 + side * 120 + steps * 60) % 360

/** A triangle by its place (y in thirds of its height) and what stands at its left, its right, and below or above. */
type Row = [x: number, y: number, up: boolean, left: Side, right: Side, level: Side]
function figure(id: string, name: string, first: number, rows: Row[]): Figure {
  const slots = rows.map(([x, y, up]) => ({ x, y: y * INNER, up }))
  const joints: Joint[] = []
  slots.forEach((a, i) => slots.forEach((b, j) => {
    if (j <= i || Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 2 * INNER) > 0.01) return
    const angle = (Math.round((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI) + 360) % 360
    joints.push({ slots: [i, j], angles: [angle, (angle + 180) % 360], x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  }))
  const queue = [first]
  for (const slot of queue) {
    for (const { slots: [a, b] } of joints) {
      const next = a === slot ? b : b === slot ? a : first
      if (!queue.includes(next)) queue.push(next)
    }
  }
  return { id, name, first, slots, joints, queue: queue.slice(1), pieces: rows.map(([, , up, left, right, level]) => (up ? [level, left, right] : [left, level, right])) }
}

export const FIGURES: Figure[] = [
  figure('1', L('පොතේ රූපය', 'The figure in the book'), 1, [
    [-0.5, -1, true, '', '34-15', '27-14'], [0, -2, false, '19', '83-38', ''], [0.5, -1, true, '45', '', '43-25'],
    [-0.5, 1, false, '', '', '13'], [0.5, 1, false, '', '', '18'],
  ]),
  figure('2', L('තරුව', 'The star'), 1, [
    [0, -4, true, '', '', '15-7'], [0, -2, false, '103-47', '117-84', '8'], [-1, -2, false, '', '52-39', ''], [1, -2, false, '96-39', '', ''],
    [-0.5, -1, true, '13', '56', '23-9'], [0.5, -1, true, '33', '57', '34-17'], [-0.5, 1, false, '32-24', '71-18', '14'], [0.5, 1, false, '305-228', '12', '17'],
    [0, 2, true, '53', '77', '83-38'], [-1, 2, true, '', '8', ''], [1, 2, true, '27-15', '', ''], [0, 4, false, '', '', '45'],
  ]),
  figure('3', L('විශාල ත්‍රිකෝණය', 'The big triangle'), 1, [
    [0, -4, true, '', '', '58-14'], [0, -2, false, '468-142', '35', '44'], [-0.5, -1, true, '', '326', '538-126'], [0.5, -1, true, '59-24', '', '342'],
    [-0.5, 1, false, '678-345', '58-22', '412'], [0.5, 1, false, '422', '57-23', '584-242'], [-1, 2, true, '', '333', ''], [0, 2, true, '36', '646-224', ''], [1, 2, true, '34', '', ''],
  ]),
]

/** Which triangle lies in each slot, and how often each triangle was turned. A triangle that was not turned lies as it should. */
export interface Laid { at: (number | null)[]; turns: number[]; /** The triangles in front of the child, each on its own seat. The others wait in a stack. */ hand: (number | null)[] }
/** Few enough to be large, and to look through. */
export const HAND = 5
/** Fills the empty seats. The hand always holds the first loose triangles of the queue, so there is always one that fits. */
function deal({ queue }: Figure, at: Laid['at'], hand: Laid['hand']) {
  const mine = queue.filter((p) => !at.includes(p)).slice(0, HAND)
  const seats = hand.map((p) => (p !== null && mine.includes(p) ? p : null))
  const fresh = mine.filter((p) => !seats.includes(p))
  return seats.map((p) => p ?? fresh.shift() ?? null)
}
/** Lays a triangle in a slot, or back in front of the child. */
export const lay = (figure: Figure, laid: Laid, piece: number, slot: number | null): Laid => {
  const at = put(laid.at, piece, slot)
  return { ...laid, at, hand: deal(figure, at, laid.hand) }
}
export const turnTo = (laid: Laid, piece: number, turn: number): Laid => ({ ...laid, turns: laid.turns.map((t, i) => (i === piece ? turn % 3 : t)) })
export function startOf(figure: Figure): Laid {
  const { pieces, first, queue } = figure
  const at = pieces.map((_, i) => (i === first ? i : null))
  return { at, turns: pieces.map((_, i) => (i === first ? 0 : (i * 5 + 1) % 3)), hand: deal(figure, at, [3, 0, 4, 1, 2].map((n) => queue[n] ?? null).slice(-Math.min(HAND, queue.length))) }
}

export const isSum = (side: Side) => side.includes('-')
export const valueOf = (side: Side) => side.split('-').map(Number).reduce((a, b) => a - b)
/** With a proper minus sign. */
export const shown = (side: Side) => side.replace('-', ' − ')
/** A subtraction and its own answer. */
export const fits = (a: Side, b: Side) => !!a && !!b && isSum(a) !== isSum(b) && valueOf(a) === valueOf(b)

/** What stands at this side of a slot, or null while the slot is empty. */
export function sideAt({ slots, pieces }: Figure, { at, turns }: Laid, slot: number, angle: number): Side | null {
  const piece = at[slot]
  if (piece === null) return null
  const steps = stepsOf(slots[slot].up, turns[piece])
  return pieces[piece][[0, 1, 2].find((side) => angleOf(side, steps) === angle)!]
}
export type State = 'open' | 'right' | 'wrong'
export function stateOf(figure: Figure, laid: Laid, { slots, angles }: Joint): State {
  const [a, b] = [0, 1].map((n) => sideAt(figure, laid, slots[n], angles[n]))
  return a === null || b === null ? 'open' : fits(a, b) ? 'right' : 'wrong'
}
/** The subtraction bond at a side that fits, for example '34 − 15 = 19'. */
export function bondAt(figure: Figure, laid: Laid, { slots, angles }: Joint) {
  const sum = [0, 1].map((n) => sideAt(figure, laid, slots[n], angles[n])!).find(isSum)!
  return `${shown(sum)} = ${valueOf(sum)}`
}
export const isWhole = (figure: Figure, laid: Laid) => figure.joints.every((j) => stateOf(figure, laid, j) === 'right')

export type Hint =
  /** The triangle is in its slot and has to be turned. */
  | { kind: 'turn'; slot: number }
  /** What should come into this empty slot, seen from a triangle that lies there already. */
  | { kind: 'think'; slot: number; side: Side }
  | { kind: 'place'; slot: number }
export function hintFor(figure: Figure, laid: Laid, thought: boolean): Hint | null {
  const good = (slot: number) => laid.at[slot] === slot && laid.turns[slot] === 0
  const near = (slot: number) => figure.joints.flatMap(({ slots: [a, b], angles }) => (a === slot && good(b) ? [{ slot: b, angle: angles[1] }] : b === slot && good(a) ? [{ slot: a, angle: angles[0] }] : []))
  const open = figure.slots.map((_, i) => i).filter((i) => !good(i) && near(i).length).sort((a, b) => near(b).length - near(a).length)
  // A question is only fair about a triangle that is in the hand.
  const slot = open.find((i) => laid.at[i] === i) ?? open.find((i) => laid.at[i] === null && laid.hand.includes(i)) ?? open.find((i) => laid.at[i] === null) ?? open[0]
  if (slot === undefined) return null
  if (thought) return { kind: 'place', slot }
  if (laid.at[slot] === slot) return { kind: 'turn', slot }
  const from = near(slot)[0]
  return { kind: 'think', slot, side: sideAt(figure, laid, from.slot, from.angle)! }
}
