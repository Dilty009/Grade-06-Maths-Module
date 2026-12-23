import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../../character'
import { cheer } from '../../fx/bus'
import { still } from '../../lib/motion'
import { feel, play } from '../../lib/sound'
import { sparkle } from '../Sparkles'
import { box, rod, sculpt, smooth } from '../sculpt'
import { handTip, useWorld } from '../world'
import { ceremony, LAST_PICTURE, STEPS } from './ceremony'
import Child from './Child'
import Figure, { type Pose } from './Figure'

export const star = (() => {
  const outline = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    const r = i % 2 ? 0.45 : 1
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return new THREE.ExtrudeGeometry(outline, { depth: 0.3, bevelEnabled: false })
})()

const lathe = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 36)
/** Gold for three stars, silver for two, bronze for one. */
const METAL = [['#cf7f43', '#8a4a22'], ['#cf7f43', '#8a4a22'], ['#dfe7ee', '#8796a6'], ['#ffc52e', '#b87400']]
export const prizes = METAL.map(([bright, dark]) => ({
  trophy: sculpt([
    { shape: lathe([[0.001, 0.34], [0.07, 0.34], [0.05, 0.42], [0.06, 0.5], [0.2, 0.62], [0.3, 0.82], [0.33, 1.06], [0.36, 1.08], [0.35, 1.11], [0.31, 1.1], [0.27, 0.85], [0.001, 0.62]]), colour: bright },
    { shape: rod, colour: dark, at: [0, 0.3, 0], size: [0.15, 0.09, 0.15] },
    { shape: box, colour: '#3b2a25', at: [0, 0.13, 0], size: [0.42, 0.26, 0.34] },
    { shape: box, colour: bright, at: [0, 0.13, 0.175], size: [0.24, 0.1, 0.01] },
    { shape: new THREE.TorusGeometry(0.15, 0.03, 8, 22, Math.PI * 1.15), colour: bright, at: [0.31, 0.86, 0], turn: [0, 0, -1.75] },
    { shape: new THREE.TorusGeometry(0.15, 0.03, 8, 22, Math.PI * 1.15), colour: bright, at: [-0.31, 0.86, 0], turn: [0, Math.PI, -1.75] },
    { shape: star, colour: '#fffbe6', at: [0, 0.88, 0.29], turn: [-0.2, 0, 0], size: [0.12, 0.12, 0.12] },
  ]),
  medal: sculpt([
    { shape: rod, colour: bright, turn: [Math.PI / 2, 0, 0], size: [0.135, 0.035, 0.135] },
    { shape: new THREE.TorusGeometry(0.125, 0.018, 8, 26), colour: dark, at: [0, 0, 0.015] },
    { shape: star, colour: '#fffbe6', at: [0, 0, 0.012], size: [0.075, 0.075, 0.05] },
    ...[1, -1].map((s) => ({ shape: box, colour: s > 0 ? '#e0403f' : '#2f73d0', at: [s * 0.075, 0.2, -0.045] as [number, number, number], turn: [-0.3, 0, s * -0.42] as [number, number, number], size: [0.06, 0.3, 0.014] as [number, number, number] })),
  ]),
}))
/** Shines a little even at night. */
export const metal = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#8a7a55', emissive: '#4a3310', side: THREE.DoubleSide })

export const podium = sculpt([
  { shape: new THREE.CylinderGeometry(0.72, 0.8, 0.5, 40), colour: '#e0403f', at: [0, 0.25, 0] },
  { shape: new THREE.CylinderGeometry(0.76, 0.76, 0.07, 40), colour: '#ffc93c', at: [0, 0.52, 0] },
  { shape: new THREE.CylinderGeometry(0.84, 0.84, 0.07, 40), colour: '#ffc93c', at: [0, 0.035, 0] },
  { shape: star, colour: '#ffc93c', at: [0, 0.27, 0.74], turn: [-0.16, 0, 0], size: [0.15, 0.15, 0.1] },
])
export const PODIUM = 0.56
const NOBODY = { body: 'girl' as const }
const smoothly = (from: number, to: number, now: number) => THREE.MathUtils.smoothstep(now, from, to)
const CHEST = new THREE.Vector3(0, 0.79, 0.3)

/** The child behind the table. When a level is won, a podium rises, the teacher brings a medal, and a trophy is lifted. */
export default function Ceremony() {
  const finale = useWorld((s) => s.finale)
  const character = useCharacter((s) => s.character) ?? NOBODY
  const child = useRef<THREE.Group>(null)
  const block = useRef<THREE.Mesh>(null)
  const guide = useRef<THREE.Group>(null)
  const medal = useRef<THREE.Mesh>(null)
  const trophy = useRef<THREE.Mesh>(null)
  const done = useRef({ medal: false, trophy: false, claps: 0 })
  const spot = useMemo(() => new THREE.Vector3(), [])
  const prize = prizes[finale ?? 3] ?? prizes[3]

  useEffect(() => {
    ceremony.running = finale !== null
    ceremony.time = still ? LAST_PICTURE : 0
    done.current = { medal: still, trophy: still, claps: 0 }
    return () => {
      ceremony.running = false
    }
  }, [finale])

  // Before the figures, so that they pose for this frame's moment.
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    if (ceremony.running) ceremony.time += step
    const now = ceremony.running ? ceremony.time : 0
    const c = child.current
    if (!c || !block.current || !guide.current || !medal.current || !trophy.current) return

    const rise = smoothly(0.1, 0.8, now)
    block.current.visible = rise > 0
    block.current.scale.set(1, Math.max(rise, 0.01), 1)
    c.position.y = rise * PODIUM
    c.localToWorld(handTip.set(0, 1.15, 0.75))

    guide.current.visible = now > STEPS.enter
    guide.current.position.x = THREE.MathUtils.lerp(5.4, 1.28, smoothly(STEPS.enter, STEPS.medal - 0.2, now))

    // From the teacher's hands, over the child's head, and down on to the chest.
    medal.current.visible = now > STEPS.enter
    const way = smoothly(STEPS.medal, STEPS.medalOn, now)
    if (way < 1) {
      spot.set(guide.current.position.x - 0.42, 1.0, 0.5)
      medal.current.position.lerpVectors(spot, CHEST, way)
      medal.current.position.y += Math.sin(way * Math.PI) * 1.15
      medal.current.position.z += Math.sin(way * Math.PI) * 0.25
      medal.current.scale.setScalar(1.6)
    } else {
      medal.current.position.copy(CHEST)
      medal.current.scale.setScalar(1.25 + 0.5 * Math.max(0, 1 - (now - STEPS.medalOn) * 3))
    }
    if (way >= 1 && !done.current.medal) {
      done.current.medal = true
      play('star')
      feel('medal')
      sparkle(c.localToWorld(spot.copy(CHEST)), '#ffd447', 26, 2.4)
    }

    const size = smoothly(STEPS.trophy, STEPS.trophy + 0.35, now)
    const up = smoothly(STEPS.lift - 0.15, STEPS.lift + 0.3, now)
    trophy.current.visible = size > 0
    trophy.current.scale.setScalar(Math.max(size, 0.01) * (1 + Math.sin(size * Math.PI) * 0.35))
    trophy.current.position.set(0, THREE.MathUtils.lerp(0.72, 1.93, up), THREE.MathUtils.lerp(0.66, 0.06, up) + Math.sin(up * Math.PI) * 0.3)
    trophy.current.rotation.y = (1 - size) * 5
    if (up >= 1 && !done.current.trophy) {
      done.current.trophy = true
      play('right')
      feel('trophy')
      cheer(3)
      sparkle(c.localToWorld(spot.set(0, 2.8, 0.2)), '#ffd447', 40, 3.4)
    }
    if (!still && done.current.trophy && now < STEPS.lift + 4 && now - done.current.claps > 0.24) {
      done.current.claps = now
      play('clap')
    }
  }, -0.5)

  const guideActs = (pose: Pose, t: number) => {
    const now = ceremony.time
    pose.turn = -0.55
    pose.headTurn = -0.15
    if (still) {
      pose.laugh = true
      return
    }
    if (now < STEPS.medal) {
      // Walks in with small steps, holding the medal out.
      const walking = now < STEPS.medal - 0.25
      pose.height = walking ? Math.abs(Math.sin(t * 8)) * 0.05 : 0
      pose.turn = walking ? -1.1 : -0.7
      const stride = walking ? Math.sin(t * 8) * 0.45 : 0
      pose.leg = [stride, -stride]
      pose.forward = [0.95, 0.95]
      pose.elbow = [-0.75, -0.75]
      pose.out = [0, 0]
    } else if (now < STEPS.medalOn + 0.2) {
      pose.turn = -1.15
      pose.forward = [1.5, 1.5]
      pose.elbow = [-0.1, -0.1]
      pose.out = [0.05, 0.05]
      pose.headNod = 0.2
    } else {
      // Applauds.
      const clap = (Math.sin(t * 13) + 1) * 0.13
      pose.forward = [1.05, 1.05]
      pose.elbow = [-0.95, -0.95]
      pose.out = [clap - 0.37, clap - 0.37]
      pose.laugh = true
      pose.height = Math.abs(Math.sin(t * 6.5)) * 0.04
      pose.pace = 30
    }
  }

  return (
    <group position={[0, -0.3, -3.75]} scale={1.12}>
      <mesh ref={block} geometry={podium} material={smooth} castShadow receiveShadow visible={false} />
      <group ref={child}>
        <Child key={character.body} character={character} playing>
          <mesh ref={medal} geometry={prize.medal} material={metal} visible={false} />
          <mesh ref={trophy} geometry={prize.trophy} material={metal} visible={false} castShadow />
        </Child>
      </group>
      <group ref={guide} visible={false} position={[5.4, 0, 0.05]}><Figure who="teacher" act={guideActs} /></group>
    </group>
  )
}
