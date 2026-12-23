import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import { paint, write } from '../three/paint'
import { Baby } from '../three/Turtle'
import { afloat, isPrime, WAVES } from './divide'

const CELL = 0.73, Z = 0.95
const spot = (n: number): [number, number] => [(((n - 1) % 10) - 4.5) * CELL, Z + (Math.floor((n - 1) / 10) - 4.5) * CELL]
const block = new RoundedBoxGeometry(CELL * 0.9, 0.24, CELL * 0.9, 2, 0.06)
/** The tops of all hundred stones in one shape. Each shows its own piece of the picture. */
function topsOf() {
  const shape = new THREE.BufferGeometry()
  const places: number[] = [], pieces: number[] = [], corners: number[] = []
  for (let n = 1; n <= 100; n++) {
    const [x, z] = spot(n), h = CELL * 0.4, u = ((n - 1) % 10) / 10, v = 1 - Math.floor((n - 1) / 10) / 10, k = (n - 1) * 4
    places.push(x - h, 0, z - h, x + h, 0, z - h, x - h, 0, z + h, x + h, 0, z + h)
    pieces.push(u, v, u + 0.1, v, u, v - 0.1, u + 0.1, v - 0.1)
    corners.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
  }
  shape.setAttribute('position', new THREE.Float32BufferAttribute(places, 3))
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(pieces, 2))
  shape.setIndex(corners)
  return shape
}
const COLOUR = { stone: new THREE.Color('#2b8fb8'), wave: new THREE.Color('#ff7a1a'), prime: new THREE.Color('#e39a00') }

/** Stones from 1 to 100 on the water. The multiples of 2, 3, 5 and 7 sink, and the primes stay. */
export default function PrimesScene({ waves }: { waves: number }) {
  const stones = useRef<THREE.InstancedMesh>(null)
  const tops = useMemo(topsOf, [])
  const heights = useRef(new Float32Array(101).fill(0.18))
  const time = useRef(0)
  useEffect(() => { time.current = 0 }, [waves])
  const texture = useMemo(() => paint(1000, 1000, (g) => {
    g.fillStyle = '#fff'
    for (let n = 1; n <= 100; n++) write(g, String(n), ((n - 1) % 10) * 100 + 50, Math.floor((n - 1) / 10) * 100 + 50, n === 100 ? 58 : 76)
  }), [])
  useEffect(() => () => { texture.dispose(); tops.dispose() }, [texture, tops])
  const left = useMemo(() => new Set(afloat(waves)), [waves])
  useFrame(({ clock }, delta) => {
    const mesh = stones.current
    if (!mesh) return
    const step = Math.min(delta, 0.05), matrix = new THREE.Matrix4(), place = tops.getAttribute('position') as THREE.BufferAttribute
    time.current += step
    const h = heights.current
    const next = WAVES[waves]
    for (let n = 1; n <= 100; n++) {
      const [x, z] = spot(n), up = left.has(n)
      const goal = up ? 0.18 + (still ? 0 : Math.sin(clock.elapsedTime * 1.6 + x + z) * 0.025) + (n === next ? 0.16 : 0) : -0.25
      // The wave runs along the numbers.
      if (still || up || time.current > n * 0.012) h[n] += (goal - h[n]) * (still ? 1 : 1 - Math.exp(-(up ? 10 : 4) * step))
      mesh.setMatrixAt(n - 1, matrix.makeTranslation(x, h[n], z))
      mesh.setColorAt(n - 1, n === next ? COLOUR.wave : (waves > WAVES.length || WAVES.slice(0, waves).includes(n)) && isPrime(n) ? COLOUR.prime : COLOUR.stone)
      for (let k = 0; k < 4; k++) place.setY((n - 1) * 4 + k, h[n] + 0.126)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    place.needsUpdate = true
  })
  return (
    <>
      <mesh position={[0, 0.06, Z]} receiveShadow><boxGeometry args={[CELL * 10 + 0.2, 0.12, CELL * 10 + 0.2]} /><meshLambertMaterial color="#8fdcf0" /></mesh>
      <instancedMesh ref={stones} args={[block, undefined, 100]} castShadow frustumCulled={false} raycast={() => null}><meshLambertMaterial /></instancedMesh>
      <mesh geometry={tops} frustumCulled={false} raycast={() => null}><meshBasicMaterial map={texture} transparent /></mesh>
      <group position={[-3.4, 0, -2.75]} rotation-y={0.35}><Baby size={0.75} /></group>
    </>
  )
}
