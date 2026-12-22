import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Moves an object towards a target and keeps drawing only while it is moving. */
export function glide(object: THREE.Object3D, target: THREE.Vector3, delta: number, invalidate: () => void) {
  if (object.position.distanceToSquared(target) < 0.00002) {
    object.position.copy(target)
    return
  }
  if (still) object.position.copy(target)
  else object.position.lerp(target, 1 - Math.exp(-11 * Math.min(delta, 0.05)))
  invalidate()
}

const DRAG_HEIGHT = 0.6
const raycaster = new THREE.Raycaster()
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DRAG_HEIGHT)

/**
 * Lets a child drag an object across the table or tap it.
 * `rest` sets where the object belongs while nobody is holding it.
 */
export function useDrag(
  group: RefObject<THREE.Group | null>,
  rest: (target: THREE.Vector3) => void,
  onTap: () => void,
  onDrop: (x: number, z: number) => void,
) {
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  const invalidate = useThree((s) => s.invalidate)
  const target = useRef(new THREE.Vector3())
  const drag = useRef<{ moved: boolean } | null>(null)
  const listeners = useRef<AbortController | null>(null)
  const latest = useRef({ onTap, onDrop })
  useEffect(() => {
    latest.current = { onTap, onDrop }
  })
  useEffect(() => () => listeners.current?.abort(), [])

  useFrame((_, delta) => {
    if (!group.current) return
    if (!drag.current?.moved) rest(target.current)
    glide(group.current, target.current, delta, invalidate)
  })

  // Listens on the window, so a fast finger that leaves the card or the canvas never drops it midway.
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const object = group.current
    if (!object || drag.current) return
    const pointOn = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const at = new THREE.Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      )
      raycaster.setFromCamera(at, camera)
      return raycaster.ray.intersectPlane(dragPlane, new THREE.Vector3())
    }
    const { pointerId, clientX, clientY } = e.nativeEvent
    const grabbed = pointOn(e.nativeEvent)
    if (!grabbed) return
    const offset = object.position.clone().sub(grabbed)
    const d: { moved: boolean } = { moved: false }
    drag.current = d

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (!d.moved && Math.hypot(event.clientX - clientX, event.clientY - clientY) < 7) return
      d.moved = true
      const point = pointOn(event)
      if (point) target.current.set(point.x + offset.x, DRAG_HEIGHT, point.z + offset.z)
      invalidate()
    }
    const finish = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      stop.abort()
      drag.current = null
      invalidate()
      if (event.type === 'pointercancel') return
      if (!d.moved) return latest.current.onTap()
      const point = pointOn(event)
      latest.current.onDrop(point ? point.x + offset.x : Infinity, point ? point.z + offset.z : Infinity)
    }
    const stop = new AbortController()
    listeners.current = stop
    addEventListener('pointermove', move, { signal: stop.signal })
    addEventListener('pointerup', finish, { signal: stop.signal })
    addEventListener('pointercancel', finish, { signal: stop.signal })
  }
  return {
    onPointerDown: down,
    onPointerOver: () => void (document.body.style.cursor = 'grab'),
    onPointerOut: () => void (document.body.style.cursor = ''),
  }
}
