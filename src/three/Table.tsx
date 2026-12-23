import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import Ceremony from './people/Ceremony'
import { ball, box, faceted, rod, sculpt, smooth } from './sculpt'
import { gardenParts } from './scenery'
import { sky } from './world'

const LANTERNS = ['#ff5a5f', '#ffc93c', '#38bdf8', '#4ade80', '#ff8ad8', '#ff9f43', '#ffc93c']
const paper = new THREE.OctahedronGeometry(0.34)
const wing = new THREE.CircleGeometry(0.16, 7)

/** Paper lanterns between the palms. They light up when night falls. */
function Lanterns() {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.PointLight>(null)
  const materials = useMemo(() => LANTERNS.map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.1, flatShading: true })), [])
  const cord = useMemo(() => sculpt(Array.from({ length: 24 }, (_, i) => {
    const t = (i + 0.5) / 24
    const slope = 1.3 * (2 * t - 1) * 4
    return { shape: rod, colour: '#6b4a2e', at: [-4.7 + t * 9.3, 3.9 - 1.3 * (1 - (2 * t - 1) ** 2), -5] as [number, number, number], turn: [0, 0, Math.PI / 2 + Math.atan(slope / 9.3)] as [number, number, number], size: [0.018, 0.42, 0.018] as [number, number, number] }
  })), [])
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    materials.forEach((m, i) => { m.emissiveIntensity = 0.1 + sky.night * (0.85 + 0.15 * Math.sin(t * 3 + i * 2)) })
    group.current?.children.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.2 + i) * 0.12; c.rotation.y = t * 0.3 + i })
    if (glow.current) glow.current.intensity = sky.night * 15
  })
  return (
    <>
      <mesh geometry={cord} material={smooth} />
      <group ref={group}>
        {LANTERNS.map((_, i) => {
          const t = (i + 0.5) / LANTERNS.length
          return <mesh key={i} geometry={paper} material={materials[i]} position={[-4.7 + t * 9.3, 3.52 - 1.3 * (1 - (2 * t - 1) ** 2), -5]} scale={[0.85, 1.05, 0.85]} />
        })}
      </group>
      <pointLight ref={glow} position={[0.4, 2.8, -0.6]} color="#ffcf9a" intensity={0} distance={11} />
    </>
  )
}

function Butterfly({ colour, offset }: { colour: string; offset: number }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    // At rest they keep away from the middle, where the numbers are.
    const t = (still ? 4 : clock.elapsedTime) * 0.35 + offset
    g.position.set(Math.sin(t) * 5.6, 1.1 + Math.sin(t * 3.1) * 0.4, -2.4 + Math.cos(t * 0.8) * 3)
    g.rotation.y = t + Math.PI / 2
    const flap = Math.sin(clock.elapsedTime * 17 + offset) * 0.9
    g.children[0].rotation.z = flap
    g.children[1].rotation.z = Math.PI - flap
    g.visible = sky.night < 0.5
  })
  return (
    <group ref={group} scale={0.9}>
      {[0, 1].map((i) => <group key={i}><mesh geometry={wing} position={[0.13, 0, 0]} rotation-x={-Math.PI / 2} scale={[1, 1.35, 1]}><meshBasicMaterial color={colour} side={THREE.DoubleSide} /></mesh></group>)}
    </group>
  )
}

/** The island with the table that every table-top practical is played on. The table's top is at height 0. */
export default function Table() {
  const garden = useMemo(() => sculpt(gardenParts()), [])
  const top = useMemo(() => new RoundedBoxGeometry(8, 0.34, 7.9, 4, 0.15), [])
  const planks = useMemo(() => sculpt([
    ...[-2, -1, 0, 1, 2].map((i) => ({ shape: box, colour: i % 2 ? '#f2c78c' : '#ebbc7e', at: [0, -0.001, 1.05 + i * 1.5] as [number, number, number], size: [7.7, 0.012, 1.45] as [number, number, number] })),
    ...[-3.7, 3.7].flatMap((x) => [-2.6, 4.7].map((z) => ({ shape: ball, colour: '#ffc93c', at: [x, 0, z] as [number, number, number], size: [0.09, 0.035, 0.09] as [number, number, number] }))),
  ]), [])
  return (
    <>
      <mesh geometry={garden} material={faceted} position-y={-0.3} castShadow receiveShadow />
      <mesh geometry={top} position={[0, -0.18, 1.05]} castShadow receiveShadow><meshLambertMaterial color="#c98b52" /></mesh>
      <mesh geometry={planks} material={smooth} receiveShadow />
      <Lanterns />
      <Butterfly colour="#ff8ad8" offset={0} />
      <Butterfly colour="#ffd447" offset={2.4} />
      <Butterfly colour="#7cc7ff" offset={4.6} />
      <Ceremony />
    </>
  )
}
