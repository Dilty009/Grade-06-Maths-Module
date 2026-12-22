import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Triple = [number, number, number]
export interface Part {
  shape: THREE.BufferGeometry
  colour: string
  at?: Triple
  turn?: Triple
  size?: Triple | number
}

/** Joins coloured shapes into one geometry, so that a whole tree or boat is a single draw. */
export function sculpt(parts: Part[], fadeTo?: string, fade = 0) {
  const pieces = parts.map(({ shape, colour, at = [0, 0, 0], turn = [0, 0, 0], size = 1 }) => {
    const piece = shape.index ? shape.toNonIndexed() : shape.clone()
    piece.deleteAttribute('uv')
    const scale = typeof size === 'number' ? new THREE.Vector3(size, size, size) : new THREE.Vector3(...size)
    piece.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), scale,
    ))
    const shade = new THREE.Color(colour)
    if (fadeTo) shade.lerp(new THREE.Color(fadeTo), fade)
    const count = piece.getAttribute('position').count
    const colours = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) shade.toArray(colours, i * 3)
    piece.setAttribute('color', new THREE.BufferAttribute(colours, 3))
    return piece
  })
  return mergeGeometries(pieces)!
}

export const ball = new THREE.SphereGeometry(1, 16, 11)
/** Rounder, for faces and clouds, which are seen up close. */
export const orb = new THREE.SphereGeometry(1, 36, 26)
/** For petals and other tiny things. */
export const bead = new THREE.SphereGeometry(1, 6, 4)
export const pebble = new THREE.IcosahedronGeometry(1, 1)
export const box = new THREE.BoxGeometry(1, 1, 1)
export const rod = new THREE.CylinderGeometry(1, 1, 1, 14)
export const cone = new THREE.ConeGeometry(1, 1, 7)

/** For smooth characters, and for chunky trees and rocks. */
export const smooth = new THREE.MeshLambertMaterial({ vertexColors: true })
export const faceted = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
