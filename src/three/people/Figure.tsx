import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Character } from '../../wardrobe'
import { still } from '../../lib/motion'
import { smooth } from '../sculpt'
import { beadStuff, glintStuff, shine } from './beads'
import { bodyOf, eyeShape, laughShape, smileShape, type Teacher } from './bodies'

/** How a figure is standing. Angles are in radians and arms hang down at 0. Index 0 is the figure's left, on the viewer's right. */
export interface Pose {
  /** Swing forward, and out to the side: 2.8 is straight up. */
  forward: [number, number]
  out: [number, number]
  elbow: [number, number]
  leg: [number, number]
  headTurn: number
  headNod: number
  headTilt: number
  height: number
  squash: number
  turn: number
  /** Arms grow a little when they reach up, or they would not clear a large head. */
  reach: number
  laugh: boolean
  /** How fast the figure moves into the pose. */
  pace: number
}
export const standing = (): Pose => ({
  forward: [0.05, 0.05], out: [0.22, 0.22], elbow: [-0.25, -0.25], leg: [0, 0], headTurn: 0, headNod: 0, headTilt: 0,
  height: 0, squash: 1, turn: 0, reach: 1, laugh: false, pace: 12,
})

/** The arm that shows something. The thing is turned back by as much as the arm leans out, so it stands upright. */
export const HOLDING = { out: 0.62, forward: 0.1, elbow: -1.62 }

interface Props {
  who: Character | Teacher
  /** Changes the standing pose for this frame. */
  act(pose: Pose, time: number, delta: number): void
  /** Things that move with the body, such as a medal. */
  children?: ReactNode
  /** Both hands are needed, so nothing is held. */
  busy?: boolean
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
}

/** A person with moving arms, legs, head and face. */
export default function Figure({ who, act, children, busy, ...props }: Props) {
  const body = useMemo(() => bodyOf(who), [who])
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const smile = useRef<THREE.Mesh>(null)
  const laugh = useRef<THREE.Mesh>(null)
  const arms = useRef<(THREE.Group | null)[]>([])
  const elbows = useRef<(THREE.Group | null)[]>([])
  const legs = useRef<(THREE.Group | null)[]>([])
  const plaits = useRef<(THREE.Group | null)[]>([])
  const eyes = useRef<(THREE.Mesh | null)[]>([])
  const swing = useMemo(() => ({ at: 0, speed: 0, height: 0 }), [])

  useFrame(({ clock, size, viewport }, delta) => {
    const g = root.current
    const h = head.current
    if (!g || !h) return
    const step = Math.min(delta, 0.05)
    const t = still ? 1 : clock.elapsedTime
    if (body.beads) {
      shine.time.value = t
      shine.high.value = size.height * viewport.dpr
    }
    const pose = standing()
    pose.squash = 1 + Math.sin(t * 2.1) * 0.01
    pose.headTilt = Math.sin(t * 0.8) * 0.04
    act(pose, t, step)
    const blend = still ? 1 : 1 - Math.exp(-pose.pace * step)
    const to = (from: number, goal: number) => from + (goal - from) * blend

    // Jumps set the height directly, so that landings stay crisp.
    g.position.y = pose.height
    const wide = 1 / Math.sqrt(pose.squash)
    g.scale.set(wide, pose.squash, wide)
    g.rotation.y = to(g.rotation.y, pose.turn)
    h.rotation.set(to(h.rotation.x, pose.headNod), to(h.rotation.y, pose.headTurn), to(h.rotation.z, pose.headTilt))
    for (const i of [0, 1]) {
      const side = i ? -1 : 1
      const arm = arms.current[i]
      if (arm) {
        arm.rotation.x = to(arm.rotation.x, -pose.forward[i])
        arm.rotation.z = to(arm.rotation.z, side * pose.out[i])
        arm.scale.y = to(arm.scale.y, pose.reach)
      }
      const elbow = elbows.current[i]
      if (elbow) elbow.rotation.x = to(elbow.rotation.x, pose.elbow[i])
      const leg = legs.current[i]
      if (leg) leg.rotation.x = to(leg.rotation.x, pose.leg[i])
      eyes.current[i]?.scale.set(body.eyes.size, body.eyes.size * (!still && t % 3.9 < 0.12 ? 0.12 : 1), body.eyes.size)
    }
    if (smile.current && laugh.current) {
      laugh.current.visible = pose.laugh
      smile.current.visible = !pose.laugh
    }
    // Plaits fly up when the head drops.
    swing.speed += (-swing.at * 90 - swing.speed * 7 - (pose.height - swing.height) * 260) * step
    swing.at = THREE.MathUtils.clamp(swing.at + swing.speed * step, -0.4, 1.3)
    swing.height = pose.height
    plaits.current.forEach((p, i) => { if (p) p.rotation.z = (i ? -1 : 1) * (0.16 + swing.at * 0.8 + Math.sin(t * 1.7 + i) * 0.03) })
  })

  const [x, y, z] = [body.eyes.x, body.eyes.y, body.eyes.z]
  return (
    <group {...props}>
      <group ref={root}>
        <mesh geometry={body.torso} material={smooth} castShadow />
        {body.beads && <mesh geometry={body.beads.torso} material={beadStuff} />}
        {body.beads && <points geometry={body.beads.glints} material={glintStuff} />}
        {[1, -1].map((side, i) => (
          <group key={side}>
            <group ref={(g) => { legs.current[i] = g }} position={[side * body.hip.x, body.hip.y, 0]}>
              <mesh geometry={body.leg} material={smooth} castShadow />
              {body.beads && <mesh geometry={body.beads.leg} material={beadStuff} />}
            </group>
            <group ref={(g) => { arms.current[i] = g }} position={[side * body.shoulder.x, body.shoulder.y, 0]} rotation-order="ZXY">
              <mesh geometry={body.upperArm} material={smooth} castShadow />
              {body.beads && <mesh geometry={body.beads.upperArm} material={beadStuff} />}
              <group ref={(g) => { elbows.current[i] = g }} position-y={-body.arm}>
                <mesh geometry={body.lowerArm} material={smooth} castShadow />
                {body.beads && <mesh geometry={body.beads.lowerArm} material={beadStuff} />}
                {i === 0 && body.hold && !busy && <mesh geometry={body.hold} material={smooth} rotation-y={HOLDING.out + 0.08} castShadow />}
                {i === 1 && body.wrist && <mesh geometry={body.wrist} material={smooth} />}
              </group>
            </group>
          </group>
        ))}
        <group ref={head} position-y={body.neck}>
          <mesh geometry={body.head} material={smooth} castShadow />
          {[1, -1].map((side, i) => (
            <group key={side}>
              <mesh ref={(m) => { eyes.current[i] = m }} geometry={eyeShape} material={smooth} position={[side * x, y, z]} rotation-y={side * 0.32} />
              {body.plait && (
                <group ref={(g) => { plaits.current[i] = g }} position={[side * body.plait.at[0], body.plait.at[1], body.plait.at[2]]}>
                  <mesh geometry={body.plait.shape} material={smooth} castShadow />
                </group>
              )}
            </group>
          ))}
          <mesh ref={smile} geometry={smileShape} material={smooth} position={body.mouth} />
          <mesh ref={laugh} geometry={laughShape} material={smooth} position={body.mouth} visible={false} />
        </group>
        {children}
      </group>
    </group>
  )
}
