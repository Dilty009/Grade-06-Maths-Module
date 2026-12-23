import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { ball, box, cone, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { direction, type Opening } from '../angles/angle'
import { ASKED } from './pool'

export type Lamp = 'lit' | 'out'
const STONE = '#efe7d6', DARK = '#cdc2ab', RED = '#e5484d', GOLD = '#ffc93c'
const BACK = -1.7
const wall = sculpt([
  ...[-2.35, 2.35].flatMap((x): Part[] => [
    { shape: rod, colour: STONE, at: [x, 0.95, 0], size: [0.5, 1.9, 0.5] }, { shape: rod, colour: DARK, at: [x, 1.95, 0], size: [0.6, 0.18, 0.6] }, { shape: cone, colour: RED, at: [x, 2.5, 0], size: [0.62, 0.95, 0.62] }, { shape: ball, colour: GOLD, at: [x, 3.02, 0], size: 0.1 },
  ]),
  { shape: box, colour: STONE, at: [0, 1.86, 0], size: [4.3, 0.42, 0.5] }, { shape: box, colour: DARK, at: [0, 2.1, 0], size: [4.4, 0.1, 0.58] },
  ...Array.from({ length: 7 }, (_, i): Part => ({ shape: box, colour: STONE, at: [-1.8 + i * 0.6, 2.24, 0], size: [0.32, 0.24, 0.5] })),
])
const leaf = sculpt([
  { shape: box, colour: '#a86632', at: [0.93, 0.82, 0], size: [1.84, 1.62, 0.14] },
  ...[0.3, 0.93, 1.56].map((x): Part => ({ shape: box, colour: '#8a4f25', at: [x, 0.82, 0.05], size: [0.05, 1.62, 0.08] })),
  ...[0.35, 1.3].map((y): Part => ({ shape: box, colour: '#5d6a72', at: [0.93, y, 0.09], size: [1.84, 0.12, 0.05] })), { shape: ball, colour: GOLD, at: [1.66, 0.82, 0.14], size: 0.1 },
])
const arm = sculpt([{ shape: box, colour: '#e5484d', at: [1.05, 0, 0], size: [2.1, 0.12, 0.13] }, { shape: ball, colour: '#e5484d', at: [2.1, 0, 0], size: 0.1 }])
const spot = new THREE.Vector3()

/** What a question of a challenge is about: figures on a board, or an angle on the table. */
export function Exhibit({ board, angle }: { board?: string; angle?: Opening }) {
  const wedge = useMemo(() => {
    if (!angle) return null
    // A ring sector on the table, opening anticlockwise as seen from above.
    return new THREE.RingGeometry(0.55, 0.68, 48, 1, (angle.from * Math.PI) / 180, (angle.sweep * Math.PI) / 180)
  }, [angle])
  useEffect(() => () => wedge?.dispose(), [wedge])
  return (
    <>
      {board && <Plate key={board} text={board} colour="#26406b" ink="#fff" width={Math.min(7, 1.2 + board.length * 0.36)} height={1.1} position={[0, 0.55, 1.7]} rotation-x={-0.7} />}
      {angle && wedge && (
        <group position={[-direction(angle.from + angle.sweep / 2)[0] * 0.6, 0.12, 2 - direction(angle.from + angle.sweep / 2)[1] * 0.6]}>
          {[angle.from, angle.from + angle.sweep].map((deg, i) => <mesh key={i} geometry={arm} material={smooth} rotation-y={(deg * Math.PI) / 180} castShadow />)}
          <mesh geometry={wedge} rotation-x={-Math.PI / 2} position-y={0.03}><meshBasicMaterial color="#2f73d0" side={THREE.DoubleSide} /></mesh>
        </group>
      )}
    </>
  )
}

/** The gate to the next country, with one lamp for each question. */
export default function GateScene({ lamps, board, angle, open, closed }: { lamps: Lamp[]; board?: string; angle?: Opening; open: boolean; closed: boolean }) {
  const leaves = useRef<(THREE.Group | null)[]>([])
  const glow = useRef<THREE.MeshBasicMaterial>(null)
  const swing = useRef(0)
  const at = (i: number): [number, number, number] => [-1.68 + i * 0.48, 1.82, BACK + 0.32]
  useEffect(() => {
    if (lamps.at(-1) === 'lit') sparkle(spot.set(...at(lamps.length - 1)), '#ffd447', 18, 2)
  }, [lamps])
  useFrame((_, delta) => {
    swing.current += ((open ? 1 : 0) - swing.current) * (still ? 1 : 1 - Math.exp(-2.2 * Math.min(delta, 0.05)))
    leaves.current.forEach((g, i) => { if (g) g.rotation.y = (i ? 1 : -1) * swing.current * -1.75 + (i ? Math.PI : 0) })
    if (glow.current) glow.current.opacity = 0.15 + swing.current * 0.85
  })
  if (closed) return null
  return (
    <>
      <group position={[0, 0, BACK]}>
        <mesh geometry={wall} material={smooth} castShadow receiveShadow />
        <mesh position={[0, 0.82, -0.12]}><planeGeometry args={[3.7, 1.64]} /><meshBasicMaterial ref={glow} color="#fff3b0" transparent opacity={0.15} /></mesh>
        {[-1.86, 1.86].map((x, i) => (
          <group key={x} ref={(g) => { leaves.current[i] = g }} position={[x, 0, 0.1]} rotation-y={i ? Math.PI : 0}><mesh geometry={leaf} material={smooth} castShadow /></group>
        ))}
      </group>
      {Array.from({ length: ASKED }, (_, i) => (
        <mesh key={i} position={at(i)} geometry={ball} scale={lamps[i] === 'lit' ? 0.2 : 0.16}>
          <meshLambertMaterial color={lamps[i] === 'lit' ? '#ffd21f' : lamps[i] === 'out' ? '#7d6f6a' : '#f7f3ea'} emissive={lamps[i] === 'lit' ? '#ff9d00' : '#000000'} emissiveIntensity={0.7} />
        </mesh>
      ))}
      <Exhibit board={board} angle={angle} />
    </>
  )
}
