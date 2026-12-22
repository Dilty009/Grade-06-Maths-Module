import { useMemo } from 'react'
import * as THREE from 'three'
import Movers from '../three/Movers'
import Plate from '../three/Plate'
import { thing } from '../three/things'
import { layout, type Heap } from './heap'

const disc = new THREE.CylinderGeometry(1, 0.9, 0.08, 28)
const white = new THREE.MeshLambertMaterial({ color: '#fffaf0' })
const red = new THREE.MeshLambertMaterial({ color: '#ffb3ad' })

/** A number of things that arrange themselves in rows or on plates. What is left over turns red. */
export default function GroupScene({ show, closed }: { show: Heap; closed: boolean }) {
  const { thing: name, n, rows, plates, columns, triangle, pile, sign } = show
  const { places, size, discs, tint } = useMemo(() => {
    const plan = layout({ kind: 'heap', thing: name, n, rows, plates, columns, triangle, pile })
    return { ...plan, tint: (i: number) => (i >= n - plan.rest ? '#ff5a5a' : undefined) }
  }, [name, n, rows, plates, columns, triangle, pile])
  if (closed) return null
  return (
    <>
      {discs.map((d, i) => <mesh key={`${plates}-${i}`} geometry={disc} material={d.rest ? red : white} position={d.at} scale={[d.size, 1, d.size]} receiveShadow raycast={() => null} />)}
      <Movers shape={thing(name)} places={places} size={size} tint={tint} />
      {sign && <Plate text={sign} colour="#fff3c9" ink="#12343b" width={Math.min(6, 0.8 + sign.length * 0.3)} height={0.72} position={[0, 0.32, 4.25]} rotation-x={-0.8} />}
    </>
  )
}
