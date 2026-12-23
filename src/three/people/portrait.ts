import * as THREE from 'three'
import { lookOf, type Character } from '../../wardrobe'
import { sculpt, smooth } from '../sculpt'
import { bodyOf, eyeShape, laughShape } from './bodies'
import { friendOf } from './clothes'

/** A still picture of the child's figure with both arms up, on nothing. Null where a second 3D picture cannot be made. */
export function portrait(character: Character, width: number, height: number): HTMLCanvasElement | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  } catch {
    return null
  }
  gl.setSize(width, height, false)
  const body = bodyOf(character)
  const scene = new THREE.Scene()
  const add = (to: THREE.Object3D, shape: THREE.BufferGeometry, at: [number, number, number] = [0, 0, 0], material: THREE.Material = smooth) => {
    const mesh = new THREE.Mesh(shape, material)
    mesh.position.set(...at)
    to.add(mesh)
    return mesh
  }
  const figure = new THREE.Group()
  figure.rotation.y = -0.22
  scene.add(figure)
  add(figure, body.torso)
  for (const side of [1, -1]) {
    add(figure, body.leg, [side * body.hip.x, body.hip.y, 0])
    const arm = new THREE.Group()
    arm.position.set(side * body.shoulder.x, body.shoulder.y, 0)
    arm.rotation.order = 'ZXY'
    arm.rotation.set(-0.12, 0, side * 2.45)
    arm.scale.y = 1.42
    add(arm, body.upperArm)
    const elbow = add(arm, body.lowerArm, [0, -body.arm, 0])
    if (side < 0 && body.wrist) add(elbow, body.wrist)
    figure.add(arm)
  }
  const head = new THREE.Group()
  head.position.y = body.neck
  head.rotation.z = 0.05
  figure.add(head)
  add(head, body.head)
  for (const side of [1, -1]) {
    const eye = add(head, eyeShape, [side * body.eyes.x, body.eyes.y, body.eyes.z])
    eye.rotation.y = side * 0.32
    eye.scale.setScalar(body.eyes.size)
    if (body.plait) add(head, body.plait.shape, [side * body.plait.at[0], body.plait.at[1], body.plait.at[2]]).rotation.z = side * 0.3
  }
  add(head, laughShape, body.mouth)
  const { friend } = lookOf(character)
  if (friend !== 'none') add(scene, sculpt(friendOf(friend)), [-0.85, 0, 0.3])
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9c7a8', 2.3))
  const sun = new THREE.DirectionalLight('#fff1d6', 1.9)
  sun.position.set(-2, 3, 4)
  scene.add(sun)
  const camera = new THREE.PerspectiveCamera(24, width / height, 0.5, 50)
  camera.position.set(-0.05, 2.1, 9)
  camera.lookAt(-0.05, 1.7, 0)
  gl.render(scene, camera)
  // Kept as a plain picture, so that the second 3D drawing board can be given back at once: phones allow only a few.
  const picture = document.createElement('canvas')
  picture.width = width
  picture.height = height
  picture.getContext('2d')!.drawImage(gl.domElement, 0, 0)
  gl.dispose()
  gl.forceContextLoss()
  return picture
}
