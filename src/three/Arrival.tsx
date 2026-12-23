import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { BOY, GIRL } from '../wardrobe'
import { paint, write } from './paint'
import Child from './people/Child'
import { ARRIVAL, ARRIVAL_WAY, FIVE, HOVER, RING } from './planets'
import { bright, Glass, lamp, saucer } from './saucer'
import { ball, faceted, pebble, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { useWorld } from './world'

const ramp = THREE.MathUtils.smoothstep
/** Small, soft hills, as a planet for the younger ones. */
const small = sculpt([
  { shape: ball, colour: '#ffb3c9' },
  ...Array.from({ length: 26 }, (_, i): Part => {
    const y = 1 - (2 * i + 1) / 26, r = Math.sqrt(1 - y * y), a = i * 2.4
    return { shape: pebble, colour: ['#ff8fb0', '#ffd98a', '#ffc7d9'][i % 3], at: [Math.cos(a) * r * 0.94, y * 0.94, Math.sin(a) * r * 0.94], size: 0.13 + (i % 4) * 0.035 }
  }),
])
const ring = sculpt([
  { shape: new THREE.TorusGeometry(1, 0.06, 14, 72), colour: '#ffc12e' }, { shape: new THREE.TorusGeometry(0.93, 0.025, 10, 72), colour: '#fff1c4' },
  ...Array.from({ length: 16 }, (_, i): Part => ({ shape: ball, colour: i % 2 ? '#ffffff' : '#ff7a4d', at: [Math.cos((i / 16) * Math.PI * 2 + 0.196) * 1.01, Math.sin((i / 16) * Math.PI * 2 + 0.196) * 1.01, 0.055], size: 0.032 })),
])

/** A round sign with the number of a class. */
function Sign({ text, colour }: { text: string; colour: string }) {
  const skin = useMemo(() => paint(256, 256, (g) => {
    for (const [r, c] of [[126, '#ffffff'], [112, colour]] as const) {
      g.fillStyle = c
      g.beginPath()
      g.arc(128, 128, r, 0, 7)
      g.fill()
    }
    g.fillStyle = '#ffffff'
    write(g, text, 128, 128, 178)
  }), [text, colour])
  useEffect(() => () => skin.dispose(), [skin])
  return <mesh raycast={() => null}><circleGeometry args={[1, 48]} /><meshBasicMaterial map={skin} transparent /></mesh>
}

/** Behind the login: both children come from class 5 to class 6 in the spaceship. After it the ship flies on to `home`: to the first planet, where it is gone, or to the place where it waits for a champion (`stays`). */
export default function Arrival({ home, stays, onGone }: { home: THREE.Vector3; stays: boolean; onGone(): void }) {
  const mine = useCharacter((s) => s.character)
  const chosen = useWorld((s) => s.chosen), arriving = useWorld((s) => s.arriving)
  const leaving = useWorld((s) => s.shot === 'space')
  const ship = useRef<THREE.Group>(null), lamps = useRef<THREE.Mesh>(null), jet = useRef<THREE.Mesh>(null)
  const five = useRef<THREE.Group>(null), gate = useRef<THREE.Group>(null), six = useRef<THREE.Group>(null), film = useRef<THREE.MeshBasicMaterial>(null)
  const s = useMemo(() => ({ time: 0, away: 0, shut: 0, trail: 0, set: false, through: false, gone: false, from: new THREE.Vector3(), last: new THREE.Vector3(), spot: new THREE.Vector3() }), [])
  // Each login begins with the journey. Whoever chooses a character sees that it is over.
  useEffect(() => { if (arriving) Object.assign(s, { time: 0, set: false, through: false }) }, [arriving, s])
  useFrame(({ clock }, delta) => {
    const g = ship.current
    if (!g) return
    const d = Math.min(delta, 0.05), t = still ? 0 : clock.elapsedTime, { shot } = useWorld.getState()
    if (still || shot !== 'login') s.time = Math.max(s.time, still ? 99 : s.time + d)
    else if (arriving) s.time += d
    const { start, ring: middle, rest, leave } = ARRIVAL
    s.last.copy(g.position)
    // In the ring at `middle`, and at rest at the end.
    const part = s.time < middle ? ramp(s.time, start, middle + 0.9) : THREE.MathUtils.lerp(ramp(middle, start, middle + 0.9), 1, 1 - (1 - Math.min(1, (s.time - middle) / (rest - middle))) ** 2)
    if (leaving) {
      if (!s.away) s.from.copy(g.position)
      s.away += still ? leave : d
      const p = ramp(s.away / leave, 0, 1)
      g.position.lerpVectors(s.from, home, p).y += Math.sin(p * Math.PI) * 0.7
      g.scale.setScalar(1 - (stays ? 0.05 : 0.75) * p)
      if (s.away >= leave && !s.gone) {
        s.gone = true
        if (!stays) for (const c of ['#ffd447', '#ffffff']) sparkle(s.spot.copy(home).setY(home.y + 0.4), c, 22, 2.4)
        onGone()
      }
    } else {
      ARRIVAL_WAY.getPointAt(part, g.position)
      const calm = ramp(s.time, rest - 0.6, rest + 0.8)
      g.position.y += Math.sin(t * 1.5) * 0.07 * calm
      g.scale.setScalar(THREE.MathUtils.lerp(0.72, 1, ramp(part, 0.55, 1)) * (1 + 0.12 * ramp(s.time, middle, rest)))
    }
    const bank = THREE.MathUtils.clamp((s.last.x - g.position.x) * 3.5, -0.45, 0.45)
    g.rotation.set(0.05, Math.sin(t * 0.6) * 0.1, THREE.MathUtils.lerp(g.rotation.z, bank + Math.sin(t) * 0.035, 0.14))
    if (lamps.current) lamps.current.rotation.y = t * 1.4
    jet.current?.scale.setScalar(0.9 + Math.sin(t * 20) * 0.1)
    s.trail += d
    if (s.trail > 0.05 && (leaving || (s.time > start + 0.2 && s.time < rest))) {
      s.trail = 0
      for (const c of ['#7be3ff', '#ffd447']) sparkle(s.spot.copy(g.position).setY(g.position.y - 0.35), c, 4, 0.7)
    }
    if (!s.set && s.time > start && shot === 'login') {
      s.set = true
      if (!still) play('rocket')
    }
    if (!s.through && s.time > middle) {
      s.through = true
      if (shot === 'login' && !still) {
        play('found')
        for (let i = 0; i < 12; i++) sparkle(s.spot.set(RING.x + Math.cos(i * 0.5236) * RING.r, RING.y + Math.sin(i * 0.5236) * RING.r, RING.z + 0.2), ['#ffd447', '#ffffff', '#7be3ff'][i % 3], 7, 2.2)
      }
    }
    // The small planet stays behind.
    const behind = ramp(s.time, start + 0.8, middle)
    if (five.current) {
      five.current.visible = behind < 1 && !leaving
      five.current.position.set(FIVE.x + behind * 3, FIVE.y - behind * 2.5, FIVE.z - behind * 9)
      five.current.scale.setScalar(FIVE.r * (1 - behind * 0.8))
    }
    // The ring is only for the login. Its number would be cut off when the children are seen from closer by.
    s.shut = shot === 'login' ? 0 : Math.min(1, s.shut + (still ? 1 : d / 0.6))
    const shut = ramp(s.shut, 0, 1), glad = Math.exp(-3 * Math.max(0, s.time - middle)) * +(s.time > middle)
    if (gate.current) {
      gate.current.visible = shut < 1
      gate.current.scale.setScalar(RING.r * (1 - shut) * (1 + glad * 0.12))
    }
    if (six.current) six.current.scale.setScalar(0.3 * (1 + glad * 0.55))
    if (film.current) film.current.opacity = s.time > middle ? 0.75 * glad : 0.14 + Math.sin(t * 3) * 0.04
  })
  return (
    <>
      <group ref={five}>
        <mesh geometry={small} material={faceted} raycast={() => null} />
        <group position={[0, -0.05, 1.12]} scale={0.6}><Sign text="5" colour="#e0508a" /></group>
      </group>
      <group ref={gate} position={[RING.x, RING.y, RING.z]}>
        <mesh geometry={ring} material={smooth} raycast={() => null} />
        <mesh raycast={() => null}><circleGeometry args={[0.93, 56]} /><meshBasicMaterial ref={film} color="#8fe9ff" transparent opacity={0.15} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        <group ref={six} position={[0, 1.02, 0.12]}><Sign text="6" colour="#0d5c63" /></group>
      </group>
      <group ref={ship} position={HOVER}>
        <mesh geometry={saucer} material={smooth} raycast={() => null} />
        <mesh ref={lamps} geometry={lamp} material={bright} raycast={() => null} />
        <mesh ref={jet} position={[0, -0.46, 0]} raycast={() => null}><sphereGeometry args={[0.3, 16, 10]} /><meshBasicMaterial color="#7be3ff" transparent opacity={0.7} /></mesh>
        {leaving && mine ? <Child character={mine} waving position={[0, 0.1, 0]} scale={0.46} /> : (
          <>
            <Child character={GIRL} waving glad={chosen === 'girl'} position={[-0.33, 0.1, 0]} rotation={[0, 0.12, 0]} scale={0.48} />
            <Child character={BOY} waving glad={chosen === 'boy'} position={[0.33, 0.1, 0]} rotation={[0, -0.12, 0]} scale={0.48} />
          </>
        )}
        <Glass radius={0.92} />
      </group>
    </>
  )
}
