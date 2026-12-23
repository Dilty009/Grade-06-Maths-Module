import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { cheer } from '../fx/bus'
import { L } from '../lang'
import { still } from '../lib/motion'
import { chime, feel, play } from '../lib/sound'
import { GIRL, type Character } from '../wardrobe'
import { award, GIVING } from './award'
import { pad } from './Gala'
import { metal } from './people/Ceremony'
import { treasureParts } from './people/clothes'
import Figure, { type Pose } from './people/Figure'
import type { Place } from './places'
import { sculpt, smooth } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

const smoothly = (from: number, to: number, now: number) => THREE.MathUtils.smoothstep(now, from, to)
/** Where the child stands, seen from the turtle, and how big. */
export const BESIDE = new THREE.Vector3(2.5, -0.9, 3.3)
const SIZE = 1.2
/** The middle of the shell on the child's back. */
const BACK = new THREE.Vector3(0, 0.82, -0.25)

/** The turtle gives the child a golden shell of their own. */
export default function Award({ home }: { home: Place }) {
  const mine = useCharacter((s) => s.character) ?? GIRL
  const [worn, setWorn] = useState(still)
  const child = useMemo((): Character => ({ ...mine, back: worn ? 'gold-shell' : 'none' }), [mine, worn])
  const shape = useMemo(() => sculpt(treasureParts('back', 'gold-shell')).translate(-BACK.x, -BACK.y, -BACK.z), [])
  useEffect(() => () => shape.dispose(), [shape])
  const raft = useRef<THREE.Group>(null)
  const kid = useRef<THREE.Group>(null)
  const loose = useRef<THREE.Mesh>(null)
  const at = useMemo(() => new THREE.Vector3(), [])
  const to = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    Object.assign(award, { running: true, time: still ? GIVING.end : 0 })
    if (still) useWorld.setState((s) => ({ shell: { ...s.shell, plain: false } }))
    return () => void (award.running = false)
  }, [])
  /** What is heard and seen at one moment. A jump ahead leaves out the ones in between. */
  const cues = useMemo((): [number, () => void][] => [
    ...Array.from({ length: 9 }, (_, i): [number, () => void] => [GIVING.cells + i * GIVING.each, () => chime(i)]),
    [GIVING.gold, () => {
      play('boom')
      feel('unlock')
      for (const [colour, speed] of [['#ffd447', 5], ['#ffffff', 3.4], ['#ffb200', 6.5]] as const) sparkle(new THREE.Vector3(home.x, 0.1, home.z), colour, 34, speed)
    }],
    [GIVING.rise, () => play('leap')],
  ], [home])
  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05)
    award.time += step
    const now = award.time, t = still ? 0 : clock.elapsedTime
    if (!raft.current || !kid.current || !loose.current) return
    if (!still) for (const [when, work] of cues) if (now >= when && now - step < when) work()
    if (now >= GIVING.gold && useWorld.getState().shell.plain) useWorld.setState((s) => ({ shell: { ...s.shell, plain: false } }))
    raft.current.position.y = BESIDE.y + Math.sin(t * 1.5) * 0.04
    // Half a turn to show the back, a moment to look at it, and round to the front again.
    kid.current.rotation.y = still ? 0 : (smoothly(GIVING.show, GIVING.show + 0.6, now) + smoothly(GIVING.show + 1.7, GIVING.end - 0.3, now)) * Math.PI
    const way = smoothly(GIVING.rise, GIVING.worn, now)
    loose.current.visible = !still && now > GIVING.rise && !worn
    at.set(home.x, 0.1, home.z)
    to.copy(BACK).multiplyScalar(SIZE).add(BESIDE).add(raft.current.parent!.position)
    to.y += raft.current.position.y - BESIDE.y
    loose.current.position.lerpVectors(at, to, way)
    loose.current.position.y += Math.sin(way * Math.PI) * 1.9
    loose.current.rotation.y = (1 - way) * Math.PI * 5
    loose.current.scale.setScalar(SIZE * (0.3 + 0.7 * smoothly(0, 0.3, way)) * (1 + Math.sin(way * Math.PI) * 0.45))
    if (loose.current.visible && Math.floor(now * 14) !== Math.floor((now - step) * 14)) sparkle(loose.current.position, '#ffd447', 3, 0.9)
    if (!worn && now >= GIVING.worn) {
      setWorn(true)
      play('done')
      feel('medal')
      cheer(2, null, L('රන් කටුව!', 'Golden shell!'))
      for (const [colour, speed] of [['#ffd447', 3.2], ['#ffffff', 2.2]] as const) sparkle(to, colour, 30, speed)
    }
  })
  const act = (pose: Pose, t: number) => {
    const now = award.time
    pose.laugh = now > GIVING.gold
    if (still) {
      pose.out = [2.6, 2.6]
      return
    }
    if (now < GIVING.gold) {
      // Watches the cells light up.
      pose.headTurn = -0.7
      pose.turn = -0.35
      pose.height = Math.abs(Math.sin(t * 5)) * 0.05
    } else if (now < GIVING.worn) {
      pose.headTurn = -0.6 * (1 - smoothly(GIVING.worn - 0.7, GIVING.worn, now))
      pose.headNod = -0.3
      pose.out = [1.1, 1.1]
      pose.elbow = [-0.9, -0.9]
      pose.height = Math.abs(Math.sin(t * 8)) * 0.1
    } else if (now < GIVING.worn + 0.18) {
      pose.pace = 30
      pose.squash = 0.8
    } else if (now < GIVING.show || now > GIVING.end - 0.4) {
      pose.out = [2.65 + Math.sin(t * 10) * 0.12, 2.65 - Math.sin(t * 10) * 0.12]
      pose.elbow = [-0.1, -0.1]
      pose.reach = 1.35
      if (now < GIVING.end + 3 || t % 6 < 1.6) pose.height = Math.abs(Math.sin(t * 6)) * 0.3
    } else {
      // Arms out of the way of the shell.
      pose.out = [0.7, 0.7]
      pose.height = Math.abs(Math.sin(t * 7)) * 0.06
    }
  }
  return (
    <>
      <group position={[home.x, 0, home.z]}>
        <group ref={raft} position={BESIDE}>
          <mesh geometry={pad} material={smooth} position-y={-0.1} receiveShadow />
          <group ref={kid} scale={SIZE}><Figure who={child} act={act} busy /></group>
        </group>
      </group>
      <mesh ref={loose} geometry={shape} material={metal} visible={false} castShadow />
    </>
  )
}
