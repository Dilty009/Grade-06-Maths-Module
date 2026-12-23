import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { feel } from '../lib/sound'
import { sparkle } from './Sparkles'
import { handTip } from './world'

/** How high an object is while it is dragged. */
export const DRAG_HEIGHT = 0.75
const raycaster = new THREE.Raycaster()
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DRAG_HEIGHT)

/** Pulls an object to a target like a spring, so that it overshoots a little and settles. */
export function spring(at: THREE.Vector3, speed: THREE.Vector3, target: THREE.Vector3, delta: number, pull = 150, damping = 16) {
  if (still) {
    at.copy(target)
    speed.set(0, 0, 0)
    return
  }
  const steps = Math.ceil(Math.min(delta, 0.05) * 120)
  const step = Math.min(delta, 0.05) / Math.max(steps, 1)
  for (let i = 0; i < steps; i++) {
    speed.x += ((target.x - at.x) * pull - speed.x * damping) * step
    speed.y += ((target.y - at.y) * pull - speed.y * damping) * step
    speed.z += ((target.z - at.z) * pull - speed.z * damping) * step
    at.addScaledVector(speed, step)
  }
}

interface DragOptions {
  /** Sets where the object belongs while nobody is holding it. */
  rest(target: THREE.Vector3): void
  onTap(): void
  onDrop(x: number, z: number): void
  /** Its turn to fly from the child's hands when the table is laid. */
  order: number
  colour: string
  /** Whether it is in its right place, where it lands with a sparkle. */
  seated: boolean
}

/** Lets a child drag an object across the table or tap it. The object moves with some weight. */
export function useDrag(group: RefObject<THREE.Group | null>, options: DragOptions) {
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  const target = useMemo(() => new THREE.Vector3(), [])
  const speed = useMemo(() => new THREE.Vector3(), [])
  const state = useRef({ age: 0, born: false, over: false, moved: false, held: false, landing: false, seated: false, size: 0 })
  const listeners = useRef<AbortController | null>(null)
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  })
  useEffect(() => () => {
    listeners.current?.abort()
    document.body.style.cursor = ''
  }, [])

  useFrame((_, delta) => {
    const object = group.current
    const s = state.current
    if (!object) return
    s.age += Math.min(delta, 0.05)
    if (!s.born) {
      object.visible = still || s.age > 0.35 + latest.current.order * 0.09
      if (!object.visible) return
      s.born = true
      s.size = still ? 1 : 0.1
      object.position.copy(handTip)
      speed.set((Math.random() - 0.5) * 6, 9, 4)
    }
    const dragging = s.held && s.moved
    if (!dragging) {
      latest.current.rest(target)
      if (s.over) target.y += 0.1
    }
    if (latest.current.seated !== s.seated) {
      s.seated = latest.current.seated
      s.landing = s.seated
    }
    spring(object.position, speed, target, delta, dragging ? 620 : 150, dragging ? 42 : 16)
    // Never sink through the table while bouncing.
    if (!dragging && object.position.y < target.y - 0.03) {
      object.position.y = target.y - 0.03
      speed.y = Math.abs(speed.y) * 0.3
    }
    if (s.landing && object.position.distanceToSquared(target) < 0.02) {
      s.landing = false
      sparkle(object.position, latest.current.colour)
    }
    const blend = 1 - Math.exp(-14 * Math.min(delta, 0.05))
    const lean = (value: number) => THREE.MathUtils.clamp(value, -0.5, 0.5)
    object.rotation.z = THREE.MathUtils.lerp(object.rotation.z, still ? 0 : lean(-speed.x * 0.04), blend)
    object.rotation.x = THREE.MathUtils.lerp(object.rotation.x, still ? 0 : lean(speed.z * 0.04), blend)
    s.size = THREE.MathUtils.lerp(s.size, dragging ? 1.12 : s.over ? 1.05 : 1, blend)
    object.scale.setScalar(s.size)
  })

  // Listens on the window, so a fast finger that leaves the card or the canvas never drops it midway.
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const object = group.current
    const s = state.current
    if (!object || s.held) return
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
    s.held = true
    s.moved = false

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (!s.moved && Math.hypot(event.clientX - clientX, event.clientY - clientY) < 7) return
      if (!s.moved) feel('lift')
      s.moved = true
      const point = pointOn(event)
      if (point) target.set(point.x + offset.x, DRAG_HEIGHT, point.z + offset.z)
    }
    const finish = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      stop.abort()
      s.held = false
      if (event.type === 'pointercancel') return
      if (!s.moved) return latest.current.onTap()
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
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      document.body.style.cursor = 'grab'
      // A finger has no hover, and would leave the card raised.
      state.current.over = e.pointerType === 'mouse'
    },
    onPointerOut: () => {
      document.body.style.cursor = ''
      state.current.over = false
    },
  }
}
