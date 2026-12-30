import { L } from '../../lang'
import type { Crop } from './goods'

export interface Sharing {
  id: string
  /** Page of the pupils' textbook. */
  page: string
  total: number
  /** Baskets that all get the same. */
  friends: number
  crop: Crop
  story: string
  /** One basket, as in "for each ...". */
  each: string
  /** What the answer stands for. */
  meaning(answer: number): string
}

const plain = (id: string, page: string, total: number, friends: number): Sharing =>
  ({ id, page, total, friends, crop: 'tomato', story: L(`බෙදන්න: ${total} ÷ ${friends}`, `Divide ${total} ÷ ${friends}`), each: L('එක් තැටියකට', 'each tray'), meaning: (n) => L(`එක් තැටියකට ${n}කි`, `${n} on each tray`) })
export const SHARINGS: Sharing[] = [
  {
    id: '1', page: '38', total: 27, friends: 3, crop: 'okra', each: L('එක් කෙනෙකුට', 'each person'), meaning: (n) => L(`එක් කෙනෙකුට ${n}ක් ලැබේ`, `each person gets ${n}`),
    story: L('බණ්ඩක්කා කරල් 27ක් නදීරා, යස්මින් සහ ගනේෂ් අතර සමව බෙදන්න. එක් කෙනෙකුට ලැබෙන කරල් ගණන කීය ද?', 'Divide 27 lady\'s fingers equally among Nadeera, Yasmin and Ganesh'),
  },
  plain('2', '26', 96, 8),
  {
    // Rows of three: everyone takes one from each tray.
    id: '3', page: '26', total: 64, friends: 3, crop: 'olive', each: L('එක් තැටියකට', 'each tray'), meaning: (n) => L(`${n} දෙනෙකුට ලබා දිය හැකි ය`, `${n} friends can get veralu`),
    story: L('වෙරළු ගෙඩි 64ක් එක් අයෙකුට 3 බැගින් බෙදනු ලැබේ. වෙරළු ලැබෙන මිතුරන් ගණන කීය ද? (තැටි 3න් එක බැගින් දෙන්න)', '64 veralu fruits are divided within a group of friends. Each one receives 3. If one comes from each of 3 trays, how many friends get veralu?'),
  },
  {
    id: '4', page: '38', total: 195, friends: 15, crop: 'tomato', each: L('එක් තැටියකට', 'each tray'), meaning: (n) => L(`පැකට් ${n}ක් සෑදිය හැකි ය`, `${n} packets`),
    story: L('තක්කාලි 195ක් 15 බැගින් පැකට්වලට දමනු ලැබේ. සෑදිය හැකි පැකට් ගණන කීය ද? (තැටි 15න් එක බැගින් ගන්න)', '195 tomatoes are made into packets of 15. If one comes from each of 15 trays, how many packets can be made?'),
  },
  plain('5', '40', 308, 11),
]

export interface Lot {
  id: number
  place: number
  /** In the pile, in a friend's basket, or opened into ten. */
  state: 'pile' | 'given' | 'opened'
  slot: number
  friend?: number
  /** Came out of an opened one. */
  fresh?: boolean
}
export interface Share {
  sharing: Sharing
  lots: Lot[]
  /** The place being shared out, from the highest. -1 when all is done. */
  place: number
  /** Whether the digit of this place has been written. */
  written: boolean
  /** The answer so far, by place. */
  digits: Record<number, number>
}
export type ShareReason = 'open' | 'write' | 'small' | 'big' | 'last'
export type ShareMove = { share: Share } | { no: ShareReason }

export const pileOf = (share: Share) => share.lots.filter((l) => l.state === 'pile' && l.place === share.place)
export const quotient = ({ total, friends }: Sharing) => Math.floor(total / friends)
export const remainder = ({ total, friends }: Sharing) => total % friends
/** Nothing is written before the first digit of the answer. */
export const leading = (share: Share) => !Object.keys(share.digits).length

export function startShare(sharing: Sharing): Share {
  const digits = [...String(sharing.total)].map(Number)
  const lots: Lot[] = []
  digits.forEach((digit, i) => {
    for (let slot = 0; slot < digit; slot++) lots.push({ id: lots.length, place: digits.length - 1 - i, state: 'pile', slot })
  })
  return { sharing, lots, place: digits.length - 1, written: false, digits: {} }
}

const inPile = (lots: Lot[], place: number) => {
  let slot = 0
  return lots.map((l): Lot => (l.state === 'pile' && l.place === place ? { ...l, slot: slot++ } : l))
}

/** Gives every friend the same number from the pile. */
export function give(share: Share, each: number): ShareMove {
  if (share.written) return { no: 'open' }
  const pile = pileOf(share)
  const { friends } = share.sharing
  const right = Math.floor(pile.length / friends)
  if (right === 0 && leading(share)) return { no: 'open' }
  if (each !== right) return { no: each < right ? 'small' : 'big' }
  const going = new Map(pile.slice(0, right * friends).map((l, i) => [l.id, i]))
  const already = share.lots.filter((l) => l.state === 'given' && l.friend === 0).length
  const lots = share.lots.map((l): Lot => {
    const turn = going.get(l.id)
    return turn === undefined ? l : { ...l, state: 'given', friend: turn % friends, slot: already + Math.floor(turn / friends) }
  })
  const done = share.place === 0
  const next: Share = { ...share, lots: inPile(lots, share.place), written: true, digits: { ...share.digits, [share.place]: each } }
  if (done) return { share: { ...next, place: -1 } }
  // With nothing left over, the next place comes up by itself.
  return { share: pileOf(next).length ? next : { ...next, place: share.place - 1, written: false } }
}

/** Opens what cannot be shared into ten times as many of the next place. */
export function openPile(share: Share): ShareMove {
  if (share.place <= 0) return { no: 'last' }
  const pile = pileOf(share)
  if (!share.written && !(leading(share) && pile.length < share.sharing.friends)) return { no: 'write' }
  const place = share.place - 1
  const lots: Lot[] = share.lots.map((l) => (pile.includes(l) ? { ...l, state: 'opened' } : l))
  for (let i = 0; i < pile.length * 10; i++) lots.push({ id: lots.length, place, state: 'pile', slot: 0, fresh: true })
  return { share: { ...share, lots: inPile(lots, place), place, written: false } }
}

/** The lines under the number in long division: what was given away, and what was left with the next digit brought down. */
export function linesOf(share: Share): { text: string; place: number; line: boolean }[] {
  const { total, friends } = share.sharing
  const lines: { text: string; place: number; line: boolean }[] = []
  let left = 0
  let begun = false
  for (let place = String(total).length - 1; place >= 0; place--) {
    left = left * 10 + (Math.floor(total / 10 ** place) % 10)
    const digit = share.digits[place]
    if (digit === undefined) {
      if (begun && place === share.place) lines.push({ text: String(left), place, line: false })
      if (begun) break
      continue
    }
    if (begun) lines.push({ text: String(left), place, line: false })
    begun = true
    lines.push({ text: String(digit * friends), place, line: true })
    left -= digit * friends
    if (place === 0) lines.push({ text: String(left), place, line: false })
  }
  return lines
}
