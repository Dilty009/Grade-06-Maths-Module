import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Character } from '../../character'
import { onMoment } from '../../fx/bus'
import { still } from '../../lib/motion'
import { lookOf } from '../../wardrobe'
import { ceremony, STEPS } from './ceremony'
import Figure, { HOLDING, type Pose } from './Figure'
import Friend from './Friend'

interface Props {
  character: Character
  /** The child at the table, who reacts to answers and receives the prizes. */
  playing?: boolean
  /** Jumps for joy each time this changes to something, for example when this character is chosen. */
  glad?: unknown
  waving?: boolean
  /** True while the figure walks. Read every frame. */
  walking?: { current: boolean }
  children?: ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
}

/** Both arms high. */
function armsUp(pose: Pose, wave = 0) {
  pose.out = [2.65 + wave, 2.65 + wave]
  pose.forward = [0.1, 0.1]
  pose.elbow = [-0.1, -0.1]
  pose.reach = 1.35
}

function jump(pose: Pose, beat: number, high: number) {
  const hop = Math.abs(Math.sin(beat))
  pose.height = hop * high
  pose.squash = 1 - 0.13 * Math.max(0, 1 - hop * 3)
  const kick = Math.sin(beat) > 0 ? 1 : -1
  pose.leg = [hop * 0.6 * kick, -hop * 0.6 * kick]
}

/** The logged-in child, inside the world. */
export default function Child({ character, playing, glad, waving, walking, children, ...place }: Props) {
  const mood = useRef({ cheer: 0, size: 1, oops: 0, deal: 0, wave: waving ? 3 : 0, beat: 0 })
  const pointer = useMemo(() => new THREE.Vector2(), [])
  useEffect(() => {
    const look = (e: PointerEvent) => void pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    addEventListener('pointermove', look)
    return () => removeEventListener('pointermove', look)
  }, [pointer])
  useEffect(() => {
    if (glad) Object.assign(mood.current, { cheer: 1.4, size: 2, wave: 0 })
  }, [glad])
  useEffect(() => playing ? onMoment((moment) => {
    const m = mood.current
    if (moment.kind === 'deal') m.deal = 1.5
    else if (moment.kind === 'oops') m.oops = 1.3
    else {
      m.size = moment.size
      m.cheer = moment.size === 1 ? 0.9 : 1.9
      m.oops = 0
    }
  }) : undefined, [playing])

  const look = lookOf(character)
  const act = (pose: Pose, t: number, step: number) => {
    const m = mood.current
    for (const key of ['cheer', 'oops', 'deal', 'wave'] as const) m[key] = Math.max(0, m[key] - step)
    pose.headTurn = pointer.x * 0.4
    pose.headNod = playing ? 0.12 - pointer.y * 0.12 : -pointer.y * 0.12

    if (playing && ceremony.running) return receive(pose, t)
    if (look.hold !== 'none' && !playing) {
      // The forearm is lifted, so that what is in the hand stands upright beside the head.
      pose.out[0] = HOLDING.out
      pose.forward[0] = HOLDING.forward
      pose.elbow[0] = HOLDING.elbow
    }
    if (still) {
      pose.laugh = m.cheer > 0
      return
    }
    if (walking?.current) {
      const stride = Math.sin(t * 11)
      pose.leg = [stride * 0.75, -stride * 0.75]
      if (look.hold === 'none') {
        pose.forward[0] = -stride * 0.7
        pose.elbow[0] = -0.5
      }
      pose.forward[1] = stride * 0.7
      pose.elbow[1] = -0.5
      pose.height = Math.abs(Math.cos(t * 11)) * 0.07
      pose.headTurn = pose.headNod = 0
      pose.laugh = true
      pose.pace = 24
      return
    }
    if (m.cheer > 0) {
      m.beat += step * 7.5
      armsUp(pose, Math.sin(m.beat * 2) * 0.16)
      if (look.hold !== 'none' && !playing) {
        pose.out[0] = HOLDING.out
        pose.forward[0] = HOLDING.forward
        pose.elbow[0] = HOLDING.elbow
        pose.reach = 1
      }
      jump(pose, m.beat, 0.32 + m.size * 0.13)
      pose.turn = m.size > 1 ? Math.sin(m.beat * 0.5) * 0.45 : 0
      pose.headNod = -0.12
      pose.laugh = true
      return
    }
    m.beat = 0
    if (m.oops > 0) {
      // Shakes the head, then puts a finger to the chin to think again.
      pose.headTurn = m.oops > 0.6 ? Math.sin(m.oops * 20) * 0.28 : 0.15
      pose.headTilt = 0.16
      pose.forward = [0.05, 1.0]
      pose.out = [0.22, -0.1]
      pose.elbow = [-0.25, -1.75]
      return
    }
    if (m.deal > 0) {
      // Throws the cards on to the table, one hand after the other.
      const throwing = Math.sin(t * 17)
      pose.forward = [1.5 + throwing * 0.85, 1.5 - throwing * 0.85]
      pose.out = [0.15, 0.15]
      pose.elbow = [-0.2, -0.2]
      pose.laugh = true
      pose.pace = 26
      return
    }
    if (m.wave > 0 || (waving && t % 7 < 2)) {
      pose.out[1] = 2.5 + Math.sin(t * 10) * 0.28
      pose.elbow[1] = -0.15
      pose.reach = 1.2
      pose.laugh = true
    }
  }

  return (
    <group {...place}>
      <Figure who={character} act={act} busy={playing}>{children}</Figure>
      {look.friend !== 'none' && <Friend kind={look.friend} glad={glad} playing={playing} />}
    </group>
  )
}

/** The child's part in the ceremony: wait, bow for the medal, take the trophy and lift it. */
function receive(pose: Pose, t: number) {
  const now = ceremony.time
  pose.laugh = true
  if (now < STEPS.medal) {
    if (still) return
    // Bouncing with excitement while the teacher comes.
    jump(pose, t * 6, 0.12)
    pose.headTurn = now > STEPS.enter ? 0.5 : 0
    pose.out = [0.5, 0.5]
    pose.elbow = [-1.3, -1.3]
  } else if (now < STEPS.medalOn + 0.25) {
    pose.headNod = 0.42
    pose.headTurn = 0.12
  } else if (now < STEPS.trophy) {
    pose.headNod = 0.3
    pose.forward = [0.05, 0.9]
    pose.elbow = [-0.25, -1.5]
    pose.out = [0.22, -0.15]
  } else if (now < STEPS.lift) {
    pose.forward = [1.25, 1.25]
    pose.out = [0.12, 0.12]
    pose.elbow = [-0.35, -0.35]
    pose.headNod = 0.12
  } else {
    pose.out = [2.78, 2.78]
    pose.forward = [0.12, 0.12]
    pose.elbow = [0, 0]
    pose.reach = 1.42
    pose.headNod = -0.1
    pose.headTurn = Math.sin(t * 1.4) * 0.2
    // Leaps at first, then sways with the trophy held high.
    if (!still && now < STEPS.lift + 2.6) jump(pose, (now - STEPS.lift) * 6.5, 0.3)
    else pose.turn = still ? 0 : Math.sin(t * 1.6) * 0.22
  }
}
