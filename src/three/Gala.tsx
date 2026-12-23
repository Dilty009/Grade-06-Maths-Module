import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { cheer } from '../fx/bus'
import { still } from '../lib/motion'
import { feel, GATHERING, play, starlight } from '../lib/sound'
import { useApp } from '../store'
import { GIRL, type Character } from '../wardrobe'
import NameStars from './NameStars'
import { KEEP } from './Palace'
import { ACTS, gala } from './parade'
import { metal, PODIUM, podium } from './people/Ceremony'
import { championParts, friendOf } from './people/clothes'
import Figure, { type Pose } from './people/Figure'
import type { Place } from './places'
import { ball, rod, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { ASIDE, clearance, PARADE_WAY, SEAWARD } from './turtlePath'
import { view } from './world'

const smoothly = (from: number, to: number, now: number) => THREE.MathUtils.smoothstep(now, from, to)
const crown = sculpt(championParts())
export const pad = sculpt([
  { shape: rod, colour: '#3fae5c', size: [1.05, 0.12, 1.05] }, { shape: rod, colour: '#6fd07c', at: [0, 0.03, 0], size: [0.92, 0.12, 0.92] },
  ...Array.from({ length: 6 }, (_, i): Part => ({ shape: ball, colour: i % 2 ? '#ffb9da' : '#ff86bd', at: [Math.sin(i * 1.047) * 0.98, 0.1, Math.cos(i * 1.047) * 0.98], size: [0.16, 0.12, 0.16] })),
])
const animals = ['frog', 'chick', 'turtle'].map((kind) => sculpt(friendOf(kind)))
/** Children of the class who came to watch. */
const CLASS: Character[] = [
  { body: 'girl', outfit: 'tee', hair: 'bob', back: 'none' }, { body: 'boy', outfit: 'sport', back: 'none' }, { body: 'girl', outfit: 'festive', hair: 'scarf', back: 'none' }, { body: 'boy', outfit: 'festive', hair: 'curly', back: 'none' },
]
/** The size of people on the map. */
const SMALL = 0.74

function clapping(pose: Pose, t: number) {
  const clap = still ? 0 : (Math.sin(t * 14) + 1) * 0.13
  pose.forward = [1.25, 1.25]
  pose.elbow = [-0.8, -0.8]
  pose.out = [clap - 0.35, clap - 0.35]
  pose.laugh = true
  pose.pace = 30
  pose.height = still ? 0 : Math.abs(Math.sin(t * 7)) * 0.16
}

/** The child on the shell, waving to both sides. */
export function Rider({ tall }: { tall: boolean }) {
  const character = useCharacter((s) => s.character) ?? GIRL
  const group = useRef<THREE.Group>(null)
  // From the leap on the child belongs to the stage.
  useFrame(() => {
    if (group.current) group.current.visible = gala.time < ACTS.leap
  })
  const act = (pose: Pose, t: number) => {
    pose.laugh = true
    if (still) return
    pose.reach = 1.25
    if (gala.time > ACTS.leap - 0.75) {
      // Gets ready: arms back, knees bent.
      pose.turn = Math.atan2(Math.sin(gala.ahead - gala.turn), Math.cos(gala.ahead - gala.turn))
      pose.squash = 0.78
      pose.forward = [-0.9, -0.9]
      pose.pace = 14
      return
    }
    const beat = t % 5
    // Mostly towards the camera, which swims along on the outside.
    pose.turn = SEAWARD(tall) * (0.65 + Math.sin(t * 0.8) * 0.3)
    if (beat < 3.4) {
      const arm = t % 10 < 5 ? 0 : 1
      pose.out[arm] = 2.5 + Math.sin(t * 10) * 0.3
      pose.elbow[arm] = -0.15
    } else {
      pose.out = [2.6, 2.6]
      pose.elbow = [-0.1, -0.1]
      pose.height = Math.abs(Math.sin((beat - 3.4) * 5.9)) * 0.42
    }
  }
  return <group ref={group} position={[0, 1.13, 0]} scale={1.02}><Figure who={character} act={act} busy /></group>
}

/** Someone on a lily pad beside the way, who hops and claps when the turtle comes past. */
function Guest({ at, index }: { at: THREE.Vector3; index: number }) {
  const group = useRef<THREE.Group>(null)
  const child = index % 3 === 1 ? CLASS[Math.floor(index / 3) % CLASS.length] : null
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = still ? 0 : clock.elapsedTime + index
    g.position.y = -1.02 + Math.sin(t * 1.6) * 0.05
    g.rotation.y = Math.atan2(gala.x - at.x, gala.z - at.z)
    const animal = g.children[1]
    if (child || !animal) return
    const near = Math.hypot(gala.x - at.x, gala.z - at.z) < 11
    const hop = Math.abs(Math.sin(t * (near ? 7 : 3)))
    animal.position.y = 0.1 + hop * (near ? 0.75 : 0.15)
    animal.rotation.z = near ? Math.sin(t * 7) * 0.16 : 0
  })
  return (
    <group ref={group} position={[at.x, -1.02, at.z]}>
      <mesh geometry={pad} material={smooth} receiveShadow />
      {child ? <group position-y={0.1} scale={0.95}><Figure who={child} act={clapping} busy /></group> : <mesh geometry={animals[(index - Math.floor(index / 3)) % 3]} material={smooth} scale={1.7} castShadow />}
    </group>
  )
}

/** The stage in front of the palace, where the teacher crowns the child. */
function Stage({ spot, dock, tall }: { spot: Place; /** Where the turtle waits, seen from the middle of the square. */ dock: THREE.Vector3; tall: boolean }) {
  const mine = useCharacter((s) => s.character) ?? GIRL
  const name = useApp((s) => (s.user?.role === 'student' ? s.user.name : ''))
  const [crowned, setCrowned] = useState(still)
  const child = useMemo((): Character => ({ ...mine, hat: crowned ? 'champion' : 'none' }), [mine, crowned])
  const sir = useRef<THREE.Group>(null)
  const loose = useRef<THREE.Mesh>(null)
  const friends = useRef<THREE.Group>(null)
  const top = PODIUM * SMALL
  const kid = useRef<THREE.Group>(null)
  const tumble = useRef<THREE.Group>(null)
  // From the shell to the edge of the square, and from there to the podium.
  const steps = useMemo(() => {
    const podiumAt = new THREE.Vector3(0, top, 1)
    const shore = new THREE.Vector3(dock.x, 0, dock.z - 1).setLength(1.35).add(new THREE.Vector3(0, 0.02, 1))
    // Not over the edge.
    if (Math.hypot(shore.x, shore.z) > spot.radius - 0.3) shore.setLength(spot.radius - 0.3)
    return { shell: new THREE.Vector3(dock.x, 0.2, dock.z), shore, podium: podiumAt }
  }, [dock, spot.radius, top])
  /** The side on which the child lands. The friends make room there. */
  const side = dock.x < 0 ? -1 : 1
  const at = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const now = gala.time, t = clock.elapsedTime
    if (!sir.current || !loose.current || !kid.current || !tumble.current) return
    const g = kid.current
    g.visible = still || now >= ACTS.leap
    const first = THREE.MathUtils.clamp((now - ACTS.leap) / (ACTS.shore - ACTS.leap), 0, 1), second = THREE.MathUtils.clamp((now - ACTS.up) / (ACTS.podium - ACTS.up), 0, 1)
    if (still || second > 0) {
      const k = still ? 1 : second
      g.position.lerpVectors(steps.shore, steps.podium, k).y += Math.sin(k * Math.PI) * 0.75
    } else g.position.lerpVectors(steps.shell, steps.shore, first).y += Math.sin(first * Math.PI) * 1.75
    // A little bigger on the shell, where it is closer to the camera.
    g.scale.setScalar(still ? 1 : THREE.MathUtils.lerp(1.02 / SMALL, 1, first))
    g.rotation.y = still ? 0 : Math.atan2(-dock.x, 1 - dock.z) * (1 - smoothly(ACTS.podium - 0.45, ACTS.podium, now))
    // A somersault forwards round the middle of the body.
    tumble.current.rotation.x = still ? 0 : smoothly(0.12, 0.88, first) * Math.PI * 2
    const walk = smoothly(ACTS.teacher, ACTS.lift - 0.3, now)
    sir.current.visible = now > ACTS.teacher
    // Out of the door of the palace, and round the stage to its side.
    sir.current.position.set(Math.sin(walk * Math.PI * 0.5) * 0.98, 0, THREE.MathUtils.lerp(KEEP + 0.9, 1, walk))
    const lift = smoothly(ACTS.lift, ACTS.crowned, now)
    loose.current.visible = now > ACTS.teacher && !crowned
    const held = at.set(sir.current.position.x - 0.3 * walk, 1.02, sir.current.position.z + 0.36)
    const [x, y, z] = [held.x, held.y, held.z]
    loose.current.position.set(THREE.MathUtils.lerp(x, 0, lift), THREE.MathUtils.lerp(y, top + 1.5 * SMALL, lift) + Math.sin(lift * Math.PI) * 0.75, THREE.MathUtils.lerp(z, 1, lift) + Math.sin(lift * Math.PI) * 0.1)
    loose.current.rotation.y = (1 - lift) * 0.5 + Math.sin(lift * Math.PI) * 2
    if (!crowned && now >= ACTS.crowned) {
      setCrowned(true)
      play('crown')
      feel('trophy')
      cheer(3)
      for (const [colour, speed] of [['#ffd447', 3.4], ['#ffffff', 2.4], ['#ff4fc3', 4.2]] as const) sparkle(at.set(spot.x, top + 2.2 * SMALL, spot.z + 1.1), colour, 30, speed)
    }
    friends.current?.children.forEach((f, i) => { f.position.y = still ? 0 : Math.abs(Math.sin(t * 6 + i)) * (crowned ? 0.4 : 0.12) })
  })
  const beCrowned = (pose: Pose, t: number) => {
    const now = gala.time
    pose.laugh = true
    if (still) {
      pose.out = [2.7, 2.7]
      return
    }
    if (now < ACTS.shore) {
      // Tucked in while turning over.
      const k = (now - ACTS.leap) / (ACTS.shore - ACTS.leap)
      const tucked = k > 0.15 && k < 0.8
      pose.pace = 26
      pose.out = tucked ? [0.4, 0.4] : [2.2, 2.2]
      pose.forward = tucked ? [1.3, 1.3] : [0.2, 0.2]
      pose.leg = tucked ? [1.2, 1.2] : [0, 0]
    } else if (now < ACTS.up) {
      pose.pace = 30
      pose.squash = 0.76
      pose.out = [0.9, 0.9]
    } else if (now < ACTS.podium) {
      pose.pace = 24
      pose.out = [2.4, 2.4]
      pose.leg = [0.5, -0.4]
    } else if (now < ACTS.podium + 0.18) {
      pose.pace = 30
      pose.squash = 0.8
      pose.out = [1.3, 1.3]
    } else if (now < ACTS.name) {
      // Done! Both arms up to everyone.
      pose.out = [2.6 + Math.sin(t * 10) * 0.12, 2.6 - Math.sin(t * 10) * 0.12]
      pose.elbow = [-0.1, -0.1]
      pose.reach = 1.35
      pose.height = Math.abs(Math.sin((now - ACTS.podium) * 5.4)) * 0.16
    } else if (now < ACTS.teacher) {
      // Looks up at the stars.
      pose.headNod = -0.32
      pose.out = [0.6, 0.6]
      pose.elbow = [-0.9, -0.9]
    } else if (now < ACTS.lift) {
      pose.headTurn = 0.5
      pose.height = Math.abs(Math.sin(t * 6)) * 0.1
      pose.elbow = [-1.2, -1.2]
    } else if (now < ACTS.crowned + 0.35) {
      pose.pace = 20
    } else {
      pose.out = [2.7 + Math.sin(t * 9) * 0.12, 2.7 - Math.sin(t * 9) * 0.12]
      pose.elbow = [-0.05, -0.05]
      pose.reach = 1.45
      const beat = (now - ACTS.crowned) * 5.6
      if (now < ACTS.end || t % 6 < 2.2) pose.height = Math.abs(Math.sin(beat)) * 0.36
      pose.turn = Math.sin(t * 1.5) * 0.25
    }
  }
  const sirActs = (pose: Pose, t: number) => {
    const now = gala.time
    pose.turn = -0.45
    if (still || now >= ACTS.crowned + 0.2) return clapping(pose, t)
    const walking = now < ACTS.lift - 0.35
    const stride = walking ? Math.sin(t * 8) * 0.45 : 0
    pose.leg = [stride, -stride]
    pose.height = walking ? Math.abs(stride) * 0.08 : 0
    const up = smoothly(ACTS.lift, ACTS.lift + 0.7, now)
    pose.turn = walking ? 0.25 : -0.9
    pose.forward = [0.95 + up * 0.85, 0.95 + up * 0.85]
    pose.elbow = [-0.75 + up * 0.6, -0.75 + up * 0.6]
    pose.out = [0, 0]
    pose.pace = 20
  }
  const wide = tall ? 3.9 : 6.2
  return (
    <group position={[spot.x, 0, spot.z]}>
      <group position-z={1} scale={SMALL}><mesh geometry={podium} material={smooth} castShadow receiveShadow /></group>
      <group ref={kid} position={[0, top, 1]}><group ref={tumble} position-y={0.62}><group position-y={-0.62} scale={SMALL}><Figure who={child} act={beCrowned} busy /></group></group></group>
      <group ref={sir} scale={SMALL} visible={false}><Figure who="teacher-gala" act={sirActs} /></group>
      <mesh ref={loose} geometry={crown} material={metal} scale={SMALL} visible={false} castShadow />
      <group ref={friends}>
        {/* On the side of the teacher the frog keeps clear of his feet. */}
        {([[side < 0 ? -1.68 : -1.02, side < 0 ? 1.4 : 1.25, 0, 0.35], [-1.62, 0.55, 1, 0.5], [1.72, 0.5, 2, -0.5]] as const).map(([x, z, kind, turn]) => <mesh key={kind} geometry={animals[kind]} material={smooth} position={[x * side, 0, z]} rotation-y={turn * side} scale={0.95} castShadow />)}
      </group>
      <NameStars name={name} width={wide} height={1.7} position={[0, NAME_Y, -2.6]} come={() => (still ? 1 : THREE.MathUtils.clamp((gala.time - ACTS.name) / (ACTS.written - ACTS.name), 0, 1))} />
    </group>
  )
}
const NAME_Y = 5.35

const TAN = Math.tan((18 * Math.PI) / 180)

/** The great celebration: the parade past all countries, the name in the stars and the crown. */
export default function Gala({ places, palace, tall }: { places: Place[]; palace: Place; tall: boolean }) {
  const way = useMemo(() => PARADE_WAY(tall), [tall])
  const guests = useMemo(() => {
    const spots: THREE.Vector3[] = []
    const all = [...places, palace]
    const count = tall ? 17 : 19
    for (let i = 0; i < count; i++) {
      const u = 0.045 + (i / count) * 0.92
      const p = way.getPointAt(u), d = way.getTangentAt(u)
      // On both sides in turn. Where an island is in the way, on the other side.
      for (const side of i % 2 ? [1, -1] : [-1, 1]) {
        const at = new THREE.Vector3(p.x - d.z * side * 4, 0, p.z + d.x * side * 4)
        const free = clearance(at, all) > 1.5 && spots.every((s) => s.distanceTo(at) > 2.6) && Array.from({ length: 60 }, (_, k) => way.getPointAt(k / 59)).every((q) => q.distanceTo(at) > 3.3)
        if (!free) continue
        spots.push(at)
        break
      }
    }
    return spots
  }, [way, places, palace, tall])
  const [staged, setStaged] = useState(still)
  const spot = useMemo(() => new THREE.Vector3(), [])
  const ahead = useMemo(() => new THREE.Vector3(), [])
  const heading = useRef<number | null>(null)
  const { dock, aside, landing } = useMemo(() => {
    const end = way.getPointAt(1)
    return { dock: end, aside: ASIDE(tall), landing: new THREE.Vector3(end.x - palace.x, 0, end.z - palace.z) }
  }, [way, palace, tall])
  /** What is heard and seen at one moment. After a jump ahead the moments in between are left out. */
  const cues = useMemo((): [number, () => void][] => {
    const puff = (x: number, y: number, z: number) => { for (const [colour, speed] of [['#ffffff', 2.4], ['#ffd447', 1.7]] as const) sparkle(new THREE.Vector3(x, y, z), colour, 16, speed) }
    return [
      [ACTS.leap, () => { play('leap'); puff(dock.x, 0.3, dock.z) }],
      [ACTS.shore, () => { play('land'); const to = landing.clone().setLength(1.9); puff(palace.x + to.x, 0.15, palace.z + to.z) }],
      [ACTS.up, () => play('leap')],
      [ACTS.podium, () => { play('land'); play('found'); puff(palace.x, PODIUM * SMALL + 0.1, palace.z + 1); cheer(1) }],
      ...Array.from({ length: GATHERING + 1 }, (_, i): [number, () => void] => [ACTS.name + (i / GATHERING) * (ACTS.written - ACTS.name), () => starlight(i)]),
      [ACTS.lift, () => play('roll')],
    ]
  }, [dock, landing, palace])
  useEffect(() => {
    Object.assign(gala, { running: true, time: still ? ACTS.end : 0, fire: 0 })
    return () => void Object.assign(gala, { running: false, fire: 0 })
  }, [])
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    gala.time += step
    const now = gala.time
    if (!still) for (const [at, work] of cues) if (now >= at && now - step < at) work()
    const u = Math.min(1, Math.max(0, now / (ACTS.stage + 0.8)))
    // Starts and ends gently, and swims evenly in between.
    const gone = u < 0.06 ? (u * u) / 0.12 : u > 0.94 ? 0.94 - ((1 - u) ** 2) / 0.12 : u - 0.03
    way.getPointAt(Math.min(1, gone / 0.94), spot)
    way.getTangentAt(Math.min(0.999, gone / 0.94), ahead)
    gala.x = spot.x
    gala.z = spot.z
    gala.turn = Math.atan2(ahead.x, ahead.z)
    // Makes room for the stage.
    if (now > ACTS.podium || still) {
      spot.lerpVectors(dock, aside, still ? 1 : smoothly(ACTS.podium + 0.3, ACTS.name + 1.6, now))
      gala.x = spot.x
      gala.z = spot.z
    }
    gala.ahead = Math.atan2(palace.x - spot.x, palace.z + 1 - spot.z)
    const aspect = view.width / view.height
    if (now < ACTS.arrive) {
      // Beside the turtle on the outside and a little in front, so that the child is seen with the islands behind.
      const goal = Math.atan2(ahead.x, ahead.z)
      const old = heading.current ?? goal
      // The short way round, and slower than the turtle turns.
      const turned = old + Math.atan2(Math.sin(goal - old), Math.cos(goal - old)) * (1 - Math.exp(-2 * step))
      heading.current = turned
      const swing = turned + SEAWARD(tall) * (0.95 + Math.sin(now * 0.42) * 0.25)
      const far = THREE.MathUtils.clamp(2.3 / (TAN * aspect), 8.5, 14)
      const back = 1 + 1.6 * (1 - smoothly(0, 3, now))
      gala.eye.set(spot.x + Math.sin(swing) * far * back, (far * 0.36 + 0.4) * back, spot.z + Math.cos(swing) * far * back)
      gala.look.set(spot.x, aspect < 1 ? 1.5 : 1.35, spot.z)
      // Flies in softly, then stays with the turtle without falling behind.
      gala.pace = 3 + smoothly(0.5, 3, now) * 37
      gala.fire = now < 1 ? 0 : 1.1
    } else if (now < ACTS.podium + 0.35 && !still) {
      if (!staged && now > ACTS.stage) setStaged(true)
      // From the open sea in front, with the turtle and the podium in the picture. On a narrow screen the child is followed.
      const gone = smoothly(ACTS.leap, ACTS.podium, now)
      const narrow = aspect < 1
      const part = narrow ? gone : smoothly(ACTS.arrive, ACTS.stage, now) * 0.35 + gone * 0.3
      const x = THREE.MathUtils.lerp(spot.x, palace.x, part), z = THREE.MathUtils.lerp(spot.z, palace.z + 1, part)
      const far = Math.max(9.5, (narrow ? 2.5 : 4.4) / (TAN * aspect))
      const swing = tall ? 0.3 : -0.25
      gala.eye.set(x + Math.sin(swing) * far, far * 0.4 + 0.4, z + Math.cos(swing) * far)
      gala.look.set(x, 1.2, z)
      gala.pace = 4.5
      gala.fire = 0
    } else {
      if (!staged) setStaged(true)
      const { x } = palace, z = palace.z + 1
      const close = still ? 0 : smoothly(ACTS.teacher + 1, ACTS.lift, now) * (1 - smoothly(ACTS.crowned + 1.3, ACTS.crowned + 2.6, now))
      const far = Math.max(9.2, (tall ? 1.75 : 2.6) / (TAN * aspect))
      const near = Math.max(4, 1.32 / (TAN * aspect))
      // On a narrow screen a little to the side, so that the teacher is not cut off.
      const aside = aspect < 1 ? 0.3 * close : 0
      const d = THREE.MathUtils.lerp(far, near, close)
      const height = 1.1
      const upper = Math.atan((NAME_Y + 1.05 - height) / (far + 3.6)), lower = Math.atan((height + 0.35) / far)
      const wide = height + Math.tan((upper - lower) / 2) * far
      gala.eye.set(x + close * 0.5 + aside, height + close * 0.45, z + d)
      gala.look.set(x + close * 0.12 + aside, THREE.MathUtils.lerp(wide, 1.15, close), z)
      gala.pace = 2.6
      gala.fire = now < ACTS.crowned ? 0 : now < ACTS.end + 2 ? 0.34 : 1.7
    }
  }, -2)
  return (
    <>
      {guests.map((at, i) => <Guest key={i} at={at} index={i} />)}
      {staged && <Stage spot={palace} dock={landing} tall={tall} />}
    </>
  )
}
