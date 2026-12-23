import * as THREE from 'three'
import { itemsOf, lookOf, type Character, type Look } from '../../wardrobe'
import { ball, box, orb, rod, sculpt } from '../sculpt'
import { backOf, glassesOf, hairOf, hatOf, holdOf, wristOf, mirrored, outfitOf, plaitOf, type Outfit } from './clothes'
import { teacher } from './teacher'

type Triple = [number, number, number]

/** The pieces of a figure and where they are joined. Its feet are at height 0. */
export interface Body {
  hip: { x: number; y: number }
  shoulder: { x: number; y: number }
  neck: number
  /** Length of the upper arm, and of the lower arm. */
  arm: number
  eyes: { x: number; y: number; z: number; size: number }
  mouth: Triple
  torso: THREE.BufferGeometry
  head: THREE.BufferGeometry
  leg: THREE.BufferGeometry
  upperArm: THREE.BufferGeometry
  lowerArm: THREE.BufferGeometry
  /** On the lower arms: something held in the left hand, and something round the right wrist. */
  hold?: THREE.BufferGeometry
  wrist?: THREE.BufferGeometry
  /** Plaits that swing, hung from the head. */
  plait?: { at: Triple; shape: THREE.BufferGeometry }
  /** Beads sewn on the clothes, and the places where they flare up. */
  beads?: Record<'torso' | 'leg' | 'upperArm' | 'lowerArm' | 'glints', THREE.BufferGeometry>
}
/** The teacher in the red suit, or in the beaded one for the crowning. */
export type Teacher = 'teacher' | 'teacher-gala'

const HAIR = '#221a1c', WHITE = '#fffdf7'
const deeper = (skin: string) => `#${new THREE.Color(skin).multiplyScalar(0.82).getHexString()}`
const blushOn = (skin: string) => `#${new THREE.Color(skin).lerp(new THREE.Color('#ff7a6a'), 0.5).getHexString()}`

const childHead = (look: Look) => sculpt([
  { shape: orb, colour: look.skin, size: [0.47, 0.45, 0.43] },
  { shape: ball, colour: look.skin, at: [0, -0.42, -0.02], size: [0.12, 0.14, 0.12] },
  { shape: ball, colour: deeper(look.skin), at: [0, -0.075, 0.43], size: [0.045, 0.035, 0.035] },
  ...mirrored((s) => [
    { shape: ball, colour: look.skin, at: [s * 0.465, -0.05, 0], size: [0.07, 0.1, 0.06] },
    { shape: ball, colour: blushOn(look.skin), at: [s * 0.27, -0.13, 0.335], turn: [0, s * 0.65, 0], size: [0.075, 0.05, 0.03] },
    { shape: ball, colour: HAIR, at: [s * 0.17, 0.135, 0.395], turn: [0, s * 0.35, s * -0.12], size: [0.075, 0.017, 0.02] },
  ]),
  ...hairOf(look), ...hatOf(look), ...glassesOf(look),
])

const arms = ({ sleeve, long, glove }: Pick<Outfit, 'sleeve' | 'long' | 'glove'>, arm: number, skin: string, thick = 0.082) => {
  const [cloth, wide] = long ? [sleeve, thick * 1.22] : [skin, thick]
  const hand = glove ?? skin
  return {
    upperArm: sculpt([
      { shape: ball, colour: sleeve, at: [0, -0.02, 0], size: [0.125, 0.12, 0.12] },
      { shape: rod, colour: sleeve, at: [0, -0.1, 0], size: [0.118, 0.17, 0.112] },
      { shape: rod, colour: cloth, at: [0, -arm * 0.6, 0], size: [wide, arm * 0.8, wide] },
      { shape: ball, colour: cloth, at: [0, -arm, 0], size: wide },
    ]),
    lowerArm: sculpt([
      { shape: rod, colour: cloth, at: [0, -arm * 0.45, 0], size: [wide * 0.92, arm * 0.9, wide * 0.92] },
      { shape: ball, colour: hand, at: [0, -arm - 0.02, 0.01], size: [0.095, 0.105, 0.085] },
      { shape: ball, colour: hand, at: [0, -arm + 0.02, 0.085], size: [0.035, 0.055, 0.035] },
    ]),
  }
}

const leg = (skin: string, shoe: string, { trousers, full }: Outfit) => sculpt([
  { shape: rod, colour: trousers && full ? trousers : skin, at: [0, -0.2, 0], size: trousers && full ? [0.125, 0.42, 0.125] : [0.095, 0.4, 0.095] },
  { shape: rod, colour: WHITE, at: [0, -0.39, 0], size: [0.1, 0.13, 0.1] },
  { shape: ball, colour: shoe, at: [0, -0.475, 0.05], size: [0.125, 0.085, 0.19] },
  { shape: rod, colour: shoe === '#23262e' ? shoe : '#fffdf7', at: [0, -0.532, 0.05], size: [0.12, 0.025, 0.18] },
  ...(trousers ? [{ shape: rod, colour: trousers, at: [0, -0.06, 0] as Triple, size: [0.135, 0.2, 0.135] as Triple }] : []),
])

function child(look: Look): Body {
  const outfit = outfitOf(look)
  return {
    shoulder: { x: 0.265, y: 1.0 }, neck: 1.5, arm: 0.27, eyes: { x: 0.17, y: 0.0, z: 0.405, size: 1 }, mouth: [0, -0.17, 0.4], hip: { x: 0.122, y: 0.55 },
    ...arms(outfit, 0.27, look.skin),
    torso: sculpt([...outfit.torso, ...backOf(look)]),
    head: childHead(look),
    leg: leg(look.skin, itemsOf('shoes').find((i) => i.id === look.shoes)!.icon, outfit),
    hold: look.hold === 'none' ? undefined : sculpt(holdOf(look)), wrist: look.wrist === 'none' ? undefined : sculpt(wristOf(look)),
    plait: look.hair === 'plaits' ? { at: [0.455, -0.1, -0.12], shape: sculpt(plaitOf(look.tint)) } : undefined,
  }
}

const made = new Map<string, Body>()
/** Builds a figure the first time it is seen, and lets go of old ones, as a child trying on clothes makes many. */
export function bodyOf(who: Character | Teacher): Body {
  const suit = who === 'teacher' ? 'red' : who === 'teacher-gala' ? 'gala' : null
  const look = typeof who === 'string' ? null : lookOf(who)
  const key = look ? Object.values({ ...look, friend: '' }).join() : `teacher ${suit}`
  let body = made.get(key)
  if (body) made.delete(key)
  else body = look ? child(look) : teacher(suit ?? 'red')
  made.set(key, body)
  if (made.size > 16) {
    const [oldest, { torso, head, leg, upperArm, lowerArm, plait, hold, wrist, beads }] = made.entries().next().value!
    made.delete(oldest)
    // Safe even while in use: three.js uploads a shape again when it is drawn again.
    for (const shape of [torso, head, leg, upperArm, lowerArm, plait?.shape, hold, wrist, ...Object.values(beads ?? {})]) shape?.dispose()
  }
  return body
}

export const eyeShape = sculpt([
  { shape: ball, colour: '#1b1416', size: [0.062, 0.085, 0.035] },
  { shape: ball, colour: '#ffffff', at: [0.02, 0.032, 0.028], size: 0.023 },
  { shape: ball, colour: '#ffffff', at: [-0.018, -0.03, 0.03], size: 0.011 },
])
export const smileShape = sculpt([{ shape: new THREE.TorusGeometry(0.085, 0.015, 6, 18, Math.PI * 0.8), colour: '#7a2a24', at: [0, 0.075, 0.01], turn: [0.15, 0, Math.PI * 1.1] }])
export const laughShape = sculpt([
  { shape: new THREE.CircleGeometry(0.105, 20, Math.PI, Math.PI), colour: '#7a1f22', at: [0, 0.045, 0.035], turn: [0.2, 0, 0] },
  { shape: new THREE.CircleGeometry(0.055, 14, 0, Math.PI), colour: '#ff7d7d', at: [0, -0.05, 0.03], turn: [0.2, 0, 0] },
  { shape: box, colour: '#ffffff', at: [0, 0.033, 0.036], turn: [0.2, 0, 0], size: [0.15, 0.022, 0.004] },
])
