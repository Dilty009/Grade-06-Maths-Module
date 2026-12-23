import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { Sparks } from './particles'
import { gala } from './parade'
import { sky, useWorld, view } from './world'

let table: Sparks | null = null
const random = (spread: number) => (Math.random() - 0.5) * 2 * spread

/** A little puff of light, for example where a card lands. */
export function sparkle(at: THREE.Vector3, colour: string, count = 16, speed = 2.6) {
  if (!table || still) return
  const tint = new THREE.Color(colour)
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    table.add({
      at, colour: i % 3 ? tint : new THREE.Color('#ffe27a'), size: 0.16 + Math.random() * 0.16, life: 0.5 + Math.random() * 0.4,
      speed: new THREE.Vector3(Math.cos(angle) * speed + random(0.5), 1.5 + Math.random() * 2, Math.sin(angle) * speed + random(0.5)),
      gravity: 5, drag: 2.5,
    })
  }
}

const FIRE = ['#ff3b52', '#ffb514', '#2ee66f', '#1fa8ff', '#ff4fc3', '#ff7a1a', '#b14dff']
const SHAPES = ['ball', 'ring', 'willow', 'star'] as const

interface Rocket { at: THREE.Vector3; speed: number; top: number; colour: THREE.Color }

class Show {
  readonly sparks = new Sparks(innerWidth < 700 ? 2200 : 4200)
  private rockets: Rocket[] = []
  private wait = 0.35
  private launched = 0

  reset() {
    this.launched = 0
    this.wait = 0.35
    this.rockets = []
  }

  update(delta: number, stars: number | null, over: THREE.Camera | null) {
    if (stars !== null) {
      this.wait -= delta
      if (this.wait <= 0) {
        this.launch(over)
        // A busy opening, then one now and again while the child reads the result.
        this.wait = over ? gala.fire * (0.7 + Math.random() * 0.6) : this.launched < 5 + stars * 4 ? 0.22 + Math.random() * 0.3 : 1.6 + Math.random() * 1.4
      }
    }
    this.rockets = this.rockets.filter((rocket) => {
      rocket.at.y += rocket.speed * delta
      this.sparks.add({
        at: rocket.at, colour: rocket.colour, size: 0.34, life: 0.45, gravity: 1, drag: 1,
        speed: new THREE.Vector3(random(0.3), -1.5, 0),
      })
      if (rocket.at.y < rocket.top) return true
      this.explode(rocket)
      return false
    })
    sky.flash.multiplyScalar(Math.exp(-5 * delta))
    this.sparks.update(delta)
  }

  /** Over the sea behind the table, or far in front of a camera that moves. */
  private launch(over: THREE.Camera | null) {
    this.launched++
    if (this.launched % 2) play('rocket')
    const at = new THREE.Vector3(random(8.5), -0.5, -15 - Math.random() * 7)
    if (over) {
      const way = over.getWorldDirection(new THREE.Vector3()).setY(0).normalize()
      const far = 20 + Math.random() * 8, side = random(far * 0.32 * Math.min(1.4, view.width / view.height))
      at.set(over.position.x + way.x * far - way.z * side, -0.5, over.position.z + way.z * far + way.x * side)
    }
    this.rockets.push({
      at, speed: 15 + Math.random() * 4,
      top: (over ? 7 : 6) + Math.random() * 6, colour: new THREE.Color(FIRE[Math.floor(Math.random() * FIRE.length)]),
    })
  }

  private explode({ at, colour }: Rocket) {
    play('boom')
    sky.flash.copy(colour).multiplyScalar(0.9)
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)]
    const second = new THREE.Color(FIRE[Math.floor(Math.random() * FIRE.length)])
    const count = innerWidth < 700 ? 130 : 210
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const speed = new THREE.Vector3()
      if (shape === 'ring') speed.set(Math.cos(angle) * 9, Math.sin(angle) * 9, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.9)
      else if (shape === 'star') speed.set(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(4.4 + 4.6 * Math.abs(((angle * 5) / (Math.PI * 2) + 0.25) % 1 - 0.5) * 2)
      else speed.randomDirection().multiplyScalar(shape === 'willow' ? 6 : 4 + Math.random() * 5)
      const willow = shape === 'willow'
      this.sparks.add({
        at, speed, colour: willow ? new THREE.Color('#ffd27a') : i % 3 === 0 ? second : colour,
        size: willow ? 0.42 : 0.62, life: willow ? 2.3 : 1.3 + Math.random() * 0.5, gravity: willow ? 2.4 : 1.6, drag: willow ? 1 : 1.5,
      })
    }
  }
}

/** The sparkles on the table and the fireworks over the sea. */
export default function Sparkles() {
  const near = useMemo(() => new Sparks(420), [])
  const show = useMemo(() => new Show(), [])
  const size = useThree((s) => s.size)
  const finale = useWorld((s) => s.finale)
  const parade = useWorld((s) => s.shot === 'gala')
  useEffect(() => {
    table = near
    return () => {
      table = null
    }
  }, [near])
  useEffect(() => {
    if (finale !== null || parade) show.reset()
  }, [finale, parade, show])
  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05)
    near.material.uniforms.scale.value = show.sparks.material.uniforms.scale.value = size.height * state.viewport.dpr * 1.1
    near.update(step)
    show.update(step, still ? null : parade ? (gala.fire ? 3 : null) : finale, parade ? state.camera : null)
  })
  return <><primitive object={near.points} /><primitive object={show.sparks.points} /></>
}
