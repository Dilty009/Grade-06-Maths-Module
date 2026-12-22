import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { spaced } from '../place-value/zones'
import Plate from '../../three/Plate'
import Glasses, { type Area } from './Glasses'
import type { Amount } from './convert'

const grain = new THREE.IcosahedronGeometry(0.07, 0)
const golden = new THREE.MeshLambertMaterial({ color: '#ffb52e' })
const heap = (() => {
  const shape = new THREE.LatheGeometry([[1, 0], [0.78, 0.22], [0.45, 0.62], [0.12, 0.96], [0.001, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 40)
  return shape
})()
const COUNT = 160
const spot = new THREE.Object3D()

/** A heap of sand that pours down. */
function Heap({ big, z }: { big: number; z: number }) {
  const mound = useRef<THREE.Mesh>(null)
  const stream = useRef<THREE.InstancedMesh>(null)
  const age = useRef(0)
  const seeds = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({ a: i * 2.4, r: Math.sqrt(((i * 37) % COUNT) / COUNT), wait: (i / COUNT) * 0.75 })), [])
  useFrame((_, delta) => {
    age.current = still ? 1.4 : Math.min(1.4, age.current + Math.min(delta, 0.05) * 0.9)
    const grown = THREE.MathUtils.smoothstep(age.current, 0.15, 1)
    mound.current?.scale.set(big * Math.max(grown, 0.01), 1.3 * Math.max(grown, 0.01), big * 0.85 * Math.max(grown, 0.01))
    seeds.forEach(({ a, r, wait }, i) => {
      const t = THREE.MathUtils.clamp((age.current - wait) / 0.4, 0, 1)
      const far = big * (0.2 + r * 0.95) * t * t
      spot.position.set(Math.cos(a) * far, Math.max(0.05, 5 * (1 - t * t)), z + Math.sin(a) * far * 0.85)
      spot.scale.setScalar(t > 0 ? 1 : 0.001)
      spot.updateMatrix()
      stream.current?.setMatrixAt(i, spot.matrix)
    })
    if (stream.current) stream.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh ref={mound} geometry={heap} material={golden} position={[0, 0.01, z]} castShadow receiveShadow raycast={() => null} />
      <instancedMesh ref={stream} args={[grain, golden, COUNT]} frustumCulled={false} raycast={() => null} />
    </>
  )
}

const WIDE: Area = { x: 0, z: 0.7, width: 7.2, depth: 6.2 }
const LEFT: Area = { x: -0.95, z: 0.7, width: 5.4, depth: 6.2 }
const RIGHT: Area = { x: 2.85, z: 0.9, width: 1.5, depth: 2 }

interface Props {
  amount: Amount
  /** Small units in a big one. 0 leaves the label out. */
  per: number
  /** Show it as one heap of small units. */
  heaped: boolean
  /** Whether the full glasses and the rest are known yet, and the total. */
  counted: boolean
  parted: boolean
  total: number
  totalKnown: boolean
  closed: boolean
}

/** The same time as a heap of sand and as full hourglasses. */
export default function GlassScene({ amount: { big, rest }, per, heaped, counted, parted, total, totalKnown, closed }: Props) {
  if (closed) return null
  const [x, z] = [rest ? LEFT.x : 0, 4.3]
  return (
    <>
      {heaped && !counted ? <Heap big={2.6} z={1} /> : <Glasses count={big} area={rest ? LEFT : WIDE} />}
      {rest > 0 && (!heaped || parted) && <Glasses count={1} area={RIGHT} level={rest / per} />}
      {rest > 0 && (!heaped || parted) && <Plate text={String(rest)} colour="#ffb52e" ink="#12343b" width={1.1} height={0.7} position={[RIGHT.x, 0.12, z]} rotation-x={-0.9} />}
      {per > 0 && (!heaped || counted) && <Plate text={`${big} × ${per}`} colour="#26406b" width={2.4} height={0.7} position={[x - (totalKnown ? 1.2 : 0), 0.3, z]} rotation-x={-0.9} />}
      {totalKnown && <Plate text={spaced(total)} colour="#fff3c9" ink="#12343b" width={2} height={0.7} position={[heaped && !counted ? 0 : x + 1.15, 0.3, z]} rotation-x={-0.9} />}
    </>
  )
}
