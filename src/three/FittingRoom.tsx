import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { useCharacter } from '../character'
import { still } from '../lib/motion'
import { itemsFor, lookOf, type Character } from '../wardrobe'
import { paint } from './paint'
import Child from './people/Child'
import { outfitOf, treasureParts } from './people/clothes'
import { bright } from './saucer'
import { ball, box, rod, sculpt, smooth, type Part } from './sculpt'
import { fitting, useWorld } from './world'

const GOLD = '#ffc12e', TEAL = '#0f6c74', CREAM = '#fff3dc', CORAL = '#e8505b'
/** The round wall of the room, with the camera inside it. */
const WALL = { r: 7, z: 4.5 }
const STAGE = 0.16
/** Beside the child and turned to it, so that it shows the clothes from behind. */
const MIRROR = { at: [1.3, 1.12, -1.15] as [number, number, number], turn: -0.42, wide: 0.6, high: 1 }
const pipe = new THREE.CylinderGeometry(1, 1, 1, 40)
const onWall = (a: number, y: number, out = 0.06): [number, number, number] => [Math.sin(a) * (WALL.r - out), y, WALL.z - Math.cos(a) * (WALL.r - out)]

const shell = sculpt([
  { shape: new THREE.CylinderGeometry(WALL.r, WALL.r, 14, 72, 1, true).scale(-1, 1, 1), colour: '#2a97a0', at: [0, 4, WALL.z] },
  { shape: new THREE.CylinderGeometry(WALL.r - 0.05, WALL.r - 0.05, 0.75, 72, 1, true).scale(-1, 1, 1), colour: TEAL, at: [0, 0.37, WALL.z] },
  { shape: new THREE.TorusGeometry(WALL.r - 0.05, 0.05, 8, 90), colour: GOLD, at: [0, 0.76, WALL.z], turn: [Math.PI / 2, 0, 0] },
  { shape: new THREE.TorusGeometry(WALL.r - 0.05, 0.07, 8, 90), colour: GOLD, at: [0, 3.3, WALL.z], turn: [Math.PI / 2, 0, 0] },
  // The seams of the hull.
  ...Array.from({ length: 24 }, (_, i): Part => ({ shape: rod, colour: '#23858e', at: onWall(((i + 0.5) / 24) * Math.PI * 2, 4, 0.01), size: [0.05, 8, 0.05] })),
])
const floor = sculpt([
  { shape: new THREE.CircleGeometry(WALL.r, 64), colour: '#e9d3ad', at: [0, 0, WALL.z], turn: [-Math.PI / 2, 0, 0] },
  { shape: pipe, colour: '#7a4fd0', at: [0, 0.012, 0.2], size: [1.75, 0.02, 1.4] }, { shape: pipe, colour: '#9a75e6', at: [0, 0.018, 0.2], size: [1.6, 0.022, 1.26] },
])
const stage = sculpt([
  { shape: pipe, colour: TEAL, at: [0, STAGE / 2 - 0.01, 0], size: [0.82, STAGE, 0.82] }, { shape: pipe, colour: CREAM, at: [0, STAGE - 0.02, 0], size: [0.76, 0.04, 0.76] },
  { shape: new THREE.TorusGeometry(0.8, 0.035, 8, 48), colour: GOLD, at: [0, STAGE - 0.02, 0], turn: [Math.PI / 2, 0, 0] },
])
const bulb = (at: [number, number, number], size = 0.045, colour = '#fff6cf'): Part => ({ shape: ball, colour, at, size })
const stageLamps = sculpt(Array.from({ length: 18 }, (_, i) => bulb([Math.sin((i / 18) * Math.PI * 2) * 0.83, 0.07, Math.cos((i / 18) * Math.PI * 2) * 0.83], 0.035, i % 2 ? '#ffe27a' : '#ffffff')))

const mirrorFrame = sculpt([
  { shape: new THREE.TorusGeometry(1, 0.07, 10, 60), colour: GOLD, size: [MIRROR.wide + 0.05, MIRROR.high + 0.05, 1] },
  { shape: pipe, colour: TEAL, at: [0, 0, -0.06], turn: [Math.PI / 2, 0, 0], size: [MIRROR.wide + 0.05, 0.06, MIRROR.high + 0.05] },
  { shape: box, colour: GOLD, at: [0, -MIRROR.at[1] + 0.04, -0.06], size: [0.85, 0.08, 0.36] },
])
const mirrorLamps = sculpt(Array.from({ length: 16 }, (_, i) => bulb([Math.sin(((i + 0.5) / 16) * Math.PI * 2) * (MIRROR.wide + 0.09), Math.cos(((i + 0.5) / 16) * Math.PI * 2) * (MIRROR.high + 0.09), 0.08], 0.05)))

/** A real mirror. */
function Mirror() {
  const glass = useMemo(() => {
    const shape = new THREE.CircleGeometry(1, 48).scale(MIRROR.wide, MIRROR.high, 1)
    const made = new Reflector(shape, { textureWidth: 1024, textureHeight: 1024, color: 0x86908f })
    made.raycast = () => {}
    return made
  }, [])
  useEffect(() => () => { glass.geometry.dispose(); glass.dispose() }, [glass])
  return (
    <group position={MIRROR.at} rotation-y={MIRROR.turn}>
      <mesh geometry={mirrorFrame} material={smooth} castShadow />
      <mesh geometry={mirrorLamps} material={bright} />
      <primitive object={glass} position={[0, 0, 0.01]} />
    </group>
  )
}

/** The window of the spaceship: stars, and the first planet. */
function Porthole() {
  const view = useMemo(() => paint(512, 512, (g) => {
    const dark = g.createLinearGradient(0, 0, 512, 512)
    dark.addColorStop(0, '#0d1240'); dark.addColorStop(0.6, '#2a1f6b'); dark.addColorStop(1, '#0b3a5c')
    g.fillStyle = dark
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 90; i++) {
      g.fillStyle = i % 4 ? '#ffffff' : '#ffe27a'
      g.globalAlpha = 0.4 + ((i * 7) % 6) / 10
      g.beginPath(); g.arc((i * 197) % 512, (i * 331) % 512, 1.5 + (i % 4), 0, 7); g.fill()
    }
    g.globalAlpha = 1
    const globe = (x: number, y: number, r: number, light: string, deep: string) => {
      const shade = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
      shade.addColorStop(0, light); shade.addColorStop(1, deep)
      g.shadowColor = light; g.shadowBlur = 40
      g.fillStyle = shade
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
      g.shadowBlur = 0
    }
    globe(200, 300, 118, '#7fe6f2', '#0c6aa8')
    for (const [x, y, w] of [[150, 260, 34], [225, 235, 24], [250, 310, 38], [170, 345, 30], [215, 385, 20]]) {
      g.fillStyle = '#ffe3a0'; g.beginPath(); g.ellipse(x, y, w, w * 0.62, 0, 0, 7); g.fill()
      g.fillStyle = '#5cbf55'; g.beginPath(); g.ellipse(x, y - 4, w * 0.75, w * 0.42, 0, 0, 7); g.fill()
    }
    globe(395, 130, 46, '#9be26a', '#1c6b35')
  }), [])
  useEffect(() => () => view.dispose(), [view])
  return (
    <group position={onWall(-0.02, 2.2, 0.16)}>
      <mesh><circleGeometry args={[0.72, 48]} /><meshBasicMaterial map={view} /></mesh>
      <mesh geometry={rim} material={smooth} />
    </group>
  )
}
const rim = sculpt([
  { shape: new THREE.TorusGeometry(0.76, 0.085, 10, 48), colour: GOLD },
  ...Array.from({ length: 8 }, (_, i): Part => ({ shape: ball, colour: '#b87400', at: [Math.sin((i + 0.5) * Math.PI / 4) * 0.76, Math.cos((i + 0.5) * Math.PI / 4) * 0.76, 0.08], size: 0.03 })),
])

/** What a girl or a boy can wear, on a rail, with hats above and shoes below. */
function rackFor(body: Character['body']) {
  const long = 1.75
  const outfits = itemsFor('outfit', body).filter((i) => ['tee', 'festive', 'hero', 'royal', 'space'].includes(i.id))
  const hats = itemsFor('hat', body).filter((i) => (body === 'girl' ? ['cap', 'flowers', 'crown'] : ['cap', 'pilot', 'crown']).includes(i.id))
  const shoes = itemsFor('shoes', body).slice(1)
  const parts: Part[] = [
    ...[-1, 1].flatMap((s): Part[] => [{ shape: rod, colour: GOLD, at: [s * long / 2, 0.85, 0], size: [0.035, 1.7, 0.035] }, { shape: box, colour: GOLD, at: [s * long / 2, 0.03, 0], size: [0.08, 0.06, 0.6] }]),
    { shape: rod, colour: GOLD, at: [0, 1.4, 0], turn: [0, 0, Math.PI / 2], size: [0.028, long, 0.028] }, { shape: box, colour: CREAM, at: [0, 1.7, 0], size: [long + 0.2, 0.05, 0.5] }, { shape: box, colour: CREAM, at: [0, 0.12, 0.05], size: [long, 0.05, 0.42] },
    ...shoes.flatMap(({ icon }, i): Part[] => [-0.07, 0.07].flatMap((x): Part[] => [{ shape: ball, colour: icon, at: [(i - (shoes.length - 1) / 2) * 0.4 + x, 0.2, 0.08], size: [0.06, 0.055, 0.11] }, { shape: box, colour: '#fffdf7', at: [(i - (shoes.length - 1) / 2) * 0.4 + x, 0.155, 0.08], size: [0.1, 0.02, 0.19] }])),
  ]
  const pieces = [sculpt(parts)]
  const put = (made: Part[], x: number, y: number, size: number, turn = 0) => pieces.push(sculpt(made).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(size, size, size))))
  outfits.forEach(({ id }, i) => {
    const { torso, sleeve, long: full } = outfitOf(lookOf({ body, outfit: id }))
    const arm = full ? 0.42 : 0.2
    put([
      ...torso, ...[-1, 1].map((s): Part => ({ shape: rod, colour: sleeve, at: [s * (0.27 + arm * 0.17), 0.99 - arm * 0.45, 0], turn: [0, 0, s * 0.35], size: [0.1, arm, 0.1] })),
      { shape: rod, colour: '#8a5a33', at: [0, 1.1, 0], turn: [0, 0, Math.PI / 2], size: [0.025, 0.4, 0.025] }, { shape: rod, colour: '#8a5a33', at: [0, 1.22, 0], size: [0.015, 0.24, 0.015] },
    ], (i - (outfits.length - 1) / 2) * 0.35, 0.5, 0.67, 0.75)
  })
  hats.forEach(({ id }, i) => put(treasureParts('hat', id), (i - (hats.length - 1) / 2) * 0.58, id === 'crown' || id === 'flowers' ? 1.6 : 1.68, 0.44, 0.3))
  return pieces
}

const folds = (() => {
  const shape = new THREE.PlaneGeometry(1, 1, 60, 1)
  const at = shape.getAttribute('position')
  for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin((at.getX(i) + 0.5) * Math.PI * 14) * 0.07)
  shape.computeVertexNormals()
  return shape
})()
const velvet = new THREE.MeshLambertMaterial({ color: CORAL, side: THREE.DoubleSide })
const OPEN = 1.7

/** The curtains of the room are drawn open when the child comes in. */
function Curtains() {
  const sides = useRef<(THREE.Group | null)[]>([])
  const time = useRef(still ? 9 : 0)
  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05)
    const open = THREE.MathUtils.smootherstep(time.current, 0.75, 2.1)
    sides.current.forEach((g, i) => {
      if (!g) return
      const wide = THREE.MathUtils.lerp(2.6, 0.62, open)
      g.scale.x = wide
      g.position.x = (i ? 1 : -1) * (THREE.MathUtils.lerp(0, OPEN + 0.18, open) + wide / 2)
    })
  })
  return (
    <group position={[0, 0, 1.35]}>
      {[0, 1].map((i) => <group key={i} ref={(g) => { sides.current[i] = g }}><mesh geometry={folds} material={velvet} position={[0, 2, 0]} scale={[1, 4, 1]} raycast={() => null} /></group>)}
    </group>
  )
}

/** The fitting room on board the spaceship of the class. */
export default function FittingRoom() {
  const mine = useCharacter((s) => s.character)
  const trying = useWorld((s) => s.trying)
  const character = trying ?? mine
  const body = character?.body ?? 'girl'
  const table = useRef<THREE.Group>(null)
  const rack = useMemo(() => rackFor(body), [body])
  useEffect(() => () => rack.forEach((r) => r.dispose()), [rack])
  useFrame((_, delta) => {
    if (table.current) table.current.rotation.y += (fitting.turn - table.current.rotation.y) * (still ? 1 : 1 - Math.exp(-7 * Math.min(delta, 0.05)))
  })
  return (
    <>
      <color attach="background" args={['#1c7880']} />
      <hemisphereLight args={['#ffffff', '#d8b98a', 2.1]} />
      <directionalLight
        color="#fff1d6" position={[-2.2, 5, 4.5]} intensity={1.9} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} shadow-normalBias={0.02}
        shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-camera-far={14}
      />
      <mesh geometry={shell} material={smooth} />
      <mesh geometry={floor} material={smooth} receiveShadow />
      <Porthole />
      <Mirror />
      <group position={[-1.5, 0, -1.05]} rotation-y={0.32}>{rack.map((shape, i) => <mesh key={i} geometry={shape} material={smooth} castShadow receiveShadow />)}</group>
      <group ref={table}>
        <mesh geometry={stage} material={smooth} castShadow receiveShadow />
        <mesh geometry={stageLamps} material={bright} />
        {/* It jumps only for new clothes, not when the room is entered. */}
        {character && <Child character={character} glad={fitting.changes && character} position={[0, STAGE, 0]} scale={0.74} />}
      </group>
      <Curtains />
    </>
  )
}
