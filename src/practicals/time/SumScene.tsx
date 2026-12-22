import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import Plate from '../../three/Plate'
import Glasses, { type Area } from './Glasses'

const LEFT: Area = { x: -2, z: 0.7, width: 3.5, depth: 6 }
const bead = new THREE.SphereGeometry(1, 12, 8)
const paint = new THREE.MeshLambertMaterial()
const board = new RoundedBoxGeometry(3.6, 0.1, 6.1, 3, 0.05)
const spot = new THREE.Object3D()
const [ONE, TWO] = [new THREE.Color('#ffb52e'), new THREE.Color('#2fa8d8')]
const ROOM = 128

/** Small units on a board with a place for each one of a full big unit. Any more lie on top. */
function Beads({ count, first, per }: { count: number; first: number; per: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const columns = 6
  const rows = per / columns
  const gap = Math.min(3.3 / columns, 5.6 / rows)
  const size = useRef<number[]>(Array(ROOM).fill(0))
  const wanted = useMemo(() => Array.from({ length: ROOM }, (_, i) => (i < count ? 1 : 0)), [count])
  useLayoutEffect(() => {
    for (let i = 0; i < ROOM; i++) mesh.current?.setColorAt(i, i < first ? ONE : TWO)
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [first])
  useFrame((_, delta) => {
    if (!mesh.current) return
    const k = still ? 1 : 1 - Math.exp(-7 * Math.min(delta, 0.05))
    for (let i = 0; i < ROOM; i++) {
      const s = (size.current[i] += (wanted[i] - size.current[i]) * k)
      const cell = i % per
      const layer = Math.floor(i / per)
      spot.position.set(1.9 + ((cell % columns) - (columns - 1) / 2) * gap + layer * 0.06, 0.1 + gap * 0.36 + layer * gap * 0.62 + (1 - s) * 2.5, 0.75 + (Math.floor(cell / columns) - (rows - 1) / 2) * gap)
      spot.scale.setScalar(Math.max(s, 0.0001) * gap * 0.4)
      spot.updateMatrix()
      mesh.current.setMatrixAt(i, spot.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[bead, paint, ROOM]} frustumCulled={false} castShadow raycast={() => null} />
}

/** Big units stand as hourglasses on the left, small ones lie on the board on the right. */
export default function SumScene({ big, small, first, per, closed }: { big: number; small: number; first: number; per: number; closed: boolean }) {
  if (closed) return null
  return (
    <>
      <mesh geometry={board} position={[1.9, 0.05, 0.75]} receiveShadow raycast={() => null}><meshLambertMaterial color="#fff3dc" /></mesh>
      <Glasses count={big} area={LEFT} />
      <Beads count={small} first={first} per={per} />
      <Plate text={String(big)} colour="#26406b" width={1.3} height={0.75} position={[-2, 0.35, 4.35]} rotation-x={-0.9} />
      <Plate text={String(small)} colour="#ffb52e" ink="#12343b" width={1.3} height={0.75} position={[1.9, 0.35, 4.35]} rotation-x={-0.9} />
    </>
  )
}
