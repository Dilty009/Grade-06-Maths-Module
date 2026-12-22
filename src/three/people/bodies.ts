import * as THREE from 'three'
import { itemsOf, lookOf, type Character, type Look } from '../../wardrobe'
import { ball, box, orb, rod, sculpt, type Part } from '../sculpt'
import { backOf, glassesOf, hairOf, hatOf, holdOf, wristOf, mirrored, outfitOf, plaitOf, turned, type Outfit } from './clothes'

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
}

const SKIN = '#c98d5f', BLUSH = '#e58a70', HAIR = '#221a1c', WHITE = '#fffdf7', GOLD = '#ffc93c'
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

function teacher(): Body {
  const SARI = '#0f8f83', EDGE = GOLD, BLOUSE = '#c2417c'
  return {
    hip: { x: 0.12, y: 0.55 }, shoulder: { x: 0.265, y: 1.66 }, neck: 2.12, arm: 0.37, eyes: { x: 0.135, y: 0.0, z: 0.325, size: 0.82 }, mouth: [0, -0.15, 0.325],
    ...arms({ sleeve: BLOUSE }, 0.37, SKIN, 0.075),
    torso: sculpt([
      { shape: turned([[0.36, 0.05], [0.37, 0.09], [0.31, 0.6], [0.3, 0.95], [0.23, 1.2]]), colour: SARI },
      { shape: turned([[0.375, 0.05], [0.373, 0.15]]), colour: EDGE },
      { shape: turned([[0.225, 1.18], [0.25, 1.45], [0.23, 1.65], [0.09, 1.76]]), colour: BLOUSE },
      // The sari crosses from the waist to the left shoulder and falls behind.
      { shape: turned([[0.27, 1.26], [0.285, 1.52]]), colour: SARI, turn: [0, 0, 0.5], at: [0.66, 0.13, 0.0] },
      { shape: turned([[0.29, 1.25], [0.292, 1.28]]), colour: EDGE, turn: [0, 0, 0.5], at: [0.66, 0.13, 0.0] },
      { shape: turned([[0.29, 1.5], [0.29, 1.53]]), colour: EDGE, turn: [0, 0, 0.5], at: [0.66, 0.13, 0.0] },
      { shape: box, colour: SARI, at: [0.2, 1.2, -0.27], turn: [0.1, 0, 0], size: [0.22, 0.95, 0.04] },
      { shape: box, colour: EDGE, at: [0.2, 0.74, -0.32], turn: [0.1, 0, 0], size: [0.225, 0.07, 0.045] },
      // Pleats at the front.
      ...[-0.09, -0.03, 0.03, 0.09].map((x): Part => ({ shape: box, colour: '#0b7a70', at: [x, 0.58, 0.268], turn: [-0.06, 0, 0], size: [0.018, 0.95, 0.02] })),
      ...mirrored((s) => [{ shape: ball, colour: '#7a4a2a', at: [s * 0.13, 0.04, 0.24], size: [0.09, 0.05, 0.13] }]),
      { shape: rod, colour: SKIN, at: [0, 1.76, 0], size: [0.085, 0.16, 0.085] },
      { shape: new THREE.TorusGeometry(0.11, 0.014, 6, 24), colour: EDGE, at: [0, 1.7, 0.03], turn: [1.2, 0, 0] },
    ]),
    head: sculpt([
      { shape: orb, colour: SKIN, size: [0.36, 0.38, 0.35] },
      { shape: orb, colour: HAIR, at: [0, 0.07, -0.06], size: [0.385, 0.385, 0.365] },
      { shape: orb, colour: HAIR, at: [0, 0.02, -0.44], size: [0.2, 0.2, 0.17] },
      { shape: ball, colour: '#fff3d6', at: [0.12, 0.13, -0.52], size: 0.06 }, { shape: ball, colour: '#fff3d6', at: [-0.02, 0.19, -0.54], size: 0.06 },
      { shape: ball, colour: '#b5784c', at: [0, -0.06, 0.35], size: [0.036, 0.034, 0.034] },
      ...mirrored((s): Part[] => [
        { shape: orb, colour: HAIR, at: [s * 0.15, 0.24, 0.19], turn: [0.5, s * 0.5, s * -0.6], size: [0.2, 0.1, 0.1] },
        { shape: ball, colour: BLUSH, at: [s * 0.21, -0.11, 0.27], turn: [0, s * 0.65, 0], size: [0.055, 0.04, 0.025] },
        { shape: ball, colour: HAIR, at: [s * 0.135, 0.115, 0.325], turn: [0, s * 0.35, s * -0.12], size: [0.06, 0.013, 0.016] },
        { shape: ball, colour: SKIN, at: [s * 0.355, -0.04, 0], size: [0.05, 0.08, 0.05] },
        { shape: ball, colour: EDGE, at: [s * 0.375, -0.13, 0.02], size: 0.032 },
        { shape: new THREE.TorusGeometry(0.1, 0.011, 6, 24), colour: '#5a3a28', at: [s * 0.135, 0, 0.345], turn: [0, s * 0.25, 0] },
      ]),
      { shape: box, colour: '#5a3a28', at: [0, 0.01, 0.365], size: [0.07, 0.014, 0.014] },
    ]),
    // Hidden under the sari.
    leg: sculpt([{ shape: rod, colour: SARI, at: [0, -0.1, 0], size: [0.05, 0.1, 0.05] }]),
  }
}

const made = new Map<string, Body>()
/** Builds a figure the first time it is seen, and lets go of old ones, as a child trying on clothes makes many. */
export function bodyOf(who: Character | 'teacher'): Body {
  const look = who === 'teacher' ? null : lookOf(who)
  const key = look ? Object.values({ ...look, friend: '' }).join() : 'teacher'
  let body = made.get(key)
  if (body) made.delete(key)
  else body = look ? child(look) : teacher()
  made.set(key, body)
  if (made.size > 16) {
    const [oldest, { torso, head, leg, upperArm, lowerArm, plait, hold, wrist }] = made.entries().next().value!
    made.delete(oldest)
    // Safe even while in use: three.js uploads a shape again when it is drawn again.
    for (const shape of [torso, head, leg, upperArm, lowerArm, plait?.shape, hold, wrist]) shape?.dispose()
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
