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

const SKIN = '#c98d5f', HAIR = '#221a1c', WHITE = '#fffdf7'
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

/** Part of a round shell, from the crown (0) down to the chin (1). Sideways, 0 is the figure's right ear, 0.5 the front and 1 the left ear. */
const shell = (from: number, to: number, start = 0, end = 2) => new THREE.SphereGeometry(1, 36, 18, start * Math.PI, (end - start) * Math.PI, from * Math.PI, (to - from) * Math.PI)

/** From ear to ear: narrow before the ears, and below the mouth in front. */
const beard = (() => {
  const shape = new THREE.PlaneGeometry(1, 1, 64, 16)
  const spots = shape.getAttribute('position')
  for (let i = 0; i < spots.count; i++) {
    const across = spots.getX(i) + 0.5
    const top = 0.44 + 0.275 * THREE.MathUtils.smoothstep(Math.min(across, 1 - across), 0.04, 0.24)
    const phi = (across * 1.1 - 0.05) * Math.PI
    const theta = (top + (0.5 - spots.getY(i)) * (1 - top)) * Math.PI
    spots.setXYZ(i, -Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta))
  }
  // On a round shell the way out is the place itself.
  shape.setAttribute('normal', spots.clone())
  return shape
})()

/** The teacher of The Maths Class: black shirt with rolled sleeves, light trousers, a short beard and a watch. */
function teacher(): Body {
  const SHIRT = '#3b3f50', SEAM = '#626980', TROUSERS = '#d9cdb8', BLACK = '#17181d', STEEL = '#c9cfd6', BEARD = '#33231f', FADE = '#5b4034'
  // The black of the shirt is a little light, or it would be lost against the night sky of the prize-giving.
  const arm = 0.37
  return {
    hip: { x: 0.125, y: 0.92 }, shoulder: { x: 0.315, y: 1.6 }, neck: 2.12, arm, eyes: { x: 0.135, y: 0.0, z: 0.325, size: 0.82 }, mouth: [0, -0.15, 0.335],
    upperArm: sculpt([
      { shape: ball, colour: SHIRT, at: [0, -0.035, 0], size: [0.118, 0.11, 0.118] },
      { shape: rod, colour: SHIRT, at: [0, -arm * 0.55, 0], size: [0.108, arm * 0.9, 0.108] },
      { shape: ball, colour: SHIRT, at: [0, -arm, 0], size: 0.106 },
    ]),
    lowerArm: sculpt([
      { shape: rod, colour: SEAM, at: [0, -0.08, 0], size: [0.112, 0.1, 0.112] },
      { shape: rod, colour: SKIN, at: [0, -arm * 0.55, 0], size: [0.075, arm * 0.8, 0.075] },
      { shape: ball, colour: SKIN, at: [0, -arm - 0.02, 0.01], size: [0.098, 0.108, 0.088] },
      { shape: ball, colour: SKIN, at: [0, -arm + 0.02, 0.085], size: [0.037, 0.057, 0.037] },
    ]),
    // The watch, with its face on the outside of the left arm.
    hold: sculpt([
      { shape: rod, colour: BLACK, at: [0, -0.275, 0], size: [0.085, 0.05, 0.085] },
      { shape: box, colour: STEEL, at: [0.065, -0.275, 0.055], turn: [0, -0.7, 0], size: [0.03, 0.095, 0.085] },
      { shape: box, colour: BLACK, at: [0.073, -0.275, 0.062], turn: [0, -0.7, 0], size: [0.03, 0.078, 0.068] },
    ]),
    torso: sculpt([
      { shape: turned([[0.001, 0.8], [0.25, 0.82], [0.285, 0.9], [0.28, 0.99]]), colour: TROUSERS },
      { shape: turned([[0.292, 0.97], [0.292, 1.03]]), colour: BLACK },
      { shape: box, colour: STEEL, at: [0, 1, 0.247], size: [0.1, 0.075, 0.02] }, { shape: box, colour: BLACK, at: [0, 1, 0.252], size: [0.065, 0.042, 0.02] },
      { shape: turned([[0.28, 1.02], [0.3, 1.12], [0.335, 1.42], [0.32, 1.58], [0.23, 1.7], [0.09, 1.76]]), colour: SHIRT },
      { shape: box, colour: SEAM, at: [0, 1.31, 0.257], turn: [0.09, 0, 0], size: [0.055, 0.52, 0.02] },
      ...[1.12, 1.26, 1.4, 1.52].map((y): Part => ({ shape: ball, colour: STEEL, at: [0, y, 0.251 + (y - 1.12) * 0.088], size: [0.014, 0.014, 0.012] })),
      { shape: rod, colour: SKIN, at: [0, 1.76, 0], size: [0.1, 0.18, 0.1] },
      { shape: ball, colour: SKIN, at: [0, 1.67, 0.15], size: [0.06, 0.08, 0.06] },
      ...mirrored((s) => [{ shape: box, colour: SEAM, at: [s * 0.09, 1.7, 0.17], turn: [-0.75, s * 0.35, s * 0.6], size: [0.09, 0.17, 0.025] }]),
    ]),
    head: sculpt([
      { shape: orb, colour: SKIN, size: [0.355, 0.38, 0.35] },
      // Short at the sides and full on top.
      { shape: shell(0.2, 0.62, -0.95, -0.05), colour: HAIR, size: [0.375, 0.4, 0.372] },
      { shape: shell(0.2, 0.46, -0.08, 0.17), colour: FADE, size: [0.366, 0.39, 0.362] }, { shape: shell(0.2, 0.46, 0.83, 1.08), colour: FADE, size: [0.366, 0.39, 0.362] },
      { shape: shell(0, 0.33), colour: HAIR, size: [0.39, 0.42, 0.385] },
      ...([[-0.2, 0.3, 0.17, 0.14], [-0.07, 0.35, 0.22, 0.15], [0.08, 0.36, 0.21, 0.15], [0.21, 0.31, 0.15, 0.14], [0, 0.37, 0, 0.2], [-0.16, 0.33, -0.08, 0.17], [0.17, 0.34, -0.08, 0.17]] as const)
        .map(([x, y, z, r]): Part => ({ shape: ball, colour: HAIR, at: [x, y, z], turn: [0.2, 0, -0.25], size: [r, r * 0.62, r] })),
      // The beard runs from ear to ear below the mouth.
      { shape: beard, colour: BEARD, size: [0.366, 0.394, 0.363] },
      { shape: ball, colour: '#b5784c', at: [0, -0.05, 0.35], size: [0.042, 0.038, 0.038] },
      ...mirrored((s): Part[] => [
        { shape: ball, colour: BEARD, at: [s * 0.045, -0.106, 0.337], turn: [0, s * 0.2, s * -0.22], size: [0.055, 0.012, 0.016] },
        { shape: ball, colour: HAIR, at: [s * 0.135, 0.118, 0.322], turn: [0, s * 0.35, s * -0.1], size: [0.074, 0.02, 0.02] },
        { shape: ball, colour: SKIN, at: [s * 0.355, -0.03, 0], size: [0.05, 0.08, 0.05] },
      ]),
    ]),
    leg: sculpt([
      { shape: rod, colour: TROUSERS, at: [0, -0.4, 0], size: [0.13, 0.86, 0.135] },
      { shape: ball, colour: BLACK, at: [0, -0.86, 0.06], size: [0.115, 0.075, 0.2] },
      { shape: rod, colour: BLACK, at: [0, -0.905, 0.06], size: [0.112, 0.025, 0.19] },
    ]),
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
