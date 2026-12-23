import * as THREE from 'three'
import type { Place } from './places'

/** Where on an island the child stands. */
export const STANDING: [number, number, number] = [0.45, 0, 0.95]
/** The top of a plank above the line of its bridge. */
export const TREAD = 0.05

/** A wooden bridge in a low bow, from the grass of one island to the grass of the next. */
export function spanOf(from: Place, to: Place) {
  const [dx, dz] = [to.x - from.x, to.z - from.z]
  const whole = Math.hypot(dx, dz), start = from.radius - 0.22
  const length = whole - start - to.radius + 0.22
  const high = Math.min(0.62, length * 0.16)
  /** `t` goes from 0 to 1 over the bridge. */
  const at = (t: number) => {
    const d = (start + t * length) / whole
    return new THREE.Vector3(from.x + dx * d, 4 * high * t * (1 - t), from.z + dz * d)
  }
  return { at, length, turn: Math.atan2(dx, dz), slope: (t: number) => Math.atan((4 * high * (1 - 2 * t)) / length) }
}

/** Round the middle of an island, where its toy stands, from the child's place to the edge at `angle`. */
function round({ x, z, radius }: Place, angle: number) {
  const first = Math.atan2(STANDING[2], STANDING[0]), near = Math.hypot(STANDING[0], STANDING[2])
  const turn = Math.atan2(Math.sin(angle - first), Math.cos(angle - first))
  return [0, 0.25, 0.5, 0.75].map((k) => {
    const r = near + (radius - 0.35 - near) * Math.min(1, k * 2.2), a = first + turn * k
    return new THREE.Vector3(x + Math.cos(a) * r, 0, z + Math.sin(a) * r)
  })
}
/** The child's way over the bridge, from standing place to standing place. */
export function footpath(from: Place, to: Place) {
  const span = spanOf(from, to)
  const angle = Math.atan2(to.z - from.z, to.x - from.x)
  return new THREE.CatmullRomCurve3([
    ...round(from, angle), ...[0.02, 0.25, 0.5, 0.75, 0.98].map((t) => { const p = span.at(t); p.y += TREAD; return p }), ...round(to, angle + Math.PI).reverse(),
  ], false, 'centripetal')
}

/** Seconds: the boat comes, the doors swing open, the child walks through them, jumps, and sits in the boat; then the map of the world comes. */
export const DEPART = { open: 1.2, walk: 2.2, jump: 5.1, aboard: 5.75, end: 6.8 }
/** Through the doors of the gate and round to the beach on its right, seen from the middle of the island. */
export const THROUGH = new THREE.CatmullRomCurve3([[0.45, 0.95], [0.06, 0.72], [0, 0.2], [0, -0.4], [0.12, -1.05], [0.85, -1.2], [1.45, -0.62]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')

/** Beside the gate of a country, where the boat waits. */
export const berth = (gate: Place): [number, number] => [gate.x + gate.radius + 1.75, gate.z - 0.5]
/** The open water between the beach of a gate and the first island of the next country. */
const TALL: [number, number][][] = [
  [[5, -4.5], [7.7, -6], [5.6, -8.8]],
  [[7.6, -18], [7.7, -24], [4.2, -30.4], [-2, -32.2], [-7.6, -30.3], [-9.3, -24.5], [-8.6, -18.8], [-7.4, -16.9]],
]
const WIDE: [number, number][][] = [
  [[1.8, 1.4], [5.2, -1.3], [4.6, -5.7], [1, -7.6]],
  [[11.8, -8.6], [10.2, -4.2], [5.6, -1.9], [2.2, 1.6], [2.6, 6.2]],
]
/** The way of the boat to the next country. */
export function seaway(places: Place[], from: number, tall: boolean) {
  const first = places.find((p) => p.country === from + 1)!
  const gate = places.find((p) => p.country === from && p.gate)!
  return new THREE.CatmullRomCurve3([berth(gate), ...(tall ? TALL : WIDE)[from], [first.x + 0.4, first.z + first.radius + 1.1] as [number, number]].map(([x, z]) => new THREE.Vector3(x, -1.02, z)), false, 'centripetal')
}
