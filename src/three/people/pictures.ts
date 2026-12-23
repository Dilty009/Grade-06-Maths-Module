import * as THREE from 'three'
import type { Character, Slot } from '../../wardrobe'
import { sculpt, smooth } from '../sculpt'
import { bodyOf, eyeShape, smileShape } from './bodies'
import { hung, shoesOf, treasureParts } from './clothes'

/** Side of a picture in pixels. */
const SIZE = 192
const made = new Map<string, string>()
const BARE = { hat: 'none', glasses: 'none', back: 'none' } as const

/** The thing itself in 3D, turned as it is best seen. */
function model(slot: Slot, id: string, wearer: Character) {
  const group = new THREE.Group()
  const own: THREE.BufferGeometry[] = []
  const add = (shape: THREE.BufferGeometry, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(shape, smooth)
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  const build = (parts: Parameters<typeof sculpt>[0]) => {
    const shape = sculpt(parts)
    own.push(shape)
    return add(shape)
  }
  if (slot === 'hair' || slot === 'body') {
    // On a head. It belongs to the store of figures, which lets go of it.
    const body = bodyOf(slot === 'body' ? { body: id as Character['body'], skin: wearer.skin } : { ...BARE, body: wearer.body, skin: wearer.skin, tint: wearer.tint, hair: id })
    add(body.head)
    for (const side of [1, -1]) {
      add(eyeShape, side * body.eyes.x, body.eyes.y, body.eyes.z).rotation.y = side * 0.32
      if (body.plait) add(body.plait.shape, side * body.plait.at[0], body.plait.at[1], body.plait.at[2]).rotation.z = side * 0.25
    }
    add(smileShape, ...body.mouth)
    group.rotation.y = -0.25
  } else if (slot === 'outfit') {
    build(hung(wearer.body, id))
    group.rotation.y = -0.3
  } else if (slot === 'shoes') {
    build(shoesOf(id))
    group.rotation.set(0.35, -0.6, 0)
  } else {
    // The straps of a bag would stick out behind it.
    const mesh = build(treasureParts(slot, id).filter((p) => slot !== 'back' || (p.at?.[2] ?? 0) <= 0))
    // Things for a lifted forearm lie on their back, and bags show their best side to those behind.
    if (slot === 'hold') mesh.rotation.x = -Math.PI / 2
    group.rotation.set(slot === 'hat' ? 0.12 : 0, slot === 'back' ? Math.PI + 0.35 : slot === 'glasses' ? -0.15 : -0.3, 0)
  }
  return { group, own }
}

const keyOf = (slot: Slot, id: string, { body, skin, tint }: Character) => [slot, id, slot === 'outfit' || slot === 'hair' ? body : '', slot === 'hair' ? tint : '', slot === 'hair' || slot === 'body' ? skin : ''].join()

/** Small pictures of things to wear, drawn from the very shapes that the figure wears. An empty text where a second 3D picture cannot be made. */
export function picturesOf(wanted: { slot: Slot; id: string }[], wearer: Character): Record<string, string> {
  const missing = wanted.filter(({ slot, id }) => !made.has(keyOf(slot, id, wearer)))
  if (missing.length) {
    let gl: THREE.WebGLRenderer | null = null
    try {
      gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    } catch { /* The signs of the things are shown instead. */ }
    if (gl) {
      gl.setSize(SIZE, SIZE, false)
      const scene = new THREE.Scene()
      const sun = new THREE.DirectionalLight('#fff1d6', 1.9)
      sun.position.set(-2, 3, 4)
      scene.add(new THREE.HemisphereLight('#ffffff', '#d9c7a8', 2.3), sun)
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40)
      const box = new THREE.Box3(), size = new THREE.Vector3(), middle = new THREE.Vector3()
      for (const { slot, id } of missing) {
        const { group, own } = model(slot, id, wearer)
        scene.add(group)
        box.setFromObject(group, true)
        box.getSize(size)
        box.getCenter(middle)
        const half = Math.max(size.x, size.y) * 0.54
        Object.assign(camera, { left: -half, right: half, top: half, bottom: -half })
        camera.updateProjectionMatrix()
        camera.position.set(middle.x, middle.y, middle.z + 10)
        gl.render(scene, camera)
        made.set(keyOf(slot, id, wearer), gl.domElement.toDataURL())
        scene.remove(group)
        own.forEach((shape) => shape.dispose())
      }
      // Phones allow only a few drawing boards at a time.
      gl.dispose()
      gl.forceContextLoss()
    }
  }
  return Object.fromEntries(wanted.map(({ slot, id }) => [`${slot} ${id}`, made.get(keyOf(slot, id, wearer)) ?? '']))
}
