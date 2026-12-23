import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import NameTag from '../three/NameTag'
import Plate from '../three/Plate'
import { Baby } from '../three/Turtle'
import { BOYS, GIRLS, HEAP, MANGOES, ROW, SHARES, type Share } from './divide'

const flat = -Math.PI / 2
const cube = new THREE.BoxGeometry(1, 1, 1)
const fruit = new THREE.SphereGeometry(0.5, 14, 10)
const PARCELS = GIRLS + BOYS
const parcelX = (i: number) => (i - (PARCELS - 1) / 2) * 0.84
const PARCEL = -1.75

type Thing = { at: THREE.Vector3; wait: number }
/** Many equal things. Each flies to its place, one after the other. */
function Things({ things, size, colour, round = false }: { things: Thing[]; size: [number, number, number]; colour: string; round?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const now = useRef<THREE.Vector3[]>([])
  const time = useRef(0)
  useEffect(() => { time.current = 0 }, [things])
  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const step = Math.min(delta, 0.05), matrix = new THREE.Matrix4(), scale = new THREE.Vector3(...size), turn = new THREE.Quaternion()
    time.current += step
    things.forEach(({ at, wait }, i) => {
      const p = (now.current[i] ??= still ? at.clone() : new THREE.Vector3(at.x, 4 + at.y, at.z))
      if (still) p.copy(at)
      else if (time.current > wait) {
        const far = Math.hypot(at.x - p.x, at.z - p.z)
        p.x += (at.x - p.x) * (1 - Math.exp(-7 * step))
        p.z += (at.z - p.z) * (1 - Math.exp(-7 * step))
        p.y += (at.y + Math.min(1.2, far * 0.4) - p.y) * (1 - Math.exp(-9 * step))
      }
      m.setMatrixAt(i, matrix.compose(p, turn, scale))
    })
    m.count = things.length
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[round ? fruit : cube, undefined, MANGOES]} castShadow frustumCulled={false} raycast={() => null}><meshLambertMaterial color={colour} /></instancedMesh>
}

/** Books and pens wait in rows. Once shared, equal heaps lie on the parcels and the rest stays in front. */
function Heap({ share, shared, now }: { share: Share; shared: boolean; now: boolean }) {
  const { id, name, count, to, colour } = share
  const index = SHARES.indexOf(share)
  const pens = id !== 'books'
  const size: [number, number, number] = pens ? [0.07, 0.07, 0.5] : [0.32, 0.07, 0.4]
  const [x, z] = [[-2.35, 1.35], [0.75, 1.35], [2.95, 1.35]][index]
  const things = useMemo(() => Array.from({ length: count }, (_, i): Thing => {
    const each = Math.floor(count / to)
    if (shared && i < each * to) {
      const parcel = (id === 'black' ? GIRLS : 0) + (i % to), layer = Math.floor(i / to)
      return { at: pens ? new THREE.Vector3(parcelX(parcel) - 0.22 + layer * 0.085, 0.42 + 0.07 * 9, PARCEL + 0.05) : new THREE.Vector3(parcelX(parcel), 0.4 + layer * 0.075, PARCEL), wait: i * 0.018 }
    }
    if (pens) return { at: new THREE.Vector3(x + ((i % 9) - 4) * 0.17, 0.05, z + (Math.floor(i / 9) - 1) * 0.56), wait: i * 0.01 }
    return { at: new THREE.Vector3(x + ((i % 5) - 2) * 0.4, 0.04 + Math.floor(i / 15) * 0.075, z + (Math.floor((i % 15) / 5) - 1) * 0.5), wait: i * 0.01 }
  }), [shared]) // eslint-disable-line react-hooks/exhaustive-deps
  const wide = index ? 1.9 : 2.5
  return (
    <>
      <mesh position={[x, 0.01, z]} receiveShadow><boxGeometry args={[wide, 0.02, 1.85]} /><meshLambertMaterial color={now ? '#ffffff' : '#ecd0a4'} /></mesh>
      <Things things={things} size={size} colour={colour} />
      <NameTag lines={[name]} ink={colour} width={wide} height={0.56} position={[x, 0.04, z + 1.3]} rotation-x={flat} />
      <Plate text={String(shared ? count % to : count)} colour={shared ? '#ffc422' : '#fffaf0'} ink={shared ? '#7a3b00' : colour} width={1.15} height={0.78} position={[x, 0.04, z + 2.05]} rotation-x={flat} />
    </>
  )
}

export default function GiftsScene({ shared }: { /** Answers so far: three heaps, then the mangoes. */ shared: number }) {
  const mangoes = shared > SHARES.length ? MANGOES : HEAP
  const heap = useMemo(() => Array.from({ length: mangoes }, (_, i): Thing => ({ at: new THREE.Vector3(((i % ROW) - (ROW - 1) / 2) * 0.41, 0.19, -1.9 + Math.floor(i / ROW) * 0.41), wait: i >= HEAP ? 0.2 : i * 0.003 })), [mangoes])
  if (shared >= SHARES.length) {
    return (
      <>
        <Things key="mangoes" things={heap} size={[0.34, 0.34, 0.38]} colour="#ffb01f" round />
        {/* The last row is not full: so many more are needed. */}
        {mangoes === HEAP && [HEAP, HEAP + 1].map((i) => <mesh key={i} rotation-x={flat} position={[((i % ROW) - (ROW - 1) / 2) * 0.41, 0.03, -1.9 + Math.floor(i / ROW) * 0.41]}><ringGeometry args={[0.12, 0.18, 24]} /><meshBasicMaterial color="#c0261c" /></mesh>)}
        <Plate text={mangoes === HEAP ? `> ${HEAP}` : String(MANGOES)} colour={mangoes === HEAP ? '#fffaf0' : '#ffc422'} ink="#7a3b00" width={2.2} height={0.9} position={[0, 0.03, 4.3]} rotation-x={flat} />
        <group position={[-3.3, 0, -2.45]} rotation-y={0.35}><Baby size={0.85} /></group>
      </>
    )
  }
  return (
    <>
      {Array.from({ length: PARCELS }, (_, i) => <mesh key={i} geometry={cube} position={[parcelX(i), 0.18, PARCEL]} scale={[0.72, 0.36, 0.8]} castShadow receiveShadow><meshLambertMaterial color={i < GIRLS ? '#ff8fb1' : '#6fb5f0'} /></mesh>)}
      <NameTag lines={[`👧🏽 ${GIRLS}`]} colour="#ffe3ec" width={1.3} height={0.56} position={[parcelX(1.5), 0.04, PARCEL + 0.85]} rotation-x={flat} />
      <NameTag lines={[`👦🏽 ${BOYS}`]} colour="#e0f0ff" width={1.3} height={0.56} position={[parcelX(6), 0.04, PARCEL + 0.85]} rotation-x={flat} />
      {SHARES.map((share, i) => <Heap key={share.id} share={share} shared={i < shared} now={i === shared} />)}
    </>
  )
}
