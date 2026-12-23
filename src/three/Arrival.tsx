import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../character'
import { L } from '../lang'
import { still } from '../lib/motion'
import { chime, play } from '../lib/sound'
import { BOY, GIRL } from '../wardrobe'
import { paint, write } from './paint'
import Child from './people/Child'
import { ARRIVAL, ARRIVAL_WAY, FIVE, HOVER, RING, risen } from './planets'
import { bright, Glass, lamp, saucer } from './saucer'
import { ball, faceted, pebble, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { port, useWorld } from './world'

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

/** A name board with the number of a class. */
function Sign({ text, colour }: { text: string; colour: string }) {
  const [skin, setSkin] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let gone = false, made: THREE.Texture | null = null
    // Drawn once its font is there.
    void document.fonts.load('700 100px "Gemunu Libre"', text).catch(() => {}).then(() => {
      if (gone) return
      made = paint(768, 224, (g) => {
        for (const [edge, c] of [[2, '#ffffff'], [16, colour]] as const) {
          g.fillStyle = c
          g.beginPath()
          g.roundRect(edge, edge, 768 - edge * 2, 224 - edge * 2, 112 - edge)
          g.fill()
        }
        g.fillStyle = '#ffffff'
        write(g, text, 384, 112, 136)
      })
      setSkin(made)
    })
    return () => {
      gone = true
      made?.dispose()
    }
  }, [text, colour])
  return skin && <mesh raycast={() => null}><planeGeometry args={[768 / 224, 1]} /><meshBasicMaterial map={skin} transparent /></mesh>
}

const edge = new THREE.Vector3()
/** Notes where something is in the window, for the welcome that lies over it. */
function note(spot: typeof port.ship, thing: THREE.Object3D, camera: THREE.Camera, { width, height }: { width: number; height: number }) {
  edge.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(thing.scale.x).add(thing.position).project(camera)
  const right = edge.x
  edge.copy(thing.position).project(camera)
  Object.assign(spot, { x: ((edge.x + 1) / 2) * width, y: ((1 - edge.y) / 2) * height, r: ((right - edge.x) / 2) * width })
}

/** How far along its way the ship is in the ring. */
const IN_RING = (() => {
  let part = 1
  while (part > 0.5 && ARRIVAL_WAY.getPointAt(part).z > RING.z) part -= 0.002
  return part
})()

/** Behind the login: both children come from class 5 to class 6 in the spaceship. After it the ship flies on to `home`: to the first planet, where it is gone, or to the place where it waits for a champion (`stays`). */
export default function Arrival({ home, stays, onGone }: { home: THREE.Vector3; stays: boolean; onGone(): void }) {
  const mine = useCharacter((s) => s.character)
  const chosen = useWorld((s) => s.chosen), arriving = useWorld((s) => s.arriving)
  const leaving = useWorld((s) => s.shot === 'space')
  const ship = useRef<THREE.Group>(null), lamps = useRef<THREE.Mesh>(null), jet = useRef<THREE.Mesh>(null)
  const five = useRef<THREE.Group>(null), gate = useRef<THREE.Group>(null), six = useRef<THREE.Group>(null), film = useRef<THREE.MeshBasicMaterial>(null)
  const s = useMemo(() => ({ time: 0, away: 0, shut: 0, trail: 0, rung: 0, set: false, through: false, gone: false, from: new THREE.Vector3(), last: new THREE.Vector3(), spot: new THREE.Vector3() }), [])
  // Each login begins with the journey. Whoever chooses a character sees that it is over.
  useEffect(() => { if (arriving) Object.assign(s, { time: 0, away: 0, shut: 0, rung: 0, set: false, through: false, gone: false }) }, [arriving, s])
  useFrame(({ clock, camera, size }, delta) => {
    const g = ship.current
    if (!g) return
    const d = Math.min(delta, 0.05), t = still ? 0 : clock.elapsedTime, { shot } = useWorld.getState()
    if (still || shot !== 'login') s.time = Math.max(s.time, still ? 99 : s.time + d)
    else if (arriving) s.time += d
    const { start, ring: middle, rest, leave } = ARRIVAL
    s.last.copy(g.position)
    // In the ring at `middle`, without a stop, and at rest at the end.
    const run = (time: number) => ramp(time, start, middle + 0.9) / ramp(middle, start, middle + 0.9)
    const part = s.time < middle ? IN_RING * run(s.time) : THREE.MathUtils.lerp(IN_RING, 1, 1 - (1 - Math.min(1, (s.time - middle) / (rest - middle))) ** 2)
    for (let i = 0; i < risen.length; i++) {
      const begin = start + 1.2 + i * 0.55
      risen[i] = 1 - (1 - THREE.MathUtils.clamp((s.time - begin) / 1.9, 0, 1)) ** 3
      if (s.time > begin + 0.3 && s.rung === i) {
        s.rung++
        if (shot === 'login' && !still) chime(i * 2 + 2)
      }
    }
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
      g.scale.setScalar(THREE.MathUtils.lerp(0.82, 1, ramp(part, 0.55, 1)) * (1 + 0.12 * ramp(s.time, middle, rest)))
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
    // The small planet is lost in the distance.
    const behind = ramp(s.time, start + 0.4, start + 2.6)
    if (five.current) {
      five.current.visible = behind < 1 && !leaving
      five.current.position.set(FIVE.x - behind * 7, FIVE.y - behind * 5, FIVE.z - behind * 26)
      five.current.scale.setScalar(FIVE.r * (1 - behind * 0.85))
    }
    if (five.current && s.time < start) {
      note(port.planet, five.current, camera, size)
      note(port.ship, g, camera, size)
    }
    // The ring is only for the login. Its number would be cut off when the children are seen from closer by.
    s.shut = shot === 'login' ? 0 : Math.min(1, s.shut + (still ? 1 : d / 0.6))
    const shut = ramp(s.shut, 0, 1), glad = Math.exp(-3 * Math.max(0, s.time - middle)) * +(s.time > middle)
    if (gate.current) {
      // It springs open when the planets are there.
      const open = THREE.MathUtils.clamp((s.time - start - 2.5) / 0.7, 0, 1), spring = open * (1 + Math.sin(open * Math.PI) * 0.18)
      gate.current.visible = shut < 1 && open > 0
      gate.current.scale.setScalar(RING.r * Math.max(0.001, (1 - shut) * spring) * (1 + glad * 0.12))
    }
    if (six.current) six.current.scale.setScalar(0.4 * (1 + glad * 0.3))
    if (film.current) film.current.opacity = s.time > middle ? 0.75 * glad : 0.14 + Math.sin(t * 3) * 0.04
  })
  return (
    <>
      <group ref={five}>
        <mesh geometry={small} material={faceted} raycast={() => null} />
        <group position={[0, 0.08, 1.14]} scale={0.56}><Sign text={L('5 ශ්‍රේණිය', 'Grade 5')} colour="#e0508a" /></group>
      </group>
      <group ref={gate} position={[RING.x, RING.y, RING.z]}>
        <mesh geometry={ring} material={smooth} raycast={() => null} />
        <mesh raycast={() => null}><circleGeometry args={[0.93, 56]} /><meshBasicMaterial ref={film} color="#8fe9ff" transparent opacity={0.15} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        <group ref={six} position={[0, 1, 0.12]}><Sign text={L('6 ශ්‍රේණිය', 'Grade 6')} colour="#0d5c63" /></group>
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
