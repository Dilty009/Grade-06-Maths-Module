import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { PLACES, type Place, type Slots } from './logic'
import { PLACE_COLOUR } from './text'

export interface Card {
  place: Place
  digit: number
}

const COLUMN: Record<Place, number> = { hundreds: -2.35, tens: 0, ones: 2.35 }
const SLOT_Z = 0.75
const BLOCKS_Z = -1.55
const CARD = { width: 1.15, height: 0.14, depth: 1.4 }
const UNIT = 0.19

const still = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Moves an object towards a target and keeps drawing only while it is moving. */
function glide(object: THREE.Object3D, target: THREE.Vector3, delta: number, invalidate: () => void) {
  if (object.position.distanceToSquared(target) < 0.00002) {
    object.position.copy(target)
    return
  }
  if (still) object.position.copy(target)
  else object.position.lerp(target, 1 - Math.exp(-11 * Math.min(delta, 0.05)))
  invalidate()
}

function digitTexture(digit: number, colour: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 230
  canvas.height = 280
  const g = canvas.getContext('2d')!
  g.fillStyle = colour
  g.fillRect(0, 0, 230, 280)
  g.strokeStyle = 'rgba(255,255,255,.75)'
  g.lineWidth = 7
  g.beginPath()
  g.roundRect(17, 17, 196, 246, 22)
  g.stroke()
  g.fillStyle = '#fff'
  g.font = '700 200px "Gemunu Libre", "Trebuchet MS", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const box = g.measureText(String(digit))
  g.fillText(String(digit), 115, 140 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Grid lines so a plate reads as 10 × 10 cubes and a rod as 10 cubes. */
function gridTexture(colour: string, columns: number, rows: number) {
  const cell = 26
  const canvas = document.createElement('canvas')
  canvas.width = columns * cell
  canvas.height = rows * cell
  const g = canvas.getContext('2d')!
  g.fillStyle = colour
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.strokeStyle = 'rgba(255,255,255,.72)'
  g.lineWidth = 2.5
  for (let x = 0; x < columns; x++) for (let y = 0; y < rows; y++) g.strokeRect(x * cell, y * cell, cell, cell)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

interface CardProps {
  card: Card
  home: THREE.Vector3
  placed: boolean
  hinted: boolean
  onPlace(card: Card, over: Place | null): void
}

const cardGeometry = new RoundedBoxGeometry(CARD.width, CARD.height, CARD.depth, 3, 0.06)
const faceGeometry = new THREE.PlaneGeometry(CARD.width - 0.08, CARD.depth - 0.08)
const raycaster = new THREE.Raycaster()
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6)

function CardMesh({ card, home, placed, hinted, onPlace }: CardProps) {
  const group = useRef<THREE.Group>(null)
  const drag = useRef<{ moved: boolean } | null>(null)
  const listeners = useRef<AbortController | null>(null)
  const latest = useRef(onPlace)
  useEffect(() => {
    latest.current = onPlace
  }, [onPlace])
  useEffect(() => () => listeners.current?.abort(), [])
  const target = useRef(new THREE.Vector3())
  const invalidate = useThree((s) => s.invalidate)
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  const texture = useMemo(() => digitTexture(card.digit, PLACE_COLOUR[card.place]), [card])
  useEffect(() => () => texture.dispose(), [texture])

  useFrame((_, delta) => {
    if (!group.current) return
    if (!drag.current?.moved) {
      if (placed) target.current.set(COLUMN[card.place], 0.16, SLOT_Z)
      else target.current.copy(home)
      if (hinted && !placed) target.current.y += 0.35
    }
    glide(group.current, target.current, delta, invalidate)
  })

  // Listens on the window, so a fast finger that leaves the card or the canvas never drops it midway.
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const object = group.current
    if (!object || drag.current) return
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
    const d: { moved: boolean } = { moved: false }
    drag.current = d

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (!d.moved && Math.hypot(event.clientX - clientX, event.clientY - clientY) < 7) return
      d.moved = true
      const point = pointOn(event)
      if (point) target.current.set(point.x + offset.x, 0.6, point.z + offset.z)
      invalidate()
    }
    const finish = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      stop.abort()
      drag.current = null
      invalidate()
      if (event.type === 'pointercancel') return
      // A tap sends the card to its own place. A drag must reach the right place itself.
      if (!d.moved) return latest.current(card, card.place)
      const point = pointOn(event)
      const x = point ? point.x + offset.x : Infinity
      const z = point ? point.z + offset.z : Infinity
      const over = Math.abs(z - SLOT_Z) < 1.25 ? PLACES.find((p) => Math.abs(x - COLUMN[p]) < 1.15) : undefined
      latest.current(card, over ?? null)
    }
    const stop = new AbortController()
    listeners.current = stop
    addEventListener('pointermove', move, { signal: stop.signal })
    addEventListener('pointerup', finish, { signal: stop.signal })
    addEventListener('pointercancel', finish, { signal: stop.signal })
  }

  return (
    <group ref={group} position={home}>
      <mesh
        geometry={cardGeometry} castShadow
        onPointerDown={down}
        onPointerOver={() => (document.body.style.cursor = 'grab')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <meshStandardMaterial color={PLACE_COLOUR[card.place]} roughness={0.55} />
      </mesh>
      <mesh geometry={faceGeometry} rotation-x={-Math.PI / 2} position-y={CARD.height / 2 + 0.004} raycast={() => null}>
        <meshStandardMaterial map={texture} roughness={0.6} />
      </mesh>
    </group>
  )
}

const plateGeometry = new THREE.BoxGeometry(UNIT * 10, UNIT * 0.94, UNIT * 10)
const rodGeometry = new THREE.BoxGeometry(UNIT, UNIT, UNIT * 10)
const cubeGeometry = new THREE.BoxGeometry(UNIT, UNIT, UNIT)

function blockPosition(place: Place, i: number): [number, number, number] {
  if (place === 'hundreds') return [0, UNIT / 2 + i * UNIT, 0]
  if (place === 'tens') return [(i - 4) * (UNIT + 0.045), UNIT / 2, 0]
  return [((i % 3) - 1) * 0.42, UNIT / 2, (Math.floor(i / 3) - 1) * 0.42]
}

function Block({ place, index, materials }: { place: Place; index: number; materials: THREE.Material[] }) {
  const mesh = useRef<THREE.Mesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  const target = useMemo(() => new THREE.Vector3(...blockPosition(place, index)), [place, index])
  useFrame((_, delta) => {
    if (mesh.current) glide(mesh.current, target, delta, invalidate)
  })
  const geometry = place === 'hundreds' ? plateGeometry : place === 'tens' ? rodGeometry : cubeGeometry
  return (
    <mesh
      ref={mesh} geometry={geometry} material={materials} castShadow receiveShadow
      position={[target.x, target.y + 1.6 + index * 0.35, target.z]}
    />
  )
}

function Blocks({ place, count }: { place: Place; count: number }) {
  const materials = useMemo(() => {
    const make = (columns: number, rows: number) =>
      new THREE.MeshStandardMaterial({ map: gridTexture(PLACE_COLOUR[place], columns, rows), roughness: 0.6 })
    const long = place === 'ones' ? 1 : 10
    const wide = place === 'hundreds' ? 10 : 1
    // Box faces in order: right, left, top, bottom, front, back.
    const side = make(long, 1)
    const top = make(wide, long)
    const front = make(wide, 1)
    return [side, side, top, top, front, front]
  }, [place])
  return (
    <group position={[COLUMN[place], 0.02, BLOCKS_Z]}>
      {Array.from({ length: count }, (_, i) => <Block key={i} place={place} index={i} materials={materials} />)}
    </group>
  )
}

function Slot({ place }: { place: Place }) {
  return (
    <group position={[COLUMN[place], 0, SLOT_Z]}>
      <mesh position-y={0.02} receiveShadow>
        <boxGeometry args={[CARD.width + 0.34, 0.06, CARD.depth + 0.34]} />
        <meshStandardMaterial color={PLACE_COLOUR[place]} roughness={0.8} />
      </mesh>
      <mesh position-y={0.055} receiveShadow>
        <boxGeometry args={[CARD.width + 0.12, 0.02, CARD.depth + 0.12]} />
        <meshStandardMaterial color="#fff7e2" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Palm({ x, z, size }: { x: number; z: number; size: number }) {
  return (
    <group position={[x, -0.25, z]} scale={size}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[i * i * 0.05, 0.35 + i * 0.68, 0]} rotation-z={-0.07 * i} castShadow>
          <cylinderGeometry args={[0.13 - i * 0.015, 0.17 - i * 0.015, 0.74, 7]} />
          <meshStandardMaterial color="#a87846" flatShading />
        </mesh>
      ))}
      <group position={[0.5, 2.8, 0]}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation-y={(i / 7) * Math.PI * 2}>
            <mesh position={[0.72, -0.12, 0]} rotation-z={-0.42} scale={[0.85, 0.05, 0.22]} castShadow>
              <sphereGeometry args={[1, 7, 5]} />
              <meshStandardMaterial color={i % 2 ? '#3f9a4d' : '#57b35c'} flatShading />
            </mesh>
          </group>
        ))}
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.19, -0.2, Math.sin(a) * 0.19]}>
            <sphereGeometry args={[0.15, 8, 6]} />
            <meshStandardMaterial color="#e39a2d" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Island() {
  return (
    <>
      <mesh position={[0, -0.62, -0.2]} receiveShadow>
        <cylinderGeometry args={[7.6, 7.9, 0.7, 40]} />
        <meshStandardMaterial color="#8ccf72" flatShading />
      </mesh>
      <mesh position={[0, -1.1, -0.2]}>
        <cylinderGeometry args={[7.9, 8.5, 0.4, 40]} />
        <meshStandardMaterial color="#f3dda2" flatShading />
      </mesh>
      <mesh position={[0, -1.32, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[60, 32]} />
        <meshStandardMaterial color="#4fc0cc" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.13, 0.75]} receiveShadow>
        <boxGeometry args={[7.7, 0.26, 7.5]} />
        <meshStandardMaterial color="#e0b277" roughness={0.85} />
      </mesh>
      {[-2, -1, 0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.003, 0.75 + i * 1.5]} receiveShadow>
          <boxGeometry args={[7.62, 0.01, 1.44]} />
          <meshStandardMaterial color={i % 2 ? '#edc48b' : '#e8bc80'} roughness={0.85} />
        </mesh>
      ))}
      <Palm x={-4.9} z={-3.1} size={1} />
      <Palm x={4.6} z={-3.9} size={1.2} />
    </>
  )
}

/** Fits the whole table in the canvas, tall phone or wide screen. */
function FitCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const direction = new THREE.Vector3(0, 1.18, 1).normalize()
    const focus = new THREE.Vector3(0, 0.1, 0.65)
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const forHeight = 4.3 / half
    const forWidth = 3.95 / (half * (size.width / size.height)) + 2.3
    camera.position.copy(focus).addScaledVector(direction, Math.max(forHeight, forWidth))
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])
  return null
}

interface SceneProps {
  cards: Card[]
  slots: Slots
  hint: Slots | null
  onPlace(card: Card, over: Place | null): void
}

export default function Scene({ cards, slots, hint, onPlace }: SceneProps) {
  const homes = useMemo(() => {
    const firstRow = Math.ceil(cards.length / 2)
    return cards.map((_, i) => {
      const row = i < firstRow ? 0 : 1
      const inRow = row ? cards.length - firstRow : firstRow
      const column = row ? i - firstRow : i
      return new THREE.Vector3((column - (inRow - 1) / 2) * 1.5, 0.09, 2.55 + row * 1.52)
    })
  }, [cards])

  return (
    <Canvas flat shadows="percentage" frameloop="demand" dpr={[1, 2]} camera={{ fov: 38 }} style={{ touchAction: 'none' }} aria-hidden="true">
      <FitCamera />
      <color attach="background" args={['#bfe6ee']} />
      <fog attach="fog" args={['#bfe6ee', 24, 58]} />
      <hemisphereLight args={['#ffffff', '#c9d8b0', 1.75]} />
      <directionalLight
        position={[-5, 9, 4]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7}
      />
      <Island />
      {PLACES.map((place) => <Slot key={place} place={place} />)}
      {PLACES.map((place) => <Blocks key={place} place={place} count={slots[place] ?? 0} />)}
      {cards.map((card, i) => (
        <CardMesh
          key={`${card.place}${card.digit}`} card={card} home={homes[i]} onPlace={onPlace}
          placed={slots[card.place] === card.digit} hinted={hint?.[card.place] === card.digit}
        />
      ))}
    </Canvas>
  )
}
