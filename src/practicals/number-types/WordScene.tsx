import { useEffect } from 'react'
import * as THREE from 'three'
import Plate from '../../three/Plate'
import { box } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { letter } from './kinds'

const COLOURS = ['#c2304f', '#2f73d0', '#2f9e4f', '#8a4fd0', '#d9780f', '#118ca3']
const point = new THREE.Vector3()
const all = Array.from({ length: 26 }, (_, i) => i + 1)

/** Blocks that turn into the letters of a word, and the table of letters behind them. */
export default function WordScene({ numbers, known, closed }: { numbers: number[]; known: number; closed: boolean }) {
  const gap = Math.min(1.15, 6.9 / numbers.length)
  const at = (i: number) => (i - (numbers.length - 1) / 2) * gap
  useEffect(() => {
    if (known) sparkle(point.set((known - 1 - (numbers.length - 1) / 2) * gap, 1, 2.6), '#ffe27a', 28)
  }, [known, gap, numbers.length])
  if (closed) return null
  return (
    <>
      {numbers.map((n, i) => (
        <group key={i} position={[at(i), i < known ? 0.35 : 0, 2.6]}>
          <mesh geometry={box} position-y={0.35} scale={[gap * 0.9, 0.7, gap * 0.9]} castShadow receiveShadow raycast={() => null}><meshLambertMaterial color={i < known ? COLOURS[i % 6] : '#b9c4cc'} /></mesh>
          <Plate text={i < known ? letter(n) : '?'} colour={i < known ? COLOURS[i % 6] : '#b9c4cc'} width={gap * 0.8} height={gap * 0.8} position={[0, 0.74, 0]} rotation-x={-Math.PI / 2 + 0.05} />
          {i < known && <Plate text={String(n)} colour="#fff3c9" ink="#12343b" width={gap * 0.7} height={gap * 0.42} position={[0, 0.1, gap * 0.8]} rotation-x={-0.9} />}
        </group>
      ))}
      {all.map((n) => {
        const found = numbers.slice(0, known).includes(n)
        return <Plate key={n} text={`${letter(n)} ${n}`} colour={found ? '#ffc93c' : '#fffaf0'} ink="#12343b" width={0.76} height={0.5} position={[(((n - 1) % 9) - 4) * 0.82, 0.2, -2.2 + Math.floor((n - 1) / 9) * 0.95]} rotation-x={-0.9} />
      })}
    </>
  )
}
