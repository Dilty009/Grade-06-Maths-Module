export interface Sharing { id: string; total: number; friends: number }

// Student book, pp. 37-40: sharing equally, the long way, with one remainder and one two-digit divisor.
export const SHARINGS: Sharing[] = [
  { id: '1', total: 72, friends: 3 },
  { id: '2', total: 85, friends: 5 },
  { id: '3', total: 438, friends: 3 },
  { id: '4', total: 94, friends: 4 },
  { id: '5', total: 168, friends: 12 },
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
