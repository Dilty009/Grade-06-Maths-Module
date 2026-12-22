import { useMemo } from 'react'
import * as THREE from 'three'
import Drops, { type Place } from '../../three/Drops'
import Plate from '../../three/Plate'
import { orb, pebble, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { SEEDS } from './estimates'

const plate = sculpt([{ shape: rod, colour: '#c98d52', at: [0, 0.06, 0], size: [1.65, 0.12, 1.65] }, { shape: rod, colour: '#e3b07a', at: [0, 0.13, 0], size: [1.5, 0.02, 1.5] }])
/** The five spots of a dice, so that seeds are easy to count. */
const FIVE = [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]
const GROUPS: Record<number, [number, number][]> = {
  2: [[-0.6, 0], [0.6, 0]], 3: [[-0.62, 0.4], [0.62, 0.4], [0, -0.65]], 5: [[-0.72, -0.65], [0.72, -0.65], [0, 0], [-0.72, 0.65], [0.72, 0.65]],
}

/** Cups filled from a bag of seeds, and one of them emptied onto a plate. */
export default function SeedScene({ at, step, closed }: { at: number; step: number; closed: boolean }) {
  const { colour, each, cups, size } = SEEDS[at]
  const cup = useMemo(() => {
    const parts: Part[] = [{ shape: new THREE.CylinderGeometry(0.4, 0.3, 0.62, 16, 1), colour: '#4fb3d9', at: [0, 0.31, 0] }, { shape: rod, colour, at: [0, 0.625, 0], size: [0.35, 0.02, 0.35] }]
    for (let i = 0; i < 9; i++) parts.push({ shape: pebble, colour, at: [Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.68 - i * 0.006, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i)], size: [0.1, 0.07, 0.13] })
    return sculpt(parts)
  }, [colour])
  const seed = useMemo(() => sculpt([{ shape: orb, colour, size: [size * 0.75, size * 0.55, size] }]), [colour, size])
  const seeds = useMemo(() => GROUPS[each / 5].flatMap(([x, z]) => FIVE.map(([u, w]): Place => [2 + x + u * 0.26, 0.2, 0.7 + z + w * 0.26])), [each])
  const stand = useMemo(() => Array.from({ length: cups }, (_, i): Place => [-3.2 + (i % 4) * 0.98, 0, -1.4 + Math.floor(i / 4) * 1.5]), [cups])
  if (closed) return null
  return (
    <>
      <mesh geometry={plate} material={smooth} position={[2, 0, 0.7]} castShadow receiveShadow raycast={() => null} />
      <Drops shape={seed} places={seeds} count={each} turn={(i) => i * 1.7} height={2.4} />
      <Drops shape={cup} places={stand} count={step > 0 ? cups : 1} within={2} />
      {step > 0 && <Plate text={String(each)} colour="#ffc93c" ink="#12343b" width={1.2} height={0.7} position={[2, 0.3, 3.3]} rotation-x={-0.8} />}
      {step > 1 && <Plate text={`× ${cups}`} colour="#26406b" width={1.5} height={0.7} position={[-1.7, 0.3, 4]} rotation-x={-0.8} />}
      {step > 2 && <Plate text={String(each * cups)} colour="#fff3c9" ink="#12343b" width={1.7} height={0.8} position={[0.3, 0.3, 4]} rotation-x={-0.8} />}
    </>
  )
}
