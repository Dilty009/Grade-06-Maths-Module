import { useMemo } from 'react'
import * as THREE from 'three'
import Drops, { type Place } from '../../three/Drops'
import Plate from '../../three/Plate'
import { sculpt } from '../../three/sculpt'

const wedge = (colour: string, turn: number) => sculpt([{ shape: new THREE.CylinderGeometry(0.577, 0.577, 0.22, 3), colour, at: [0, 0.11, 0], turn: [0, turn, 0] }])
/** Pointing away from the child, and pointing at them. */
const [green, yellow] = [wedge('#1f6f58', Math.PI), wedge('#ffe600', 0)]

/** Strips of triangles: the k-th has k green ones and k − 1 yellow ones between them. */
export default function StripScene({ terms, closed }: { terms: number[]; closed: boolean }) {
  const { up, down, labels, size } = useMemo(() => {
    const deep = Math.min(1.5, 5.6 / terms.length)
    const size = Math.min(1.35, terms.length > 1 ? deep * 0.78 : 1.35)
    const up: Place[] = []
    const down: Place[] = []
    const labels: [number, number][] = []
    terms.forEach((k, r) => {
      const z = 0.6 + (r - (terms.length - 1) / 2) * deep
      for (let i = 0; i < k; i++) up.push([(i - (k - 1) / 2) * size - 0.4, 0.02, z])
      for (let i = 0; i < k - 1; i++) down.push([(i - (k - 2) / 2) * size - 0.4, 0.02, z - size * 0.289])
      labels.push([k, z])
    })
    return { up, down, labels, size }
  }, [terms])
  if (closed) return null
  return (
    <>
      <Drops shape={green} places={up} count={up.length} size={size * 0.96} />
      <Drops shape={yellow} places={down} count={down.length} size={size * 0.96} />
      {labels.map(([k, z]) => <Plate key={k} text={`${k}.`} colour="#fff3c9" ink="#12343b" width={0.6} height={0.5} position={[3.3, 0.3, z]} rotation-x={-0.9} />)}
    </>
  )
}
