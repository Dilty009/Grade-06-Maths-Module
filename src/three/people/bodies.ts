import * as THREE from 'three'
import { ball, box, orb, rod, sculpt, type Part } from '../sculpt'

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
  /** Plaits that swing, hung from the head. */
  plait?: { at: Triple; shape: THREE.BufferGeometry }
}

const SKIN = '#c98d5f', BLUSH = '#e58a70', HAIR = '#221a1c', WHITE = '#fffdf7', NAVY = '#27488f', RED = '#e0403f', GOLD = '#ffc93c'

/** A turned shape, such as a skirt, from its outline of [radius, height] points. */
const turned = (outline: [number, number][], flat = 0.82) => {
  const shape = new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), 32)
  shape.scale(1, 1, flat)
  shape.computeVertexNormals()
  return shape
}
const mirrored = (make: (side: 1 | -1) => Part[]) => [...make(1), ...make(-1)]

const childHead = (hair: Part[]) => sculpt([
  { shape: orb, colour: SKIN, size: [0.47, 0.45, 0.43] },
  { shape: ball, colour: SKIN, at: [0, -0.42, -0.02], size: [0.12, 0.14, 0.12] },
  { shape: ball, colour: '#b5784c', at: [0, -0.075, 0.43], size: [0.045, 0.035, 0.035] },
  ...mirrored((s) => [
    { shape: ball, colour: SKIN, at: [s * 0.465, -0.05, 0], size: [0.07, 0.1, 0.06] },
    { shape: ball, colour: BLUSH, at: [s * 0.27, -0.13, 0.335], turn: [0, s * 0.65, 0], size: [0.075, 0.05, 0.03] },
    { shape: ball, colour: HAIR, at: [s * 0.17, 0.135, 0.395], turn: [0, s * 0.35, s * -0.12], size: [0.075, 0.017, 0.02] },
  ]),
  ...hair,
])

const arms = (sleeve: string, arm: number, thick = 0.082) => ({
  upperArm: sculpt([
    { shape: ball, colour: sleeve, at: [0, -0.02, 0], size: [0.125, 0.12, 0.12] },
    { shape: rod, colour: sleeve, at: [0, -0.1, 0], size: [0.118, 0.17, 0.112] },
    { shape: rod, colour: SKIN, at: [0, -arm * 0.6, 0], size: [thick, arm * 0.8, thick] },
    { shape: ball, colour: SKIN, at: [0, -arm, 0], size: thick },
  ]),
  lowerArm: sculpt([
    { shape: rod, colour: SKIN, at: [0, -arm * 0.45, 0], size: [thick * 0.92, arm * 0.9, thick * 0.92] },
    { shape: ball, colour: SKIN, at: [0, -arm - 0.02, 0.01], size: [0.095, 0.105, 0.085] },
    { shape: ball, colour: SKIN, at: [0, -arm + 0.02, 0.085], size: [0.035, 0.055, 0.035] },
  ]),
})

const leg = (extra: Part[]) => sculpt([
  { shape: rod, colour: SKIN, at: [0, -0.2, 0], size: [0.095, 0.4, 0.095] },
  { shape: rod, colour: WHITE, at: [0, -0.39, 0], size: [0.1, 0.13, 0.1] },
  { shape: ball, colour: '#23262e', at: [0, -0.475, 0.05], size: [0.125, 0.085, 0.19] },
  ...extra,
])

/** Straps and a bag, bright against the white uniform. */
const bag = (colour: string, dark: string): Part[] => [
  { shape: ball, colour, at: [0, 0.8, -0.31], size: [0.27, 0.32, 0.17] },
  { shape: ball, colour: dark, at: [0, 0.68, -0.42], size: [0.17, 0.14, 0.09] },
  ...mirrored((s) => [
    { shape: box, colour, at: [s * 0.17, 0.92, 0.185], turn: [-0.28, 0, 0], size: [0.065, 0.28, 0.03] },
    { shape: box, colour, at: [s * 0.17, 1.07, 0.02], turn: [1.35, 0, 0], size: [0.065, 0.3, 0.03] },
  ]),
]
const tie: Part[] = [
  { shape: ball, colour: RED, at: [0, 1.02, 0.2], size: [0.045, 0.035, 0.035] },
  { shape: box, colour: RED, at: [0, 0.88, 0.235], turn: [-0.16, 0, 0], size: [0.07, 0.25, 0.02] },
  ...mirrored((s) => [{ shape: box, colour: WHITE, at: [s * 0.09, 1.045, 0.165], turn: [0.5, s * 0.35, s * 0.5], size: [0.15, 0.03, 0.09] }]),
]

const joints = { shoulder: { x: 0.265, y: 1.0 }, neck: 1.5, arm: 0.27, eyes: { x: 0.17, y: 0.0, z: 0.405, size: 1 }, mouth: [0, -0.17, 0.4] as Triple }

function girl(): Body {
  const plait = sculpt([
    { shape: ball, colour: RED, at: [0, 0, 0.03], size: 0.06 },
    ...mirrored((s) => [{ shape: ball, colour: RED, at: [s * 0.09, 0.01, 0.04], turn: [0, 0, s * 0.4], size: [0.085, 0.055, 0.035] }]),
    ...[0, 1, 2, 3].map((i): Part => ({ shape: ball, colour: i % 2 ? '#332628' : HAIR, at: [0, -0.1 - i * 0.115, 0], size: 0.095 - i * 0.009 })),
    ...mirrored((s) => [{ shape: ball, colour: RED, at: [s * 0.055, -0.52, 0.02], turn: [0, 0, s * 0.4], size: [0.06, 0.04, 0.03] }]),
    { shape: ball, colour: HAIR, at: [0, -0.58, 0], size: [0.05, 0.08, 0.05] },
  ])
  return {
    ...joints, ...arms(WHITE, joints.arm), hip: { x: 0.12, y: 0.55 },
    torso: sculpt([
      { shape: turned([[0.46, 0.33], [0.45, 0.36], [0.33, 0.55], [0.24, 0.72], [0.25, 0.9], [0.22, 1.03], [0.1, 1.09]]), colour: WHITE },
      { shape: turned([[0.262, 0.67], [0.262, 0.74]]), colour: NAVY },
      // Pleats.
      ...Array.from({ length: 12 }, (_, i): Part => {
        const a = (i / 12) * Math.PI * 2
        return { shape: box, colour: '#dfe6ee', at: [Math.sin(a) * 0.375, 0.48, Math.cos(a) * 0.31], turn: [-0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)], size: [0.018, 0.27, 0.018] }
      }),
      ...tie, ...bag('#ff8a3c', '#ffb066'),
    ]),
    head: childHead([
      { shape: orb, colour: HAIR, at: [0, 0.075, -0.075], size: [0.495, 0.475, 0.455] },
      ...mirrored((s) => [{ shape: orb, colour: HAIR, at: [s * 0.2, 0.31, 0.24], turn: [0.5, s * 0.5, s * -0.5], size: [0.25, 0.13, 0.13] }]),
    ]),
    leg: leg([]),
    plait: { at: [0.455, -0.1, -0.12], shape: plait },
  }
}

function boy(): Body {
  return {
    ...joints, ...arms(WHITE, joints.arm), hip: { x: 0.125, y: 0.55 },
    torso: sculpt([
      { shape: turned([[0.01, 0.5], [0.24, 0.52], [0.27, 0.62], [0.265, 0.68]]), colour: NAVY },
      { shape: turned([[0.272, 0.66], [0.272, 0.71]]), colour: '#3a2a22' },
      { shape: box, colour: GOLD, at: [0, 0.685, 0.225], size: [0.07, 0.05, 0.02] },
      { shape: turned([[0.262, 0.7], [0.27, 0.85], [0.23, 1.02], [0.1, 1.09]]), colour: WHITE },
      { shape: box, colour: '#dfe6ee', at: [0.13, 0.83, 0.195], turn: [-0.05, 0.45, 0], size: [0.09, 0.09, 0.02] },
      ...tie, ...bag('#19a7b8', '#6bd3dc'),
    ]),
    head: childHead([
      { shape: orb, colour: HAIR, at: [0, 0.095, -0.065], size: [0.49, 0.455, 0.445] },
      ...[-0.27, -0.13, 0.02, 0.16, 0.29].map((x, i): Part => ({
        shape: orb, colour: HAIR, at: [x, 0.325 - Math.abs(x) * 0.25, 0.315 - Math.abs(x) * 0.3], turn: [0.75, x, -0.55 - i * 0.06], size: [0.085, 0.16, 0.085],
      })),
      { shape: orb, colour: HAIR, at: [0.05, 0.53, 0.02], turn: [0.3, 0, -0.6], size: [0.06, 0.13, 0.06] },
    ]),
    leg: leg([{ shape: rod, colour: NAVY, at: [0, -0.06, 0], size: [0.135, 0.2, 0.135] }]),
  }
}

function teacher(): Body {
  const SARI = '#0f8f83', EDGE = GOLD, BLOUSE = '#c2417c'
  return {
    hip: { x: 0.12, y: 0.55 }, shoulder: { x: 0.265, y: 1.66 }, neck: 2.12, arm: 0.37, eyes: { x: 0.135, y: 0.0, z: 0.325, size: 0.82 }, mouth: [0, -0.15, 0.325],
    ...arms(BLOUSE, 0.37, 0.075),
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

const MAKE = { girl, boy, teacher }
const made: Partial<Record<keyof typeof MAKE, Body>> = {}
export const bodyOf = (who: keyof typeof MAKE) => (made[who] ??= MAKE[who]())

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
