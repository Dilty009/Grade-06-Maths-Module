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
/** A spot on the island of a gate: so far forward on the way through the door, and so far to the side that faces the viewer. */
export function atGate(gate: Place, forward: number, side = 0) {
  const a = gate.through, s = Math.sign(a) || 1
  return new THREE.Vector3(gate.x + Math.sin(a) * forward + s * Math.cos(a) * side, 0, gate.z - Math.cos(a) * forward + s * Math.sin(a) * side)
}
/** How far forward the door is. In front of it there is room for the end of the bridge and for the child. */
export const DOORWAY = 0.5
/** Where the child stands on an island, seen from its middle. */
export const standing = (place: Place) => (place.gate ? atGate(place, -0.35, 0.72).sub(new THREE.Vector3(place.x, 0, place.z)).toArray() : STANDING)

/** The child's way over the bridge, from standing place to standing place. */
export function footpath(from: Place, to: Place) {
  const span = spanOf(from, to)
  const angle = Math.atan2(to.z - from.z, to.x - from.x)
  return new THREE.CatmullRomCurve3([
    ...round(from, angle), ...[0.02, 0.25, 0.5, 0.75, 0.98].map((t) => { const p = span.at(t); p.y += TREAD; return p }), ...(to.gate ? [atGate(to, -1.05, 0.3), atGate(to, -0.35, 0.72)] : round(to, angle + Math.PI).reverse()),
  ], false, 'centripetal')
}

/**
 * Seconds from the win to the boat. The doors swing open and a great light pours out, the child walks into it until all is white
 * (`white`), and comes out on the other side (`shore`), where the boat waits. From there: the jump, sitting in the boat, the map of the world.
 */
export const DEPART = { open: 1.3, walk: 2.7, white: 4.35, shore: 4.95, jump: 1.6, aboard: 2.3, end: 3.3 }
/** Up to the door and into the light. */
export const approach = (gate: Place) => new THREE.CatmullRomCurve3([atGate(gate, -0.35, 0.72), atGate(gate, -0.3, 0.3), atGate(gate, 0), atGate(gate, DOORWAY + 0.04)], false, 'centripetal')
/** Out of the light, straight on to the beach. */
export const ashore = (gate: Place) => new THREE.LineCurve3(atGate(gate, DOORWAY - 0.2), atGate(gate, gate.radius - 0.2))

/** Behind the gate, straight on, where the boat waits. */
export const berth = (gate: Place): [number, number] => { const p = atGate(gate, gate.radius + 1.75); return [p.x, p.z] }
/** The open water between the boat and the first island of the next country. */
const TALL: [number, number][][] = [
  [[2.6, -8.1], [4.6, -9.4]],
  [[10.4, -23.2], [7.6, -25], [2, -25.2], [-3, -25]],
]
const WIDE: [number, number][][] = [
  [[-1.5, -0.9], [-2.6, -2.6], [-3.4, -5.4]],
  [[11, -9.6], [10, -5], [5.4, -1.9], [2.4, 1.6], [2.7, 6]],
]
/** The way of the boat to the next country. */
export function seaway(places: Place[], from: number, tall: boolean) {
  const first = places.find((p) => p.country === from + 1)!
  const gate = places.find((p) => p.country === from && p.gate)!
  return new THREE.CatmullRomCurve3([berth(gate), ...(tall ? TALL : WIDE)[from], [first.x + 0.4, first.z + first.radius + 1.1] as [number, number]].map(([x, z]) => new THREE.Vector3(x, -1.02, z)), false, 'centripetal')
}

/** A line of dashes on the water round all islands of a country, like a border on a map. */
export function border(places: Place[], room = 1.25, dash = 0.62, gap = 0.42) {
  const points = places.flatMap((p) => Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, r = p.radius + room
    return [p.x + Math.cos(a) * r, p.z + Math.sin(a) * r] as [number, number]
  })).sort((p, q) => p[0] - q[0] || p[1] - q[1])
  // The outer ones of these points, all the way round.
  const half = (all: [number, number][]) => {
    const line: [number, number][] = []
    for (const p of all) {
      while (line.length > 1) {
        const [a, b] = [line[line.length - 2], line[line.length - 1]]
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break
        line.pop()
      }
      line.push(p)
    }
    return line.slice(0, -1)
  }
  const ring = [...half(points), ...half([...points].reverse())]
  const way = new THREE.CurvePath<THREE.Vector3>()
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; way.add(new THREE.LineCurve3(new THREE.Vector3(p[0], 0, p[1]), new THREE.Vector3(q[0], 0, q[1]))) })
  const count = Math.round(way.getLength() / (dash + gap))
  return Array.from({ length: count }, (_, i) => {
    const at = way.getPointAt(i / count), next = way.getPointAt(((i + 0.3) / count) % 1)
    return { at, turn: Math.atan2(at.z - next.z, next.x - at.x), long: (way.getLength() / count) * (dash / (dash + gap)) }
  })
}
