import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import { spring } from '../three/motion'
import { paint, write } from '../three/paint'
import { Baby } from '../three/Turtle'
import { handTip } from '../three/world'

const block = new RoundedBoxGeometry(1, 0.3, 1, 3, 0.1)
const face = new THREE.PlaneGeometry(0.88, 0.88)
const COLOURS = ['#c2417c', '#2f73d0', '#2f9e5b', '#d9702f', '#7a4fb5']

function Letter({ text, colour, from, at, size, wait }: { text: string; colour: string; from: [number, number, number]; at: [number, number, number]; size: number; /** Seconds before it sets off. */ wait: number }) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = '#fff'
    write(g, text, 80, 80, text.length > 1 ? 104 : 140)
  }), [text, colour])
  useEffect(() => () => texture.dispose(), [texture])
  const motion = useRef({ at: new THREE.Vector3(...from), speed: new THREE.Vector3(0, 7, 0), target: new THREE.Vector3(), age: 0 })
  useFrame((_, delta) => {
    const m = motion.current
    m.age += Math.min(delta, 0.05)
    if (!group.current) return
    group.current.visible = still || m.age > wait
    if (group.current.visible) spring(m.at, m.speed, m.target.set(...at), delta, 90, 13)
    group.current.position.copy(m.at)
  })
  return (
    <group ref={group} position={from} scale={size}>
      <mesh geometry={block} castShadow><meshLambertMaterial color={colour} /></mesh>
      <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.155}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}

/** Tiles in a row, and in front of the mirror the same tiles from the other end. Tiles that agree are gold when `same` is known. */
export default function PalindromeScene({ letters, mirrored, golden }: { letters: string[]; mirrored: boolean; /** The word or number reads the same from both ends. */ golden: boolean }) {
  const n = letters.length
  const pitch = Math.min(1.35, 7.4 / Math.max(n, 1))
  const size = pitch * 0.9
  const x = (i: number) => (i - (n - 1) / 2) * pitch
  // Each letter keeps one colour, so that it can be followed across the mirror.
  const kinds = [...new Set(letters)]
  const colour = (l: string) => (golden ? '#e08a00' : COLOURS[kinds.indexOf(l) % COLOURS.length])
  const back = -0.35, front = 2.75
  const name = letters.join()
  return (
    <>
      <mesh position={[0, 0.02, 1.2]} receiveShadow><boxGeometry args={[7.6, 0.04, 0.34]} /><meshLambertMaterial color="#8fd3ea" emissive="#59b7dd" emissiveIntensity={mirrored ? 0.5 : 0.1} /></mesh>
      {[-3.8, 3.8].map((px) => <mesh key={px} position={[px, 0.18, 1.2]} castShadow><boxGeometry args={[0.16, 0.36, 0.5]} /><meshLambertMaterial color="#c98b2a" /></mesh>)}
      {letters.map((l, i) => <Letter key={`${name}${i}`} text={l} colour={colour(l)} from={[handTip.x, handTip.y, handTip.z]} at={[x(i), size * 0.16, back]} size={size} wait={i * 0.05} />)}
      {mirrored && letters.map((l, i) => <Letter key={`m${name}${i}`} text={l} colour={colour(l)} from={[x(i), 0.6, back]} at={[x(n - 1 - i), size * 0.16, front]} size={size} wait={0.1 + (n - 1 - i) * Math.min(0.12, 1 / n)} />)}
      <group position={[-3.1, 0, -2]} rotation-y={0.35}><Baby size={1.25} /></group>
    </>
  )
}
