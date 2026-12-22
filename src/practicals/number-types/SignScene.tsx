import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'

const flat = (colour: string, size: [number, number, number], z: number): Part => ({ shape: rod, colour, at: [0, 2.35, z], turn: [Math.PI / 2, 0, 0], size })
const sign = (bars: number[]) => sculpt([
  { shape: rod, colour: '#8b98a3', at: [0, 0.9, 0], size: [0.07, 1.8, 0.07] }, flat('#d8262c', [0.85, 0.08, 0.85], 0), flat('#2456a8', [0.68, 0.08, 0.68], 0.02),
  ...bars.map((x): Part => ({ shape: box, colour: '#ffffff', at: [x, 2.35, 0.07], size: [0.13, 0.72, 0.03] })), { shape: box, colour: '#d8262c', at: [0, 2.35, 0.09], turn: [0, 0, Math.PI / 4], size: [0.14, 1.36, 0.03] },
])
const [one, two] = [sign([0]), sign([-0.17, 0.17])]
const car = sculpt([
  { shape: box, colour: '#ff9f1c', at: [0, 0.42, 0], size: [2, 0.42, 0.95] }, { shape: box, colour: '#ffb84a', at: [-0.1, 0.8, 0], size: [1.1, 0.42, 0.82] }, { shape: box, colour: '#23303a', at: [-0.1, 0.8, 0], size: [0.95, 0.3, 0.86] }, { shape: box, colour: '#23303a', at: [-0.1, 0.8, 0], size: [1.14, 0.28, 0.7] },
  ...[-0.62, 0.62].flatMap((x) => [-0.46, 0.46].flatMap((z): Part[] => [{ shape: rod, colour: '#23303a', at: [x, 0.24, z], turn: [Math.PI / 2, 0, 0], size: [0.24, 0.16, 0.24] }, { shape: rod, colour: '#cfd6dd', at: [x, 0.24, z + Math.sign(z) * 0.06], turn: [Math.PI / 2, 0, 0], size: [0.12, 0.08, 0.12] }])),
  ...[-0.3, 0.3].map((z): Part => ({ shape: ball, colour: '#fff6c9', at: [1, 0.45, z], size: 0.1 })),
])
const road = new THREE.MeshLambertMaterial({ color: '#5a6570' })

/** The car waits in front of the sign. If it may stop there it parks, otherwise it drives on. */
export default function SignScene({ bars, day, may, closed }: { bars: 1 | 2; day: number; may: boolean | null; closed: boolean }) {
  const group = useRef<THREE.Group>(null)
  const from = useRef([-5, 2.6])
  useFrame((_, delta) => {
    const [x, z] = may === null ? [-2.1, 2.6] : may ? [0.6, 0.9] : [7, 2.6]
    const k = still ? 1 : 1 - Math.exp(-(may === false ? 1.4 : 3) * Math.min(delta, 0.05))
    from.current = [from.current[0] + (x - from.current[0]) * k, from.current[1] + (z - from.current[1]) * k]
    group.current?.position.set(from.current[0], 0.04, from.current[1])
    if (group.current) group.current.rotation.y = Math.max(-0.5, Math.min(0.5, (from.current[1] - z) * 0.35))
  })
  if (closed) return null
  return (
    <>
      <mesh position={[0, 0.02, 2.6]} material={road} receiveShadow raycast={() => null}><boxGeometry args={[7.7, 0.04, 1.7]} /></mesh>
      {[-3, -1, 1, 3].map((x) => <mesh key={x} position={[x, 0.05, 2.6]} raycast={() => null}><boxGeometry args={[0.9, 0.01, 0.1]} /><meshBasicMaterial color="#fff" /></mesh>)}
      <mesh position={[0.6, 0.02, 0.9]} raycast={() => null}><boxGeometry args={[2.9, 0.03, 1.4]} /><meshLambertMaterial color={may === null ? '#cfd6dd' : may ? '#7ee0a3' : '#ff9a94'} /></mesh>
      <mesh geometry={bars === 1 ? one : two} material={smooth} position={[0.6, 0, -0.35]} scale={0.88} rotation-x={-0.12} castShadow raycast={() => null} />
      <Plate text={String(day)} colour="#fffaf0" ink="#c2304f" width={1.3} height={1.1} position={[-2.4, 0.7, -0.4]} rotation-x={-0.5} />
      <group ref={group}><mesh geometry={car} material={smooth} castShadow raycast={() => null} /></group>
    </>
  )
}
