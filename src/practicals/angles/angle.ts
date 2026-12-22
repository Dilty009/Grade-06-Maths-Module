import { L } from '../../lang'
/** A place on the table: x to the right, z towards the child. */
export type Spot = [number, number]

export type Kind = 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex'
/** Names, and the colours in which the pupils' textbook has each kind painted (p. 87). */
export const KINDS: Record<Kind, { name: string; colour: string }> = {
  acute: { name: L('සුළු කෝණය', 'acute angle'), colour: '#2f73d0' },
  right: { name: L('ඍජු කෝණය', 'right angle'), colour: '#e2332b' },
  obtuse: { name: L('මහා කෝණය', 'obtuse angle'), colour: '#2f9e4f' },
  straight: { name: L('සරල කෝණය', 'straight angle'), colour: '#2b3440' },
  reflex: { name: L('පරාවර්ත කෝණය', 'reflex angle'), colour: '#8a4fb5' },
}
export const KIND_LIST = Object.keys(KINDS) as Kind[]
export const kindNamed = (name: string) => KIND_LIST.find((k) => KINDS[k].name === name)!

/** Degrees run anticlockwise from the right, as seen from above. */
export const direction = (deg: number): Spot => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)]
export const along = ([x, z]: Spot, deg: number, length: number): Spot => {
  const [dx, dz] = direction(deg)
  return [x + dx * length, z + dz * length]
}
export const turnOf = (deg: number) => ((deg % 360) + 360) % 360
export const bearing = (from: Spot, to: Spot) => turnOf((Math.atan2(from[1] - to[1], to[0] - from[0]) * 180) / Math.PI)
export const distance = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** An angle that opens anticlockwise from one arm. */
export interface Opening { from: number; sweep: number }
/** The angle at a corner that is not more than a straight one. */
export function inner(corner: Spot, a: Spot, b: Spot): Opening {
  const [p, q] = [bearing(corner, a), bearing(corner, b)]
  const sweep = turnOf(q - p)
  return sweep <= 180.001 ? { from: p, sweep } : { from: q, sweep: 360 - sweep }
}
export const outer = ({ from, sweep }: Opening): Opening => ({ from: turnOf(from + sweep), sweep: 360 - sweep })

export function kindOf(sweep: number): Kind {
  if (Math.abs(sweep - 90) < 0.6) return 'right'
  if (Math.abs(sweep - 180) < 0.6) return 'straight'
  return sweep < 90 ? 'acute' : sweep < 180 ? 'obtuse' : 'reflex'
}

/** An angle written with three capital letters and a hat on the corner. */
export const hat = ([a, corner, b]: string) => `${a}${corner}\u0302${b}`
